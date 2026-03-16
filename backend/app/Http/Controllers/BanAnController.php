<?php

namespace App\Http\Controllers;

use App\Models\DonHang;              // <-- THÊM
use App\Models\ChiTietDonHang;  

use App\Models\BanAn;
use App\Models\DatBan;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use SimpleSoftwareIO\QrCode\Facades\QrCode;
use Illuminate\Support\Facades\Storage;
use CloudinaryLabs\CloudinaryLaravel\Facades\Cloudinary;

class BanAnController extends Controller
{
    public function index(Request $request)
    {
        try {
            $perPage = $request->get('perPage', 10);
            $search = $request->get('search', '');
            $status = $request->get('status', '');
            $idCuaHang = $request->integer('id_cua_hang') ?: (Auth::user()?->id_cua_hang ? (int) Auth::user()->id_cua_hang : null);

            $query = BanAn::query();
            if ($idCuaHang) {
                $query->where('id_cua_hang', $idCuaHang);
            }
            if ($search) {
                $query->where('ten_ban', 'like', '%' . $search . '%');
            }
            if ($status) {
                $query->where('trang_thai', $status);
            }

            $tables = $query->orderBy('id_ban_an', 'desc')->paginate($perPage);

            // Bổ sung thông tin đơn hàng chưa thanh toán + đặt bàn cho từng bàn trong danh sách
            $tables->getCollection()->transform(function ($table) use ($request) {
                $donHang = DonHang::with('chiTietDonHangs')
                    ->where('id_ban_an', $table->id_ban_an)
                    ->where(function ($q) {
                        $q->where('trang_thai_thanh_toan', 'unpaid')
                          ->orWhere('trang_thai_thanh_toan', 'Chưa thanh toán')
                          ->orWhere('trang_thai_thanh_toan', 'chua_thanh_toan')
                          ->orWhere('trang_thai_thanh_toan', '')
                          ->orWhereNull('trang_thai_thanh_toan');
                    })
                    ->latest('created_at')
                    ->first();

                $orderCount = $donHang?->chiTietDonHangs?->sum('so_luong') ?? 0;
                $orderTotal = $donHang
                    ? $donHang->chiTietDonHangs->sum(function ($r) {
                        return ((int) ($r->so_luong ?? 0)) * (float) ($r->gia ?? 0);
                    })
                    : 0;

                $hasOrder = $orderCount > 0 || $orderTotal > 0;

                // Đặt bàn: lấy bản ghi đặt bàn (active) từ đầu ngày hôm nay trở đi để tránh lệch timezone
                $datBan = DatBan::where('id_ban_an', $table->id_ban_an)
                    ->where('active', true)
                    ->where('thoi_gian_dat', '>=', \Carbon\Carbon::today())
                    ->orderBy('thoi_gian_dat')
                    ->first();
                $datBanPayload = $datBan ? [
                    'id_dat_ban' => $datBan->id_dat_ban,
                    'ten_khach' => $datBan->ten_khach,
                    'so_dien_thoai' => $datBan->so_dien_thoai,
                    'thoi_gian_dat' => $datBan->thoi_gian_dat?->format('Y-m-d\TH:i'),
                    'ghi_chu' => $datBan->ghi_chu,
                ] : null;

                // FE trang nhân viên dùng trang_thai === "dang_phuc_vu" để bật switch và hiển thị khách
                // Khi for_admin=1 (trang Admin quản lý bàn): trả đúng trang_thai trong DB (Trống/Đang sử dụng) để sửa được
                $forAdmin = $request->boolean('for_admin') || $request->get('for_admin') == '1';
                $trangThai = $forAdmin
                    ? ($table->trang_thai ?: 'Trống')
                    : ($hasOrder ? 'dang_phuc_vu' : ($datBanPayload ? 'dang_phuc_vu' : 'con_trong'));

                return [
                    'id_ban_an'    => $table->id_ban_an,
                    'id_cua_hang'  => $table->id_cua_hang,
                    'ten_ban'      => $table->ten_ban,
                    'url_ma_qr'    => $table->url_ma_qr,
                    'suc_chua'     => $table->suc_chua,
                    'trang_thai'   => $trangThai,
                    'active'       => $table->active,
                    'created_at'   => $table->created_at,
                    'updated_at'   => $table->updated_at,
                    'current_order_id' => $donHang?->id_don_hang,
                    'order_count'      => $orderCount,
                    'order_total'      => $orderTotal,
                    'dat_ban'          => $datBanPayload,
                ];
            });

            return response()->json([
                'error' => false,
                'message' => 'Danh sách bàn ăn',
                'data' => $tables,
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi lấy danh sách bàn ăn',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

    public function getDonHangTheoBan(Request $request)
{
    try {
        $tables = \App\Models\BanAn::orderBy('id_ban_an')->get();

        $tablesWithOrders = $tables->map(function ($table) {
            $donHang = DonHang::with('chiTietDonHangs')   // <-- bỏ select giới hạn cột, dùng đúng tên relation
                ->where('id_ban_an', $table->id_ban_an)
                ->where(function ($q) {
                    $q->where('trang_thai_thanh_toan', 'unpaid')
                      ->orWhere('trang_thai_thanh_toan', 'Chưa thanh toán')
                      ->orWhere('trang_thai_thanh_toan', 'chua_thanh_toan')
                      ->orWhere('trang_thai_thanh_toan', '')
                      ->orWhereNull('trang_thai_thanh_toan');
                })
                ->latest('created_at')
                ->first();

            $orderCount = $donHang?->chiTietDonHangs?->sum('so_luong') ?? 0;
            $orderTotal = $donHang
                ? $donHang->chiTietDonHangs?->sum(fn($r) => ((int) ($r->so_luong ?? 0)) * (float) ($r->gia ?? 0)) ?? 0
                : 0;

            $hasOrder = $orderCount > 0 || $orderTotal > 0;

            return [
                'id_ban_an'   => $table->id_ban_an,
                'ten_ban'     => $table->ten_ban,
                'suc_chua'    => $table->suc_chua,
                'trang_thai'  => $hasOrder ? 'Đang sử dụng' : 'Trống',
                'has_order'   => $hasOrder,
                'order_count' => $orderCount,
                'order_total' => $orderTotal,
                // thêm id đơn hàng hiện tại (chưa thanh toán nếu có)
                'current_order_id' => $donHang?->id_don_hang,
                'id_cua_hang' => $table->id_cua_hang,
                'created_at'  => $table->created_at,
                'updated_at'  => $table->updated_at,
            ];
        });

        return response()->json([
            'error'   => false,
            'message' => 'Danh sách bàn với thông tin đơn hàng',
            'data'    => $tablesWithOrders,
        ], 200);
    } catch (\Throwable $e) {
        return response()->json([
            'error'   => true,
            'message' => 'Lỗi khi lấy danh sách bàn',
            'details' => $e->getMessage(),
        ], 500);
    }
}
 
    public function store(Request $request)
    {
        Log::info('👉 [store] Yêu cầu tạo bàn ăn', ['input' => $request->all()]);

        $validator = Validator::make($request->all(), [
            'ten_ban' => 'required|string|max:255|unique:ban_an,ten_ban,NULL,id_ban_an',
            'suc_chua' => 'required|integer|min:1',
            'trang_thai' => 'required|string|in:Trống,Đang sử dụng',
            'url_ma_qr'  => 'nullable|url',
        ], [
            'ten_ban.max' => 'Tên bàn tối đa 255 ký tự',
            'url_ma_qr.url' => 'URL mã qr phải là 1 đường dẫn',
            'suc_chua.min' => 'Sức chứa ít nhất là 1',
            'ten_ban.required' => 'Tên bàn là bắt buộc',
            'ten_ban.unique' => 'Tên bàn đã tồn tại',
            'suc_chua.required' => 'Sức chứa là bắt buộc',
            'trang_thai.required' => 'Trạng thái là bắt buộc',
            'trang_thai.in' => 'Trạng thái không hợp lệ. Chọn Trống hoặc Đang sử dụng',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => true,
                'message' => 'Dữ liệu không hợp lệ',
                'details' => $validator->errors(),
            ], 422);
        }

        try {
            $data = $request->only(['ten_ban', 'suc_chua', 'trang_thai', 'id_cua_hang']);
            $data['url_ma_qr'] = '';
            
            // Explicitly validate and normalize trang_thai value
            $validStatuses = ['Trống', 'Đang sử dụng'];
            if (!isset($data['trang_thai']) || !in_array($data['trang_thai'], $validStatuses, true)) {
                $data['trang_thai'] = 'Trống';
            }
            
            // Ensure values are properly cast to strings for database
            $data['ten_ban'] = (string) trim($data['ten_ban']);
            $data['suc_chua'] = (int) $data['suc_chua'];
            $data['trang_thai'] = (string) $data['trang_thai'];
            $data['id_cua_hang'] = (int) $data['id_cua_hang'];

            Log::info('📝 [store] Data before insert', [
                'ten_ban' => $data['ten_ban'],
                'suc_chua' => $data['suc_chua'],
                'trang_thai' => $data['trang_thai'],
                'trang_thai_length' => strlen($data['trang_thai']),
                'id_cua_hang' => $data['id_cua_hang'],
            ]);

            // Explicitly set UTF-8 charset for this connection
            \Illuminate\Support\Facades\DB::statement("SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci");
            
            // Use query builder with explicit parameter binding to handle UTF-8 properly
            $id = \Illuminate\Support\Facades\DB::table('ban_an')->insertGetId([
                'ten_ban' => $data['ten_ban'],
                'suc_chua' => $data['suc_chua'],
                'trang_thai' => $data['trang_thai'],
                'id_cua_hang' => $data['id_cua_hang'],
                'url_ma_qr' => $data['url_ma_qr'],
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            
            $banAn = BanAn::findOrFail($id);
            $base  = rtrim(config('app.frontend_url', env('FRONTEND_URL', 'http://localhost:5173')), '/');
            $query = http_build_query([
                'id_cua_hang' => $banAn->id_cua_hang,
                'id_ban'      => $banAn->id_ban_an,
            ], '', '&', PHP_QUERY_RFC3986);

            $deeplink = "{$base}/khachhang/mon-an?{$query}";

          
            try {
                $svgContent = QrCode::format('svg')
                    ->size(300)->margin(2)->errorCorrection('H')
                    ->generate($deeplink);

                $tempPath = storage_path("app/temp_qr_{$banAn->id_ban_an}.svg");
                file_put_contents($tempPath, $svgContent);

                
                $cloudinary = new \Cloudinary\Cloudinary([
                    'cloud' => [
                        'cloud_name' => env('CLOUDINARY_CLOUD_NAME'),
                        'api_key' => env('CLOUDINARY_API_KEY'),
                        'api_secret' => env('CLOUDINARY_API_SECRET'),
                    ],
                ]);

                $uploadResponse = $cloudinary->uploadApi()->upload($tempPath, [
                    'folder' => 'qrcodes',                
                    'use_filename' => true,              
                    'unique_filename' => false,          
                    'public_id' => 'ban_' . $banAn->id_ban_an, 
                    'resource_type' => 'image',           
                ]);

                if (isset($uploadResponse['secure_url'])) {
                    $banAn->url_ma_qr = $uploadResponse['secure_url'];
                    $banAn->save();
                }

                
                if (file_exists($tempPath)) {
                    unlink($tempPath);
                }
            } catch (\Exception $qrError) {
                Log::warning('⚠️ [store] QR generation/upload failed', ['error' => $qrError->getMessage()]);
                // Continue without QR URL
            }

            Log::info('📝 [store] Đã lưu bàn ăn với QR', ['ban_an' => $banAn->toArray()]);

            return response()->json([
                'error' => false,
                'message' => 'Tạo bàn ăn thành công',
                'data' => $banAn,
            ], 201);
        } catch (\Exception $e) {
            Log::error('❌ [store] Lỗi tạo bàn ăn', ['exception' => $e]);
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi tạo bàn ăn',
                'details' => $e->getMessage(),
            ], 500);
        }
    }



   
    public function show(string $id)
    {
        $banAn = BanAn::find($id);

        if (!$banAn) {
            return response()->json([
                'error' => true,
                'message' => 'Không tìm thấy bàn ăn',
            ], 404);
        }

        return response()->json([
            'error' => false,
            'message' => 'Chi tiết bàn ăn',
            'data' => $banAn,
        ], 200);
    }


    
    public function update(Request $request, string $id)
    {
        $banAn = BanAn::find($id);

        if (!$banAn) {
            return response()->json([
                'error' => true,
                'message' => 'Không tìm thấy bàn ăn cần cập nhật',
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'ten_ban' => 'sometimes|string|max:255|unique:ban_an,ten_ban,' . $banAn->id_ban_an . ',id_ban_an',
            'url_ma_qr' => 'sometimes|url|max:255',
            'suc_chua' => 'sometimes|integer|min:1',
            'trang_thai' => 'sometimes|string|in:Trống,Đang sử dụng',
        ], [
            'ten_ban.max' => 'Tên bàn tối đa 255 ký tự',
            'ten_ban.unique' => 'Tên bàn đã tồn tại, vui lòng chọn tên khác',
            'url_ma_qr.url' => 'URL mã QR phải là một đường dẫn hợp lệ',
            'suc_chua.min' => 'Sức chứa ít nhất là 1',
            'trang_thai.in' => 'Trạng thái không hợp lệ. Chọn Trống hoặc Đang sử dụng',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => true,
                'message' => 'Dữ liệu không hợp lệ',
                'details' => $validator->errors(),
            ], 422);
        }

        try {
            $validated = $validator->validated();
            
            // Explicitly validate and normalize trang_thai value if present
            if (isset($validated['trang_thai'])) {
                $validStatuses = ['Trống', 'Đang sử dụng'];
                if (!in_array($validated['trang_thai'], $validStatuses, true)) {
                    $validated['trang_thai'] = 'Trống';
                }
                $validated['trang_thai'] = (string) $validated['trang_thai'];
            }
            
            // Ensure string fields are properly cast
            if (isset($validated['ten_ban'])) {
                $validated['ten_ban'] = (string) trim($validated['ten_ban']);
            }
            if (isset($validated['suc_chua'])) {
                $validated['suc_chua'] = (int) $validated['suc_chua'];
            }
            
            $validated['updated_at'] = now();
            
            Log::info('📝 [update] Data before update', [
                'id' => $id,
                'trang_thai' => $validated['trang_thai'] ?? null,
                'ten_ban' => $validated['ten_ban'] ?? null,
                'suc_chua' => $validated['suc_chua'] ?? null,
            ]);
            
            // Explicitly set UTF-8 charset for this connection
            \Illuminate\Support\Facades\DB::statement("SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci");
            
            // Use query builder with explicit parameter binding for UTF-8 handling
            \Illuminate\Support\Facades\DB::table('ban_an')
                ->where('id_ban_an', $id)
                ->update($validated);
            
            // Fetch updated record
            $banAn = BanAn::findOrFail($id);


            return response()->json([
                'error' => false,
                'message' => 'Cập nhật bàn ăn thành công',
                'data' => $banAn,
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi cập nhật bàn ăn',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

   
    public function destroy(string $id)
    {
        $banAn = BanAn::find($id);

        if (!$banAn) {
            return response()->json([
                'error' => true,
                'message' => 'Không tìm thấy bàn ăn cần xóa',
            ], 404);
        }

        try {
            $banAn->delete();

            return response()->json([
                'error' => false,
                'message' => 'Xóa bàn ăn thành công',
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi ẩn bàn ăn',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

 
    public function search(Request $request)
    {
        try {
            $keyword = $request->get('keyword');
            $perPage = $request->get('perPage', 10);

            if (!$keyword) {
                return response()->json([
                    'error' => true,
                    'message' => 'Vui lòng nhập từ khóa tìm kiếm',
                ], 400);
            }

            $tables = BanAn::query()
                ->where(function ($query) use ($keyword) {
                    $query->where('ten_ban', 'LIKE', "%{$keyword}%")
                        ->orWhere('suc_chua', 'LIKE', "%{$keyword}%")
                        ->orWhere('trang_thai', 'LIKE', "%{$keyword}%");
                })
                ->orderBy('id_ban_an', 'asc')
                ->paginate($perPage);

            return response()->json([
                'error' => false,
                'message' => 'Kết quả tìm kiếm bàn ăn',
                'data' => $tables,
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi tìm kiếm bàn ăn',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

   
    public function laydanhsachbanan(Request $request)
    {
        return $this->index($request);
    }

    public function taoban(Request $request)
    {
        return $this->store($request);
    }

    public function laybanantheoid($id)
    {
        return $this->show($id);
    }

    public function capnhatbanan(Request $request, $id)
    {
        return $this->update($request, $id);
    }

    public function xoabanan($id)
    {
        return $this->destroy($id);
    }

    public function timkiembanan(Request $request)
    {
        return $this->search($request);
    }

    public function laydonhangtheoban(Request $request)
    {
        return $this->getDonHangTheoBan($request);
    }

    /**
     * POST /api/post-dat-ban — Đặt bàn (table reservation).
     * Body: id_ban_an, ten_khach, so_dien_thoai, thoi_gian_dat, ghi_chu (optional).
     */
    public function datban(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'id_ban_an' => 'required|exists:ban_an,id_ban_an',
            'ten_khach' => 'required|string|max:255',
            'so_dien_thoai' => 'required|string|max:20',
            'thoi_gian_dat' => 'required|date',
            'ghi_chu' => 'nullable|string|max:500',
        ], [
            'id_ban_an.required' => 'Vui lòng chọn bàn.',
            'id_ban_an.exists' => 'Bàn không tồn tại.',
            'ten_khach.required' => 'Vui lòng nhập tên khách.',
            'so_dien_thoai.required' => 'Vui lòng nhập số điện thoại.',
            'thoi_gian_dat.required' => 'Vui lòng chọn thời gian đặt.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => true,
                'message' => 'Dữ liệu không hợp lệ',
                'errors' => $validator->errors(),
            ], 422);
        }

        try {
            $data = $validator->validated();
            $data['thoi_gian_dat'] = \Carbon\Carbon::parse($data['thoi_gian_dat']);
            $datBan = DatBan::create($data);
            return response()->json([
                'error' => false,
                'message' => 'Đặt bàn thành công',
                'data' => $datBan,
            ], 201);
        } catch (\Exception $e) {
            Log::error('Lỗi đặt bàn: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi đặt bàn',
                'details' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * PUT /api/put-huy-dat-ban — Hủy đặt bàn (set active = false).
     * Query: id (id_dat_ban) hoặc body: id_dat_ban.
     */
    public function huydatban(Request $request): JsonResponse
    {
        $idDatBan = $request->input('id') ?? $request->input('id_dat_ban');
        if (!$idDatBan) {
            return response()->json([
                'error' => true,
                'message' => 'Thiếu id đặt bàn',
            ], 400);
        }

        $datBan = DatBan::find($idDatBan);
        if (!$datBan) {
            return response()->json([
                'error' => true,
                'message' => 'Không tìm thấy đặt bàn',
            ], 404);
        }

        try {
            $datBan->active = false;
            $datBan->save();
            return response()->json([
                'error' => false,
                'message' => 'Đã hủy đặt bàn',
            ], 200);
        } catch (\Exception $e) {
            Log::error('Lỗi hủy đặt bàn: ' . $e->getMessage());
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi hủy đặt bàn',
                'details' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }
}
