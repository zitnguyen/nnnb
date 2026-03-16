<?php

namespace App\Http\Controllers;

use App\Models\MonAn;
use App\Models\User;
use App\Models\DanhMuc;
use App\Models\MonPhu;
use App\Models\DonHang;
use App\Models\CuaHang;
use CloudinaryLabs\CloudinaryLaravel\Facades\Cloudinary;
use Illuminate\Support\Facades\Schema;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;

class MonAnController extends Controller
{
    /**
     * Helper method để lấy user từ session hoặc cookie
     */
    private function getCurrentUser(Request $request)
    {
        // Thử lấy từ Auth session trước
        $user = Auth::user();
        
        // Nếu không có, thử lấy từ cookie
        if (!$user) {
            $userSessionCookie = $request->cookie('user_session');
            if ($userSessionCookie) {
                $user = User::find($userSessionCookie);
                if ($user) {
                    Auth::login($user);
                }
            }
        }
        
        return $user;
    }

     // GET /api/get-mon-an - Lấy danh sách tất cả món ăn (công khai cho khách hoặc theo user/doanh nghiệp)
    public function laydanhsachmonan(Request $request)
    {
        try {
            $user = $this->getCurrentUser($request);
            $idDoanhNghiep = null;

            if ($user && $user->id_doanh_nghiep) {
                $idDoanhNghiep = (int) $user->id_doanh_nghiep;
            }
            // Khách không đăng nhập: lấy doanh nghiệp theo id_cua_hang (từ QR/link) hoặc cửa hàng đầu tiên
            if (!$idDoanhNghiep) {
                $idCuaHang = $request->integer('id_cua_hang') ?: null;
                if ($idCuaHang) {
                    $cuaHang = CuaHang::find($idCuaHang);
                    if ($cuaHang && $cuaHang->id_doanh_nghiep) {
                        $idDoanhNghiep = (int) $cuaHang->id_doanh_nghiep;
                    }
                }
                if (!$idDoanhNghiep) {
                    $first = CuaHang::whereNotNull('id_doanh_nghiep')->first();
                    if ($first) {
                        $idDoanhNghiep = (int) $first->id_doanh_nghiep;
                    }
                }
                // Fallback: lấy id_doanh_nghiep từ danh mục có ít nhất một món (active) để luôn có món hiển thị khi có dữ liệu
                if (!$idDoanhNghiep) {
                    $firstDanhMuc = DanhMuc::whereNotNull('id_doanh_nghiep')
                        ->whereHas('monAns', function ($q) {
                            $q->where('active', 1);
                        })
                        ->first();
                    if ($firstDanhMuc) {
                        $idDoanhNghiep = (int) $firstDanhMuc->id_doanh_nghiep;
                    }
                }
            }

            if (!$idDoanhNghiep) {
                return response()->json([
                    'error' => false,
                    'message' => 'Danh sách món ăn',
                    'data' => []
                ], 200);
            }

            $with = ['danhMuc'];
            if (Schema::hasTable('monan_monphu') && Schema::hasTable('mon_phu')) {
                $with[] = 'monPhus';
            }

            $monAn = MonAn::with($with)
                         ->active()
                         ->whereHas('danhMuc', function ($query) use ($idDoanhNghiep) {
                             $query->where('id_doanh_nghiep', $idDoanhNghiep);
                         })
                         ->withCount('chiTietDonHangs')
                         ->orderBy('chi_tiet_don_hangs_count', 'desc')
                         ->orderBy('updated_at', 'desc')
                         ->get();
            
            $data = $monAn->map(function($item) {
                // HỢP NHẤT món kèm từ pivot và legacy id_mon_an, loại trùng theo id_mon_phu
                $addonsPivot = collect();
                if ($item->relationLoaded('monPhus')) {
                    $addonsPivot = $item->monPhus->filter(function ($mp) {
                        if (\Schema::hasColumn('mon_phu', 'trang_thai_mon_phu')) {
                            return (int)($mp->trang_thai_mon_phu ?? 0) === 1;
                        }
                        return (int)($mp->active ?? 0) === 1;
                    })->values();
                }
                $addonsDirect = collect();
                if (\Schema::hasColumn('mon_phu', 'id_mon_an')) {
                    $query = MonPhu::where('id_mon_an', $item->id_mon_an);
                    if (\Schema::hasColumn('mon_phu', 'trang_thai_mon_phu')) {
                        $addonsDirect = $query->applied()->get();
                    } else {
                        $addonsDirect = $query->active()->get();
                    }
                }
                $addons = $addonsPivot->concat($addonsDirect)->unique('id_mon_phu')->values();
                return [
                    'id_mon_an' => $item->id_mon_an,
                    'id_danh_muc' => $item->id_danh_muc,
                    'ten_mon_an' => $item->ten_mon_an,
                    'mo_ta' => $item->mo_ta,
                    'gia' => $item->gia,
                    'gia_formatted' => $item->getGiaFormattedAttribute(),
                    'url_hinh' => $item->url_hinh,
                    'active' => $item->active,
                    'danh_muc' => [
                        'id_danh_muc' => optional($item->danhMuc)->id_danh_muc,
                        'ten_danh_muc' => optional($item->danhMuc)->ten_danh_muc,
                    ],
                    'mon_phus' => $addons->map(function($monPhu) {
                            return [
                                'id_mon_phu' => $monPhu->id_mon_phu,
                                'ten_tuy_chon' => $monPhu->ten_tuy_chon,
                                'gia_tuy_chon' => $monPhu->gia_tuy_chon,
                                'gia_formatted' => method_exists($monPhu, 'getGiaFormattedAttribute') ? $monPhu->getGiaFormattedAttribute() : null,
                                'active' => $monPhu->active,
                                'is_mien_phi' => method_exists($monPhu, 'isMienPhi') ? $monPhu->isMienPhi() : ($monPhu->gia_tuy_chon == 0),
                                'is_tinh_phi' => method_exists($monPhu, 'isTinhPhi') ? $monPhu->isTinhPhi() : ($monPhu->gia_tuy_chon > 0),
                            ];
                        }),
                    'created_at' => $item->created_at,
                    'updated_at' => $item->updated_at,
                ];
            });
            
            return response()->json([
                'error' => false,
                'message' => 'Danh sách món ăn',
                'data' => $data
            ]);
        } catch (\Exception $e) {
            Log::error('MonAn laydanhsachmonan error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi lấy danh sách món ăn',
                'details' => $e->getMessage()
            ], 500);
        }
    }

    // GET /api/get-mon-an-chi-tiet/{id} - Lấy chi tiết 1 món ăn
    public function laychitietmonan(Request $request, $id_mon_an)
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser($request);
            
            if (!$user) {
                return response()->json([
                    'error' => true,
                    'message' => 'Người dùng chưa đăng nhập'
                ], 401);
            }

            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.'
                ], 403);
            }

            // Guard: chỉ load quan hệ monPhus nếu bảng/pivot tồn tại để tránh 500 khi DB chưa có
            $with = ['danhMuc'];
            if (Schema::hasTable('monan_monphu') && Schema::hasTable('mon_phu')) {
                $with[] = 'monPhus';
            }
            $monAn = MonAn::with($with)->find($id_mon_an);
            
            if (!$monAn) {
                return response()->json([
                    'error' => true,
                    'message' => 'Món ăn không tồn tại'
                ], 404);
            }

            // Kiểm tra authorization: món ăn phải thuộc danh mục của doanh nghiệp của user
            if (!$monAn->danhMuc || $monAn->danhMuc->id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Bạn không có quyền truy cập món ăn của doanh nghiệp khác'
                ], 403);
            }

            // Lấy danh sách món kèm: ưu tiên pivot, fallback id_mon_an nếu pivot rỗng
            $addons = [];
            if ($monAn->relationLoaded('monPhus')) {
                // BẢNG LIST/CHI TIẾT: chỉ lấy các món phụ đang áp dụng (trang_thai_mon_phu = 1)
                $addons = $monAn->monPhus->filter(function ($mp) {
                    if (\Schema::hasColumn('mon_phu', 'trang_thai_mon_phu')) {
                        return (int)($mp->trang_thai_mon_phu ?? 0) === 1;
                    }
                    return (int)($mp->active ?? 0) === 1;
                })->values()->all();
            }
            if (empty($addons) && \Schema::hasColumn('mon_phu', 'id_mon_an')) {
                $query = MonPhu::where('id_mon_an', $monAn->id_mon_an);
                if (\Schema::hasColumn('mon_phu', 'trang_thai_mon_phu')) {
                    $addons = $query->applied()->get();
                } else {
                    $addons = $query->active()->get();
                }
            }

            $data = [
                'id_mon_an' => $monAn->id_mon_an,
                'id_danh_muc' => $monAn->id_danh_muc,
                'ten_mon_an' => $monAn->ten_mon_an,
                'mo_ta' => $monAn->mo_ta,
                'gia' => $monAn->gia,
                'gia_formatted' => $monAn->getGiaFormattedAttribute(),
                'url_hinh' => $monAn->url_hinh,
                'active' => $monAn->active,
                'danh_muc' => [
                    'id_danh_muc' => optional($monAn->danhMuc)->id_danh_muc,
                    'ten_danh_muc' => optional($monAn->danhMuc)->ten_danh_muc,
                ],
                'mon_phus' => collect($addons)->map(function($monPhu) {
                        return [
                            'id_mon_phu' => $monPhu->id_mon_phu,
                            'ten_tuy_chon' => $monPhu->ten_tuy_chon,
                            'gia_tuy_chon' => $monPhu->gia_tuy_chon,
                            'gia_formatted' => method_exists($monPhu, 'getGiaFormattedAttribute') ? $monPhu->getGiaFormattedAttribute() : null,
                            'active' => $monPhu->active,
                            'is_mien_phi' => method_exists($monPhu, 'isMienPhi') ? $monPhu->isMienPhi() : ($monPhu->gia_tuy_chon == 0),
                            'is_tinh_phi' => method_exists($monPhu, 'isTinhPhi') ? $monPhu->isTinhPhi() : ($monPhu->gia_tuy_chon > 0),
                        ];
                    }),
                'created_at' => $monAn->created_at,
                'updated_at' => $monAn->updated_at,
            ];

            return response()->json([
                'error' => false,
                'message' => 'Chi tiết món ăn',
                'data' => $data
            ]);
        } catch (\Exception $e) {
            Log::error('MonAn laychitietmonan error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi lấy chi tiết món ăn',
                'details' => $e->getMessage()
            ], 500);
        }
    }

    // GET /api/get-mon-an-theo-danh-muc/{id} - Lấy món ăn theo danh mục
    public function laymonantheoddanhmuc(Request $request, $id_danh_muc)
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser($request);
            
            if (!$user) {
                return response()->json([
                    'error' => true,
                    'message' => 'Người dùng chưa đăng nhập',
                    'data' => []
                ], 401);
            }

            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.',
                    'data' => []
                ], 403);
            }

            // Kiểm tra danh mục có thuộc doanh nghiệp của user không
            $danhMuc = DanhMuc::find($id_danh_muc);
            if (!$danhMuc) {
                return response()->json([
                    'error' => true,
                    'message' => 'Danh mục không tồn tại',
                    'data' => []
                ], 404);
            }

            if ($danhMuc->id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Bạn không có quyền truy cập danh mục của doanh nghiệp khác',
                    'data' => []
                ], 403);
            }

            $with = ['danhMuc'];
            if (Schema::hasTable('monan_monphu') && Schema::hasTable('mon_phu')) {
                $with[] = 'monPhus';
            }
            // Sắp xếp: Những món bán chạy nhất lên đầu, sau đó những món mới nhất
            $monAn = MonAn::where('id_danh_muc', $id_danh_muc)
                          ->active()
                          ->with($with)
                          ->withCount('chiTietDonHangs')  // đếm số lần đặt hàng
                          ->orderBy('chi_tiet_don_hangs_count', 'desc')  // sắp xếp theo số lần bán giảm dần
                          ->orderBy('updated_at', 'desc')  // sau đó sắp xếp theo cập nhật gần nhất
                          ->get();

            $data = $monAn->map(function($item) {
                // Lấy danh sách món kèm: gộp cả pivot và legacy id_mon_an, loại trùng theo id_mon_phu
                $addonsPivot = collect();
                if ($item->relationLoaded('monPhus')) {
                    $addonsPivot = $item->monPhus->filter(function ($mp) {
                        if (\Schema::hasColumn('mon_phu', 'trang_thai_mon_phu')) {
                            return (int)($mp->trang_thai_mon_phu ?? 0) === 1;
                        }
                        return (int)($mp->active ?? 0) === 1;
                    })->values();
                }
                $addonsDirect = collect();
                if (\Schema::hasColumn('mon_phu', 'id_mon_an')) {
                    $query = MonPhu::where('id_mon_an', $item->id_mon_an);
                    if (\Schema::hasColumn('mon_phu', 'trang_thai_mon_phu')) {
                        $addonsDirect = $query->applied()->get();
                    } else {
                        $addonsDirect = $query->active()->get();
                    }
                }
                $addons = $addonsPivot->concat($addonsDirect)->unique('id_mon_phu')->values();
                return [
                    'id_mon_an' => $item->id_mon_an,
                    'id_danh_muc' => $item->id_danh_muc,
                    'ten_mon_an' => $item->ten_mon_an,
                    'mo_ta' => $item->mo_ta,
                    'gia' => $item->gia,
                    'gia_formatted' => $item->getGiaFormattedAttribute(),
                    'url_hinh' => $item->url_hinh,
                    'active' => $item->active,
                    'danh_muc' => [
                        'id_danh_muc' => optional($item->danhMuc)->id_danh_muc,
                        'ten_danh_muc' => optional($item->danhMuc)->ten_danh_muc,
                    ],
                    'mon_phus' => $addons->map(function($monPhu) {
                            return [
                                'id_mon_phu' => $monPhu->id_mon_phu,
                                'ten_tuy_chon' => $monPhu->ten_tuy_chon,
                                'gia_tuy_chon' => $monPhu->gia_tuy_chon,
                                'gia_formatted' => method_exists($monPhu, 'getGiaFormattedAttribute') ? $monPhu->getGiaFormattedAttribute() : null,
                                'active' => $monPhu->active,
                                'is_mien_phi' => method_exists($monPhu, 'isMienPhi') ? $monPhu->isMienPhi() : ($monPhu->gia_tuy_chon == 0),
                                'is_tinh_phi' => method_exists($monPhu, 'isTinhPhi') ? $monPhu->isTinhPhi() : ($monPhu->gia_tuy_chon > 0),
                            ];
                        }),
                    'created_at' => $item->created_at,
                    'updated_at' => $item->updated_at,
                ];
            });

            return response()->json([
                'error' => false,
                'message' => 'Danh sách món ăn theo danh mục',
                'data' => $data
            ]);
        } catch (\Exception $e) {
            Log::error('MonAn laymonantheoddanhmuc error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi lấy món ăn theo danh mục',
                'details' => $e->getMessage()
            ], 500);
        }
    }

    // POST /api/post-mon-an - Tạo món ăn mới
    public function taomonan(Request $request)
    {
        // Lấy user từ session hoặc cookie
        $user = $this->getCurrentUser($request);
        
        if (!$user) {
            return response()->json([
                'error' => true,
                'message' => 'Người dùng chưa đăng nhập'
            ], 401);
        }

        if (!$user->id_doanh_nghiep) {
            return response()->json([
                'error' => true,
                'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'id_danh_muc' => 'required|exists:danh_muc,id_danh_muc',
            'ten_mon_an' => 'required|string|max:255',
            'mo_ta' => 'nullable|string',
            'gia' => 'required|numeric|min:0',
            'image' => 'required|image|mimes:jpeg,png,jpg,gif|max:2048',
            'active' => 'boolean',
            'kha_dung' => 'boolean'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => true,
                'message' => 'Validation error',
                'details' => $validator->errors()->toArray()
            ], 422);
        }

        // Kiểm tra danh mục có thuộc doanh nghiệp của user không
        $danhMuc = DanhMuc::find($request->id_danh_muc);
        if (!$danhMuc || $danhMuc->id_doanh_nghiep != $user->id_doanh_nghiep) {
            return response()->json([
                'error' => true,
                'message' => 'Bạn không có quyền tạo món ăn cho danh mục của doanh nghiệp khác'
            ], 403);
        }

        try {
            // Upload ảnh lên Cloudinary nếu được cấu hình, ngược lại lưu tạm vào storage (dev fallback)
            $urlHinh = null;

            if (!$request->hasFile('image') || !$request->file('image')->isValid()) {
                // Should not happen because validator requires 'image' on create, but guard anyway
                return response()->json([
                    'error' => true,
                    'message' => 'Ảnh không hợp lệ hoặc không được gửi',
                ], 422);
            }

            try {
                $cloudinaryConfigured = env('CLOUDINARY_API_KEY') && env('CLOUDINARY_API_KEY') !== 'your_api_key';
                if ($cloudinaryConfigured) {
                    $uploadedFile = Cloudinary::upload($request->file('image')->getRealPath(), [
                        'folder' => 'mon-an'
                    ]);
                    // uploadedFile may be an object or array depending on package version
                    if (is_object($uploadedFile) && method_exists($uploadedFile, 'getSecurePath')) {
                        $urlHinh = $uploadedFile->getSecurePath();
                    } elseif (is_array($uploadedFile) && isset($uploadedFile['secure_url'])) {
                        $urlHinh = $uploadedFile['secure_url'];
                    } else {
                        // unexpected shape
                        throw new \Exception('Cloudinary upload returned unexpected response');
                    }
                } else {
                    // Fallback: store locally in storage/app/public/mon-an
                    $path = $request->file('image')->store('public/mon-an');
                    $urlHinh = Storage::url($path);
                }
            } catch (\Throwable $e) {
                Log::error('MonAn taomonan upload error: ' . $e->getMessage(), ['trace' => $e->getTraceAsString()]);
                return response()->json([
                    'error' => true,
                    'message' => 'Lỗi khi tạo món ăn',
                    'details' => $e->getMessage(),
                ], 500);
            }

            $idCuaHang = $user->id_cua_hang ?? 1;
            $monAn = MonAn::create([
                'id_danh_muc' => $request->id_danh_muc,
                'ten_mon_an' => $request->ten_mon_an,
                'mo_ta' => $request->mo_ta,
                'gia' => $request->gia,
                'url_hinh' => $urlHinh,
                'kha_dung' => $request->boolean('kha_dung', true),
                'active' => $request->active ?? 1,
                'ngay_tao' => now()->format('Y-m-d'),
                'ngay_cap_nhat' => now()->format('Y-m-d'),
                'id_cua_hang' => $idCuaHang,
            ]);

            return response()->json([
                'error' => false,
                'message' => 'Tạo món ăn thành công',
                'data' => $monAn
            ], 201);

        } catch (\Exception $e) {
            // Log detailed info to help debug null/array offset issues
            try {
                Log::error('MonAn taomonan error: ' . $e->getMessage(), [
                    'trace' => $e->getTraceAsString(),
                    'request_keys' => array_keys($request->all()),
                    'has_file_image' => $request->hasFile('image'),
                ]);
            } catch (\Throwable $inner) {
                // fallback logging
                Log::error('MonAn taomonan error (logging failed): ' . $e->getMessage());
            }

            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi tạo món ăn',
                'details' => $e->getMessage()
            ], 500);
        }
    }

    // PUT /api/put-mon-an-cap-nhat/{id} - Cập nhật món ăn
    public function capnhatmonan(Request $request, $id_mon_an)
    {
        // Lấy user từ session hoặc cookie
        $user = $this->getCurrentUser($request);
        
        if (!$user) {
            return response()->json([
                'error' => true,
                'message' => 'Người dùng chưa đăng nhập'
            ], 401);
        }

        if (!$user->id_doanh_nghiep) {
            return response()->json([
                'error' => true,
                'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.'
            ], 403);
        }

        $monAn = MonAn::find($id_mon_an);
        
        if (!$monAn) {
            return response()->json([
                'error' => true,
                'message' => 'Món ăn không tồn tại'
            ], 404);
        }

        // Kiểm tra authorization: món ăn phải thuộc danh mục của doanh nghiệp của user
        if (!$monAn->danhMuc || $monAn->danhMuc->id_doanh_nghiep != $user->id_doanh_nghiep) {
            return response()->json([
                'error' => true,
                'message' => 'Bạn không có quyền cập nhật món ăn của doanh nghiệp khác'
            ], 403);
        }

        // Nếu có thay đổi danh mục, kiểm tra danh mục mới có thuộc doanh nghiệp của user không
        if ($request->has('id_danh_muc') && $request->id_danh_muc != $monAn->id_danh_muc) {
            $danhMucMoi = DanhMuc::find($request->id_danh_muc);
            if (!$danhMucMoi || $danhMucMoi->id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Bạn không có quyền chuyển món ăn sang danh mục của doanh nghiệp khác'
                ], 403);
            }
        }

        $validator = Validator::make($request->all(), [
            'id_danh_muc' => 'exists:danh_muc,id_danh_muc',
            'ten_mon_an' => 'string|max:255',
            'mo_ta' => 'nullable|string',
            'gia' => 'numeric|min:0',
            'image' => 'image|mimes:jpeg,png,jpg,gif|max:2048',
            'active' => 'boolean'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => true,
                'message' => 'Validation error',
                'details' => $validator->errors()
            ], 422);
        }

        try {
            // Nếu có ảnh mới, upload lên Cloudinary nếu có cấu hình, ngược lại lưu tạm
            if ($request->hasFile('image') && $request->file('image')->isValid()) {
                try {
                    $cloudinaryConfigured = env('CLOUDINARY_API_KEY') && env('CLOUDINARY_API_KEY') !== 'your_api_key';
                    if ($cloudinaryConfigured) {
                        $uploadedFile = Cloudinary::upload($request->file('image')->getRealPath(), [
                            'folder' => 'mon-an'
                        ]);
                        if (is_object($uploadedFile) && method_exists($uploadedFile, 'getSecurePath')) {
                            $monAn->url_hinh = $uploadedFile->getSecurePath();
                        } elseif (is_array($uploadedFile) && isset($uploadedFile['secure_url'])) {
                            $monAn->url_hinh = $uploadedFile['secure_url'];
                        } else {
                            throw new \Exception('Cloudinary upload returned unexpected response');
                        }
                    } else {
                        $path = $request->file('image')->store('public/mon-an');
                        $monAn->url_hinh = Storage::url($path);
                    }
                } catch (\Throwable $e) {
                    Log::error('MonAn capnhatmonan upload error: ' . $e->getMessage(), ['trace' => $e->getTraceAsString()]);
                    return response()->json([
                        'error' => true,
                        'message' => 'Lỗi khi cập nhật ảnh món ăn',
                        'details' => $e->getMessage(),
                    ], 500);
                }
            }

            // Cập nhật các field khác
            if ($request->has('id_danh_muc')) $monAn->id_danh_muc = $request->id_danh_muc;
            // Sử dụng input() để lấy giá trị kể cả multipart/form-data và tránh bỏ sót
            if ($request->exists('ten_mon_an')) {
                $ten = trim((string) $request->input('ten_mon_an'));
                if ($ten !== '') {
                    $monAn->ten_mon_an = $ten;
                }
            }
            if ($request->has('mo_ta')) $monAn->mo_ta = $request->mo_ta;
            if ($request->has('gia')) $monAn->gia = $request->gia;
            if ($request->has('active')) $monAn->active = $request->active;
            
            $monAn->save();

            return response()->json([
                'error' => false,
                'message' => 'Cập nhật món ăn thành công',
                'data' => $monAn
            ]);

        } catch (\Exception $e) {
            Log::error('MonAn capnhatmonan error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi cập nhật món ăn',
                'details' => $e->getMessage()
            ], 500);
        }
    }

    // DELETE /api/delete-mon-an/{id} - Xóa món ăn
    public function xoamonan(Request $request, $id_mon_an)
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser($request);
            
            if (!$user) {
                return response()->json([
                    'error' => true,
                    'message' => 'Người dùng chưa đăng nhập'
                ], 401);
            }

            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.'
                ], 403);
            }

            $monAn = MonAn::find($id_mon_an);
            
            if (!$monAn) {
                return response()->json([
                    'error' => true,
                    'message' => 'Món ăn không tồn tại'
                ], 404);
            }

            // Kiểm tra authorization: món ăn phải thuộc danh mục của doanh nghiệp của user
            if (!$monAn->danhMuc || $monAn->danhMuc->id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Bạn không có quyền xóa món ăn của doanh nghiệp khác'
                ], 403);
            }

            $monAn->delete();

            return response()->json([
                'error' => false,
                'message' => 'Xóa món ăn thành công'
            ]);

        } catch (\Exception $e) {
            Log::error('MonAn xoamonan error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi xóa món ăn',
                'details' => $e->getMessage()
            ], 500);
        }
    }

    // GET /api/get-mon-an-tim-kiem - Tìm kiếm món ăn
    public function timkiemmonan(Request $request)
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser($request);
            
            if (!$user) {
                return response()->json([
                    'error' => true,
                    'message' => 'Người dùng chưa đăng nhập',
                    'data' => []
                ], 401);
            }

            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.',
                    'data' => []
                ], 403);
            }

            $with = ['danhMuc'];
            if (Schema::hasTable('monan_monphu') && Schema::hasTable('mon_phu')) {
                $with[] = 'monPhus';
            }
            
            // Chỉ tìm kiếm trong món ăn thuộc các danh mục của doanh nghiệp của user
            $query = MonAn::with($with)
                         ->active()
                         ->whereHas('danhMuc', function($q) use ($user) {
                             $q->where('id_doanh_nghiep', $user->id_doanh_nghiep);
                         });

            // Tìm theo tên món ăn
            if ($request->has('ten_mon_an')) {
                $query->where('ten_mon_an', 'like', '%' . $request->ten_mon_an . '%');
            }

            // Tìm theo danh mục
            if ($request->has('id_danh_muc')) {
                $query->where('id_danh_muc', $request->id_danh_muc);
            }

            // Tìm theo khoảng giá
            if ($request->has('gia_min')) {
                $query->where('gia', '>=', $request->gia_min);
            }
            if ($request->has('gia_max')) {
                $query->where('gia', '<=', $request->gia_max);
            }

            // Sắp xếp: Những món bán chạy nhất lên đầu, sau đó những món mới nhất
            $monAn = $query->withCount('chiTietDonHangs')  // đếm số lần đặt hàng
                          ->orderBy('chi_tiet_don_hangs_count', 'desc')  // sắp xếp theo số lần bán giảm dần
                          ->orderBy('updated_at', 'desc')  // sau đó sắp xếp theo cập nhật gần nhất
                          ->get();

            $data = $monAn->map(function($item) {
                // Gộp món kèm từ pivot và legacy, loại trùng theo id_mon_phu
                $addonsPivot = collect();
                if ($item->relationLoaded('monPhus')) {
                    $addonsPivot = $item->monPhus->filter(function ($mp) {
                        if (\Schema::hasColumn('mon_phu', 'trang_thai_mon_phu')) {
                            return (int)($mp->trang_thai_mon_phu ?? 0) === 1;
                        }
                        return (int)($mp->active ?? 0) === 1;
                    })->values();
                }
                $addonsDirect = collect();
                if (\Schema::hasColumn('mon_phu', 'id_mon_an')) {
                    $query = MonPhu::where('id_mon_an', $item->id_mon_an);
                    if (\Schema::hasColumn('mon_phu', 'trang_thai_mon_phu')) {
                        $addonsDirect = $query->applied()->get();
                    } else {
                        $addonsDirect = $query->active()->get();
                    }
                }
                $addons = $addonsPivot->concat($addonsDirect)->unique('id_mon_phu')->values();
                return [
                    'id_mon_an' => $item->id_mon_an,
                    'id_danh_muc' => $item->id_danh_muc,
                    'ten_mon_an' => $item->ten_mon_an,
                    'mo_ta' => $item->mo_ta,
                    'gia' => $item->gia,
                    'gia_formatted' => $item->getGiaFormattedAttribute(),
                    'url_hinh' => $item->url_hinh,
                    'active' => $item->active,
                    'danh_muc' => [
                        'id_danh_muc' => optional($item->danhMuc)->id_danh_muc,
                        'ten_danh_muc' => optional($item->danhMuc)->ten_danh_muc,
                    ],
                    'mon_phus' => $addons->map(function($monPhu) {
                            return [
                                'id_mon_phu' => $monPhu->id_mon_phu,
                                'ten_tuy_chon' => $monPhu->ten_tuy_chon,
                                'gia_tuy_chon' => $monPhu->gia_tuy_chon,
                                'gia_formatted' => method_exists($monPhu, 'getGiaFormattedAttribute') ? $monPhu->getGiaFormattedAttribute() : null,
                                'active' => $monPhu->active,
                                'is_mien_phi' => method_exists($monPhu, 'isMienPhi') ? $monPhu->isMienPhi() : ($monPhu->gia_tuy_chon == 0),
                                'is_tinh_phi' => method_exists($monPhu, 'isTinhPhi') ? $monPhu->isTinhPhi() : ($monPhu->gia_tuy_chon > 0),
                            ];
                        }),
                    'created_at' => $item->created_at,
                    'updated_at' => $item->updated_at,
                ];
            });

            return response()->json([
                'error' => false,
                'message' => 'Kết quả tìm kiếm món ăn',
                'data' => $data
            ]);
        } catch (\Exception $e) {
            Log::error('MonAn timkiemmonan error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi tìm kiếm món ăn',
                'details' => $e->getMessage()
            ], 500);
        }
    }

    // POST /api/post-mon-an-gan-mon-phu/{id_mon_an} - Gán món phụ cho món ăn
    public function ganmonphu(Request $request, $id_mon_an)
    {
        // Lấy user từ session hoặc cookie
        $user = $this->getCurrentUser($request);
        
        if (!$user) {
            return response()->json([
                'error' => true,
                'message' => 'Người dùng chưa đăng nhập'
            ], 401);
        }

        if (!$user->id_doanh_nghiep) {
            return response()->json([
                'error' => true,
                'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'mon_phu_ids' => 'nullable|array',
            'mon_phu_ids.*' => 'exists:mon_phu,id_mon_phu',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => true,
                'message' => 'Dữ liệu không hợp lệ',
                'details' => $validator->errors()
            ], 422);
        }

        try {
            $monAn = MonAn::find($id_mon_an);
            
            if (!$monAn) {
                return response()->json([
                    'error' => true,
                    'message' => 'Món ăn không tồn tại'
                ], 404);
            }

            // Kiểm tra authorization: món ăn phải thuộc danh mục của doanh nghiệp của user
            if (!$monAn->danhMuc || $monAn->danhMuc->id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Bạn không có quyền thao tác với món ăn của doanh nghiệp khác'
                ], 403);
            }

            // Sync món phụ (sẽ xóa các món phụ cũ và thêm món phụ mới)
            $ids = $request->mon_phu_ids ?? [];
            // Không có thay đổi
            if (empty($ids)) {
                return response()->json([
                    'error' => false,
                    'message' => 'Không có thay đổi món kèm',
                    'data' => [
                        'id_mon_an' => $monAn->id_mon_an,
                    ],
                ]);
            }

            // Xác thực bổ sung: chỉ nhận những id_mon_phu cùng doanh nghiệp và đang active
            $ids = array_values(array_unique(array_map('intval', (array) $ids)));
            $validIdsQuery = MonPhu::query()->whereIn('id_mon_phu', $ids)->active();
            if (\Schema::hasColumn('mon_phu', 'id_doanh_nghiep')) {
                $validIdsQuery->where('id_doanh_nghiep', $user->id_doanh_nghiep);
            }
            $validIds = $validIdsQuery->pluck('id_mon_phu')->all();
            if (empty($validIds)) {
                return response()->json([
                    'error' => true,
                    'message' => 'Danh sách món kèm không hợp lệ',
                    'details' => ['mon_phu_ids' => ['Không có id hợp lệ thuộc doanh nghiệp của bạn']],
                ], 422);
            }
            if (\Schema::hasTable('monan_monphu')) {
                $monAn->monPhus()->sync($validIds);
                // Nếu có cột trạng thái trên mon_phu, cập nhật theo lựa chọn
                if (\Schema::hasColumn('mon_phu', 'trang_thai_mon_phu')) {
                    // Đặt 1 cho những món phụ được chọn
                    MonPhu::whereIn('id_mon_phu', $validIds)->update(['trang_thai_mon_phu' => 1]);
                    // Đặt 0 cho những món phụ khác đang gắn với món này nhưng không còn trong danh sách
                    try {
                        $currentIds = $monAn->monPhus()->pluck('mon_phu.id_mon_phu')->all();
                        $toDisable = array_diff($currentIds, $validIds);
                        if (!empty($toDisable)) {
                            MonPhu::whereIn('id_mon_phu', $toDisable)->update(['trang_thai_mon_phu' => 0]);
                        }
                    } catch (\Throwable $t) {}
                }
            } else {
                // Fallback legacy mode: dùng cột id_mon_an trên bảng mon_phu (nếu có)
                if (\Schema::hasColumn('mon_phu', 'id_mon_an')) {
                    // Một số schema cũ đặt id_mon_an NOT NULL nên không thể đặt NULL.
                    // Nếu không chọn gì (ids rỗng) thì giữ nguyên liên kết cũ để tránh lỗi ràng buộc.
                    if (!empty($validIds)) {
                        // Gán mới
                        MonPhu::whereIn('id_mon_phu', $validIds)->update(['id_mon_an' => $monAn->id_mon_an]);
                        // Cố gắng gỡ những món kèm không còn trong danh sách
                        try {
                            MonPhu::where('id_mon_an', $monAn->id_mon_an)
                                ->whereNotIn('id_mon_phu', $validIds)
                                ->update(['id_mon_an' => null]);
                        } catch (\Throwable $t) {
                            // Nếu cột id_mon_an NOT NULL, thao tác này sẽ thất bại — bỏ qua để tránh 500
                        }
                        // Cập nhật cột trạng thái mới nếu có
                        if (\Schema::hasColumn('mon_phu', 'trang_thai_mon_phu')) {
                            MonPhu::whereIn('id_mon_phu', $validIds)->update(['trang_thai_mon_phu' => 1]);
                            try {
                                MonPhu::where('id_mon_an', $monAn->id_mon_an)
                                    ->whereNotIn('id_mon_phu', $validIds)
                                    ->update(['trang_thai_mon_phu' => 0]);
                            } catch (\Throwable $t) {}
                        }
                    }
                } else {
                    throw new \Exception('Không tìm thấy cấu trúc lưu món kèm (thiếu bảng pivot và cột id_mon_an).');
                }
            }

            // Chỉ load quan hệ khi bảng pivot tồn tại để tránh lỗi 1146
            if (\Schema::hasTable('monan_monphu') && \Schema::hasTable('mon_phu')) {
                $monAn->load('monPhus');
            }

            return response()->json([
                'error' => false,
                'message' => 'Gán món phụ cho món ăn thành công',
                'data' => [
                    'id_mon_an' => $monAn->id_mon_an,
                    'ten_mon_an' => $monAn->ten_mon_an,
                    'mon_phus' => $monAn->monPhus->map(function($monPhu) {
                        return [
                            'id_mon_phu' => $monPhu->id_mon_phu,
                            'ten_tuy_chon' => $monPhu->ten_tuy_chon,
                            'gia_tuy_chon' => $monPhu->gia_tuy_chon,
                            'gia_formatted' => $monPhu->getGiaFormattedAttribute(),
                        ];
                    })
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('MonAn ganmonphu error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi gán món phụ',
                'details' => $e->getMessage()
            ], 500);
        }
    }

    // DELETE /api/delete-mon-an-go-mon-phu/{id_mon_an}/{id_mon_phu} - Gỡ món phụ khỏi món ăn
    public function gomonphu(Request $request, $id_mon_an, $id_mon_phu)
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser($request);
            
            if (!$user) {
                return response()->json([
                    'error' => true,
                    'message' => 'Người dùng chưa đăng nhập'
                ], 401);
            }

            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.'
                ], 403);
            }

            $monAn = MonAn::find($id_mon_an);
            
            if (!$monAn) {
                return response()->json([
                    'error' => true,
                    'message' => 'Món ăn không tồn tại'
                ], 404);
            }

            // Kiểm tra authorization: món ăn phải thuộc danh mục của doanh nghiệp của user
            if (!$monAn->danhMuc || $monAn->danhMuc->id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Bạn không có quyền thao tác với món ăn của doanh nghiệp khác'
                ], 403);
            }

            // Detach món phụ
            $monAn->monPhus()->detach($id_mon_phu);

            return response()->json([
                'error' => false,
                'message' => 'Gỡ món phụ khỏi món ăn thành công'
            ]);

        } catch (\Exception $e) {
            Log::error('MonAn gomonphu error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi gỡ món phụ',
                'details' => $e->getMessage()
            ], 500);
        }
    }

    // POST /api/post-mon-an-them-mon-phu/{id_mon_an} - Thêm món phụ vào món ăn (không xóa món cũ)
    public function themmonphu(Request $request, $id_mon_an)
    {
        // Lấy user từ session hoặc cookie
        $user = $this->getCurrentUser($request);
        
        if (!$user) {
            return response()->json([
                'error' => true,
                'message' => 'Người dùng chưa đăng nhập'
            ], 401);
        }

        if (!$user->id_doanh_nghiep) {
            return response()->json([
                'error' => true,
                'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'mon_phu_ids' => 'required|array',
            'mon_phu_ids.*' => 'exists:mon_phu,id_mon_phu',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => true,
                'message' => 'Dữ liệu không hợp lệ',
                'details' => $validator->errors()
            ], 422);
        }

        try {
            $monAn = MonAn::find($id_mon_an);
            
            if (!$monAn) {
                return response()->json([
                    'error' => true,
                    'message' => 'Món ăn không tồn tại'
                ], 404);
            }

            // Kiểm tra authorization: món ăn phải thuộc danh mục của doanh nghiệp của user
            if (!$monAn->danhMuc || $monAn->danhMuc->id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Bạn không có quyền thao tác với món ăn của doanh nghiệp khác'
                ], 403);
            }

            // Attach món phụ (giữ nguyên món cũ)
            $ids = $request->mon_phu_ids ?? [];
            if (\Schema::hasTable('monan_monphu')) {
                if (!empty($ids)) {
                    // Lọc id hợp lệ theo DN
                    $ids = array_values(array_unique(array_map('intval', (array) $ids)));
                    $validIdsQuery = MonPhu::query()->whereIn('id_mon_phu', $ids)->active();
                    if (\Schema::hasColumn('mon_phu', 'id_doanh_nghiep')) {
                        $validIdsQuery->where('id_doanh_nghiep', $user->id_doanh_nghiep);
                    }
                    $validIds = $validIdsQuery->pluck('id_mon_phu')->all();
                    if (!empty($validIds)) {
                        $monAn->monPhus()->syncWithoutDetaching($validIds);
                        if (\Schema::hasColumn('mon_phu', 'trang_thai_mon_phu')) {
                            MonPhu::whereIn('id_mon_phu', $validIds)->update(['trang_thai_mon_phu' => 1]);
                        }
                    }
                }
            } else {
                if (\Schema::hasColumn('mon_phu', 'id_mon_an')) {
                    if (!empty($ids)) {
                        $ids = array_values(array_unique(array_map('intval', (array) $ids)));
                        $validIdsQuery = MonPhu::query()->whereIn('id_mon_phu', $ids)->active();
                        if (\Schema::hasColumn('mon_phu', 'id_doanh_nghiep')) {
                            $validIdsQuery->where('id_doanh_nghiep', $user->id_doanh_nghiep);
                        }
                        $validIds = $validIdsQuery->pluck('id_mon_phu')->all();
                        if (!empty($validIds)) {
                            MonPhu::whereIn('id_mon_phu', $validIds)->update(['id_mon_an' => $monAn->id_mon_an]);
                            if (\Schema::hasColumn('mon_phu', 'trang_thai_mon_phu')) {
                                MonPhu::whereIn('id_mon_phu', $validIds)->update(['trang_thai_mon_phu' => 1]);
                            }
                        }
                    }
                } else {
                    throw new \Exception('Không tìm thấy cấu trúc lưu món kèm (thiếu bảng pivot và cột id_mon_an).');
                }
            }

            if (\Schema::hasTable('monan_monphu') && \Schema::hasTable('mon_phu')) {
                $monAn->load('monPhus');
            }

            return response()->json([
                'error' => false,
                'message' => 'Thêm món phụ vào món ăn thành công',
                'data' => [
                    'id_mon_an' => $monAn->id_mon_an,
                    'ten_mon_an' => $monAn->ten_mon_an,
                    'mon_phus' => $monAn->monPhus->map(function($monPhu) {
                        return [
                            'id_mon_phu' => $monPhu->id_mon_phu,
                            'ten_tuy_chon' => $monPhu->ten_tuy_chon,
                            'gia_tuy_chon' => $monPhu->gia_tuy_chon,
                            'gia_formatted' => $monPhu->getGiaFormattedAttribute(),
                        ];
                    })
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('MonAn themmonphu error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi thêm món phụ',
                'details' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Lấy danh sách món ăn cho NV (theo doanh nghiệp của user, hỗ trợ cookie auth).
     * Staff API: /mon-an-nv/get-danh-sach
     */
    public function laydanhsachmonantheocuahang(Request $request)
    {
        try {
            $user = $this->getCurrentUser($request);
            if (!$user) {
                return response()->json([
                    'error' => true,
                    'message' => 'Người dùng chưa đăng nhập',
                ], 401);
            }

            $idDoanhNghiep = $user->id_doanh_nghiep;
            if (!$idDoanhNghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Tài khoản chưa được gán doanh nghiệp',
                ], 400);
            }

            $perPage = (int)($request->input('per_page') ?? 15);
            $page = (int)($request->input('page') ?? 1);
            $search = $request->input('search');
            $categoryId = $request->input('category_id');
            $sort = $request->input('sort', 'asc');

            $query = MonAn::with('danhMuc')
                ->active()
                ->whereHas('danhMuc', function ($q) use ($idDoanhNghiep) {
                    $q->where('id_doanh_nghiep', $idDoanhNghiep);
                });

            if ($search) {
                $query->where(function ($q) use ($search) {
                    $q->where('ten_mon_an', 'like', '%' . $search . '%')
                        ->orWhere('mo_ta', 'like', '%' . $search . '%');
                });
            }
            if ($categoryId) {
                $query->where('id_danh_muc', $categoryId);
            }
            $query->orderBy('gia', $sort === 'desc' ? 'desc' : 'asc');

            $monAns = $query->paginate($perPage, ['*'], 'page', $page);

            $data = $monAns->getCollection()->map(function ($mon) {
                $danhMuc = $mon->relationLoaded('danhMuc') ? $mon->danhMuc : null;
                return [
                    'id_mon_an' => $mon->id_mon_an,
                    'ten_mon_an' => $mon->ten_mon_an,
                    'gia' => (float) $mon->gia,
                    'gia_formatted' => $mon->getGiaFormattedAttribute(),
                    'mo_ta' => $mon->mo_ta,
                    'url_hinh' => $mon->image_url ?? '',
                    'kha_dung' => (int) ($mon->kha_dung ?? $mon->active ?? 1),
                    'id_danh_muc' => $mon->id_danh_muc,
                    'danh_muc' => [
                        'id_danh_muc' => $danhMuc ? $danhMuc->id_danh_muc : null,
                        'ten_danh_muc' => $danhMuc ? ($danhMuc->ten_danh_muc ?? '') : '',
                    ],
                ];
            });

            return response()->json([
                'data' => [
                    'data' => $data,
                    'total' => $monAns->total(),
                    'per_page' => $monAns->perPage(),
                    'current_page' => $monAns->currentPage(),
                    'last_page' => $monAns->lastPage(),
                ],
            ]);
        } catch (\Exception $e) {
            Log::error('MonAn laydanhsachmonantheocuahang: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi lấy danh sách món ăn',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * GET /mon-an-nv/get-chi-tiet?id=... — Chi tiết món cho NV.
     */
    public function laymonantheoid(Request $request)
    {
        try {
            $idMonAn = $request->query('id') ?? $request->input('id_mon_an');
            if (!$idMonAn) {
                return response()->json(['error' => true, 'message' => 'Thiếu id món ăn'], 400);
            }

            $monAn = MonAn::with('danhMuc')->find($idMonAn);
            if (!$monAn) {
                return response()->json(['error' => true, 'message' => 'Không tìm thấy món ăn'], 404);
            }

            $user = $this->getCurrentUser($request);
            if (!$user) {
                return response()->json(['error' => true, 'message' => 'Người dùng chưa đăng nhập'], 401);
            }
            $idDnUser = $user->id_doanh_nghiep ?? null;
            $danhMuc = $monAn->relationLoaded('danhMuc') ? $monAn->danhMuc : null;
            if ($idDnUser && $danhMuc && (int) $danhMuc->id_doanh_nghiep !== (int) $idDnUser) {
                return response()->json(['error' => true, 'message' => 'Bạn không có quyền xem món ăn này'], 403);
            }

            // Món phụ: chỉ load nếu bảng mon_phu tồn tại, tránh 500 khi DB chưa có bảng
            $monPhusList = [];
            try {
                if (\Illuminate\Support\Facades\Schema::hasTable('mon_phu')) {
                    $monAn->load('monPhus');
                    if ($monAn->monPhus) {
                        foreach ($monAn->monPhus as $monPhu) {
                            $giaPhu = (int) ($monPhu->gia_tuy_chon ?? 0);
                            $monPhusList[] = [
                                'id_mon_phu' => $monPhu->id_mon_phu,
                                'ten_tuy_chon' => $monPhu->ten_tuy_chon ?? '',
                                'gia_tuy_chon' => $giaPhu,
                                'gia_formatted' => '+' . number_format($giaPhu, 0, ',', '.') . ' VNĐ',
                            ];
                        }
                    }
                }
            } catch (\Throwable $e) {
                Log::warning('MonAn laymonantheoid: mon_phu skip - ' . $e->getMessage());
            }

            $gia = $monAn->gia !== null && $monAn->gia !== '' ? (float) $monAn->gia : 0.0;
            $giaFormatted = number_format($gia, 0, ',', '.') . ' VNĐ';
            $urlHinh = $monAn->url_hinh ?? '';
            if ($urlHinh && !\Illuminate\Support\Str::startsWith($urlHinh, ['/storage', 'http', 'https'])) {
                $urlHinh = \Illuminate\Support\Facades\Storage::url($urlHinh);
            }
            if (!$urlHinh) {
                $urlHinh = asset('images/default.jpg');
            }

            $data = [
                'id_mon_an' => $monAn->id_mon_an,
                'ten_mon_an' => $monAn->ten_mon_an ?? '',
                'gia' => $gia,
                'gia_formatted' => $giaFormatted,
                'mo_ta' => $monAn->mo_ta ?? '',
                'url_hinh' => $urlHinh,
                'hinh_anh' => $urlHinh,
                'id_danh_muc' => $monAn->id_danh_muc,
                'id_cua_hang' => $monAn->id_cua_hang ?? null,
                'kha_dung' => (int) ($monAn->kha_dung ?? $monAn->active ?? 1),
                'trang_thai' => (int) ($monAn->kha_dung ?? $monAn->active ?? 1),
                'danh_muc' => $danhMuc ? ['id_danh_muc' => $danhMuc->id_danh_muc, 'ten_danh_muc' => $danhMuc->ten_danh_muc ?? ''] : null,
                'mon_phus' => $monPhusList,
            ];

            return response()->json([
                'error' => false,
                'data' => $data,
            ]);
        } catch (\Exception $e) {
            Log::error('MonAn laymonantheoid: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi lấy chi tiết món ăn',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Cập nhật trạng thái món ăn (NV: bật/tắt khả dụng).
     * PUT /mon-an-nv/put-cap-nhat-trang-thai?id=... body: { kha_dung: 0|1 }
     */
    public function capnhattrangthaimon(Request $request)
    {
        try {
            $idMonAn = $request->input('id') ?? $request->input('id_mon_an');
            $khaDung = $request->input('kha_dung');

            if (!$idMonAn || !$request->has('kha_dung')) {
                return response()->json([
                    'error' => true,
                    'message' => 'Thiếu id (hoặc id_mon_an) hoặc kha_dung',
                ], 400);
            }

            $monAn = MonAn::with('danhMuc')->find($idMonAn);
            if (!$monAn) {
                return response()->json(['error' => true, 'message' => 'Không tìm thấy món ăn'], 404);
            }

            $user = $this->getCurrentUser($request);
            if (!$user) {
                return response()->json(['error' => true, 'message' => 'Người dùng chưa đăng nhập'], 401);
            }
            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Tài khoản chưa được gán doanh nghiệp',
                ], 403);
            }
            if (!$monAn->danhMuc || $monAn->danhMuc->id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Bạn không có quyền cập nhật món ăn này',
                ], 403);
            }

            $monAn->kha_dung = (int) $khaDung;
            if (in_array('active', $monAn->getFillable(), true)) {
                $monAn->active = (int) $khaDung ? 1 : 0;
            }
            $monAn->save();

            return response()->json([
                'error' => false,
                'message' => 'Cập nhật trạng thái thành công',
                'data' => [
                    'id_mon_an' => $monAn->id_mon_an,
                    'ten_mon_an' => $monAn->ten_mon_an,
                    'kha_dung' => (int) $monAn->kha_dung,
                ],
            ]);
        } catch (\Exception $e) {
            Log::error('MonAn capnhattrangthaimon: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi cập nhật trạng thái',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * GET /api/gio-hang/{id_ban_an} - Lấy giỏ hàng (đơn hàng chưa thanh toán) của một bàn
     */
    public function gioHang(Request $request, $id_ban_an)
    {
        try {
            // Tìm đơn hàng chưa thanh toán cho bàn này
            $donHang = DonHang::with(['chiTietDonHangs.monAn'])
                ->where('id_ban_an', $id_ban_an)
                ->where('trang_thai_thanh_toan', 'unpaid')
                ->orderByDesc('created_at')
                ->first();

            if (!$donHang) {
                return response()->json([
                    'error' => false,
                    'message' => 'Không có đơn hàng nào cho bàn này',
                    'data' => [
                        'id_don_hang' => null,
                        'id_ban_an' => $id_ban_an,
                        'items' => [],
                        'tong_tien' => 0,
                        'phi_dich_vu' => 0,
                        'vat' => 0,
                        'tong_cong' => 0,
                    ]
                ], 200);
            }

            // Lấy thông tin chi tiết các món trong đơn
            $items = $donHang->chiTietDonHangs->map(function($chiTiet) {
                return [
                    'id_chi_tiet_don_hang' => $chiTiet->id_chi_tiet_don_hang,
                    'id_mon_an' => $chiTiet->id_mon_an,
                    'ten_mon_an' => $chiTiet->monAn->ten_mon_an ?? 'Món ăn không xác định',
                    'so_luong' => $chiTiet->so_luong,
                    'gia' => $chiTiet->gia,
                    'tong_tien_mon' => $chiTiet->so_luong * $chiTiet->gia,
                    'ghi_chu' => $chiTiet->ghi_chu,
                    'trang_thai_che_bien' => $chiTiet->trang_thai_che_bien,
                    'url_hinh' => $chiTiet->monAn->url_hinh ?? null,
                ];
            })->values();

            $tongCong = $donHang->tong_tien + $donHang->phi_dich_vu + $donHang->vat;

            return response()->json([
                'error' => false,
                'message' => 'Lấy giỏ hàng thành công',
                'data' => [
                    'id_don_hang' => $donHang->id_don_hang,
                    'id_ban_an' => $donHang->id_ban_an,
                    'items' => $items,
                    'tong_tien' => $donHang->tong_tien,
                    'phi_dich_vu' => $donHang->phi_dich_vu,
                    'vat' => $donHang->vat,
                    'tong_cong' => $tongCong,
                    'trang_thai_don_hang' => $donHang->trang_thai_don_hang,
                    'trang_thai_thanh_toan' => $donHang->trang_thai_thanh_toan,
                ]
            ], 200);

        } catch (\Exception $e) {
            Log::error('MonAn gioHang error: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi lấy giỏ hàng',
                'details' => $e->getMessage()
            ], 500);
        }
    }
}