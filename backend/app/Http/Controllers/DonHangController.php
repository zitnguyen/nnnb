<?php

namespace App\Http\Controllers;

use App\Models\DonHang;
use App\Models\ChiTietDonHang;
use App\Models\ThanhToan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Auth;
use App\Models\BanAn;
use App\Models\User;

class DonHangController extends Controller
{
    private function getCurrentUser(Request $request)
    {
        $user = Auth::user();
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

    public function laytrangthaimonantrongdonhang($id_don_hang): JsonResponse
    {
        $don_hang = DonHang::with(['chiTietDonHangs.monAn'])->find($id_don_hang);
        if (!$don_hang) {
            return response()->json([
                'trang_thai' => 'error',
                'thong_bao' => 'Không tìm thấy đơn hàng',
                'du_lieu' => [],
            ], 404);
        }

        $chi_tiet = $don_hang->chiTietDonHangs->map(function ($item) {
            $mon_an = $item->monAn;
            return [
                'ten_mon' => $mon_an ? $mon_an->ten_mon_an : 'Món ăn không xác định',
                'duong_dan_hinh' => $mon_an ? ($mon_an->url_hinh ?? 'images/default.jpg') : 'images/default.jpg',
                'trang_thai_che_bien' => $item->trang_thai_che_bien ?? 'Chờ chế biến',
            ];
        })->all();

        return response()->json([
            'trang_thai' => 'success',
            'du_lieu' => $chi_tiet,
            'thong_bao' => 'Lấy trạng thái món ăn thành công',
            'tong_so' => count($chi_tiet),
        ], 200);
    }


    
    public function dathangmoi(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'id_ban_an' => 'nullable|exists:ban_an,id_ban_an',
            'id_cua_hang' => 'required|exists:cua_hang,id_cua_hang',
            'items' => 'nullable|array',
            'items.*.id_mon_an' => 'required_if:items,!null|exists:mon_an,id_mon_an',
            'items.*.so_luong' => 'required_if:items,!null|integer|min:1',
            'items.*.don_gia' => 'required_if:items,!null|numeric|min:0',
            'items.*.ghi_chu' => 'nullable|string|max:255',
            'phi_dich_vu' => 'required|numeric|min:0',
            'vat' => 'required|numeric|min:0',
            'tong_tien' => 'required|numeric|min:0',
            'sdt_khach_hang' => 'nullable|string|regex:/^[0-9+\-\(\) ]{7,20}$/',  // Allow phone numbers 7-20 chars
        ]);

        if ($validator->fails()) {
            return response()->json([
                'trang_thai' => 'error',
                'thong_bao' => 'Dữ liệu đầu vào không hợp lệ',
                'errors' => $validator->errors(),
            ], 422);
        }        
        $ORDER_STATUS_NEW = 'pending';
        $PAY_STATUS_UNPAID = 'unpaid';  // Changed from 'chua_thanh_toan' to match enum('unpaid','paid','refunded')
        $DETAIL_COOKING = 'pending';

        try {
            return DB::transaction(function () use ($request, $ORDER_STATUS_NEW, $PAY_STATUS_UNPAID, $DETAIL_COOKING) {
                Log::info('[PLACE] incoming', $request->only('id_cua_hang', 'id_ban_an', 'tong_tien', 'phi_dich_vu', 'vat'));

                // Convert id_ban_an = 0 to null to avoid foreign key constraint violation
                $id_ban_an = ($request->id_ban_an && $request->id_ban_an != 0) ? $request->id_ban_an : null;

                $conditions = [
                    'id_cua_hang' => (int)$request->id_cua_hang,
                    'id_ban_an'   => $id_ban_an,
                ];

                Log::info('[PLACE] search conditions', $conditions);
                $don_hang = DonHang::where('id_cua_hang', $request->id_cua_hang)
                    ->when(!is_null($id_ban_an), function ($q) use ($id_ban_an) {
                        $q->where('id_ban_an', $id_ban_an);
                    }, function ($q) {
                        $q->whereNull('id_ban_an');
                    })
                    ->where('trang_thai_thanh_toan', $PAY_STATUS_UNPAID)
                    ->lockForUpdate()
                    ->first();
                Log::info('[PLACE] found open order id', ['id' => $don_hang?->id_don_hang, 'status' => $don_hang?->trang_thai_thanh_toan]);
                if (!$don_hang) {
                    $don_hang = DonHang::create([
                        'id_ban_an' => $id_ban_an,  // Use converted null value instead of raw request value
                        'id_cua_hang' => $request->id_cua_hang,
                        'tong_tien' => 0,
                        'phi_dich_vu' => 0,
                        'vat' => 0,
                        'trang_thai_don_hang' => $ORDER_STATUS_NEW,
                        'trang_thai_thanh_toan' => $PAY_STATUS_UNPAID,
                        'sdt_khach_hang' => $request->sdt_khach_hang ?? null,  // Add customer phone
                        'qr_created_at' => now(),  // Set QR creation timestamp for 12-hour expiry
                    ]);
                }

                $tong_cong_them = 0;

                $items = $request->items ?? [];
                foreach ($items as $item) {
                    $idMon = $item['id_mon_an'];
                    $soLuong = (int) $item['so_luong'];
                    $donGia  = (float) $item['don_gia'];
                    $ghiChu  = $item['ghi_chu'] ?? null;

                    $chiTiet = ChiTietDonHang::where('id_don_hang', $don_hang->id_don_hang)
                        ->where('id_mon_an', $idMon)
                        ->where(function ($q) use ($ghiChu) {
                            if (is_null($ghiChu)) $q->whereNull('ghi_chu');
                            else $q->where('ghi_chu', $ghiChu);
                        })
                        ->where('gia', $donGia)
                        ->first();

                    if ($chiTiet) {
                        $chiTiet->so_luong += $soLuong;
                        $chiTiet->save();
                    } else {
                        ChiTietDonHang::create([
                            'id_don_hang' => $don_hang->id_don_hang,
                            'id_mon_an' => $idMon,
                            'so_luong' => $soLuong,
                            'gia' => $donGia,
                            'ghi_chu' => $ghiChu,
                            'trang_thai_che_bien' => $DETAIL_COOKING,
                        ]);
                    }

                    $tong_cong_them += $soLuong * $donGia;
                }

                $don_hang->tong_tien += (float) $request->tong_tien;
                $don_hang->phi_dich_vu += (float) $request->phi_dich_vu;
                $don_hang->vat += (float) $request->vat;

                if ($don_hang->trang_thai_don_hang !== $ORDER_STATUS_NEW) {
                    $don_hang->trang_thai_don_hang = $ORDER_STATUS_NEW;
                }

                $don_hang->save();

                return response()->json([
                    'trang_thai' => 'success',
                    'thong_bao' => $don_hang->wasRecentlyCreated
                        ? 'Đặt hàng thành công'
                        : 'Thêm món vào đơn hiện có thành công',
                    'du_lieu' => [
                        'id_don_hang' => $don_hang->id_don_hang,
                        'tong_tien' => $don_hang->tong_tien,
                        'phi_dich_vu' => $don_hang->phi_dich_vu,
                        'vat' => $don_hang->vat,
                        'so_luong_mon_them' => count($items),
                    ],
                ], 201);
            });
        } catch (\Exception $e) {
            Log::error('Lỗi khi đặt hàng: ' . $e->getMessage());
            return response()->json([
                'trang_thai' => 'error',
                'thong_bao' => 'Lỗi khi đặt hàng: ' . $e->getMessage(),
                'du_lieu' => [],
            ], 500);
        }
    }

   
    
public function laychitietdonhangtheoid(int $id_don_hang): JsonResponse
{
    try {
        $donHang = DonHang::with([
            'chiTietDonHangs' => fn ($q) => $q->with('monAn'),
            'cuaHang',
            'banAn',
        ])->find($id_don_hang);          // hoặc ->findOrFail($id_don_hang)

        if (!$donHang) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Không tìm thấy đơn hàng',
                'data'    => null,
            ], 404);
        }

        return response()->json([
            'status'  => 'success',
            'message' => 'Lấy chi tiết đơn hàng thành công',
            'data'    => $donHang,
        ], 200);
    } catch (\Throwable $e) {
        Log::error('Lỗi khi lấy chi tiết đơn hàng: '.$e->getMessage());
        return response()->json([
            'status'  => 'error',
            'message' => 'Có lỗi xảy ra khi lấy chi tiết đơn hàng',
            'data'    => null,
        ], 500);
    }
}

    /**
     * Cập nhật trạng thái thanh toán.
     * Validates payment amount, creates audit trail, calculates change correctly.
     */
    public function capnhattrangthaithanhtoan(Request $request, $id_don_hang): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'trang_thai_thanh_toan' => 'required|in:unpaid,paid,refunded,Chưa thanh toán,Đã thanh toán,Hoàn tiền',
                'payment_method'        => 'nullable|string|in:Tiền mặt,Thẻ,Chuyển khoản',
                'amount_received'       => 'nullable|numeric|min:0',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'status'  => 'error',
                    'message' => 'Dữ liệu không hợp lệ',
                    'errors'  => $validator->errors(),
                ], 422);
            }

            $donHang = DonHang::lockForUpdate()->find($id_don_hang);
            if (!$donHang) {
                return response()->json([
                    'status'  => 'error',
                    'message' => 'Không tìm thấy đơn hàng',
                    'data'    => null,
                ], 404);
            }

            // Prevent re-payment on already paid orders
            if (in_array($donHang->trang_thai_thanh_toan, ['Đã thanh toán', 'paid'])) {
                return response()->json([
                    'status'  => 'error',
                    'message' => '⚠️ Đơn hàng đã được thanh toán. Không thể thanh toán lại!',
                    'data'    => null,
                ], 400);
            }

            // Check if QR code has expired (12 hours)
            if ($donHang->isQrExpired()) {
                return response()->json([
                    'status'  => 'error',
                    'message' => '⚠️ Mã QR thanh toán đã hết hạn (12 giờ). Vui lòng tạo lại đơn hàng!',
                    'data'    => [
                        'expired_at' => $donHang->qr_created_at?->addHours(12),
                        'created_at' => $donHang->qr_created_at,
                        'hours_old' => $donHang->qr_created_at ? $donHang->qr_created_at->diffInHours(now()) : null,
                    ],
                ], 400);
            }

            $trangThai = $request->trang_thai_thanh_toan;
            if ($trangThai === 'paid')      $trangThai = 'Đã thanh toán';
            elseif ($trangThai === 'unpaid')   $trangThai = 'Chưa thanh toán';
            elseif ($trangThai === 'refunded') $trangThai = 'Hoàn tiền';

            // Trường hợp cập nhật nhanh từ trang admin (chỉ đổi trạng thái, không ghi log thanh toán chi tiết)
            if ($request->boolean('updateCurrentOrderOnly', false)) {
                // DB enum dùng giá trị tiếng Anh, map lại cho đúng
                $dbStatus = in_array($trangThai, ['Đã thanh toán', 'paid'], true)
                    ? 'paid'
                    : 'unpaid';

                $donHang->trang_thai_thanh_toan = $dbStatus;
                // Tự động cho đơn "Đã phục vụ" khi đánh dấu đã thanh toán (enum: completed)
                if ($dbStatus === 'paid') {
                    $donHang->trang_thai_don_hang = 'completed';
                }
                $donHang->save();

                return response()->json([
                    'status'  => 'success',
                    'message' => 'Cập nhật trạng thái thanh toán thành công',
                    'data'    => [
                        'id_don_hang'           => $donHang->id_don_hang,
                        'trang_thai_thanh_toan' => $donHang->trang_thai_thanh_toan,
                    ],
                ], 200);
            }

            DB::beginTransaction();
            try {
                // Validate payment details when marking as 'Đã thanh toán'
                if ($trangThai === 'Đã thanh toán') {
                    $tongTien = (float) $donHang->tong_tien;
                    $soTienNhan = (float) ($request->amount_received ?? 0);
                    $paymentMethod = $request->payment_method;

                    // Validate payment method is provided
                    if (!$paymentMethod) {
                        DB::rollback();
                        return response()->json([
                            'status'  => 'error',
                            'message' => '❌ Vui lòng chọn phương thức thanh toán trước khi xác nhận!',
                            'data'    => null,
                        ], 422);
                    }

                    // For cash payments, validate amount received is sufficient
                    if ($paymentMethod === 'Tiền mặt' && $soTienNhan < $tongTien) {
                        DB::rollback();
                        return response()->json([
                            'status'  => 'error',
                            'message' => '❌ Khách chưa đưa đủ tiền! Thiếu ' . number_format($tongTien - $soTienNhan) . 'đ',
                            'data'    => [
                                'tong_tien_can' => $tongTien,
                                'so_tien_nhan' => $soTienNhan,
                                'thieu_tien' => $tongTien - $soTienNhan,
                            ],
                        ], 400);
                    }

                    // Calculate full change (not modulo 1000 like before)
                    $tienThua = $soTienNhan - $tongTien;

                    Log::info('=== THANH TOÁN HỢP LỆ ===', [
                        'id_don_hang'        => $donHang->id_don_hang,
                        'tong_tien'          => $tongTien,
                        'so_tien_nhan'       => $soTienNhan,
                        'tien_thua_day_du'   => $tienThua,
                        'payment_method'     => $paymentMethod,
                    ]);

                    $donHang->so_tien_nhan = $soTienNhan;
                    $donHang->tien_thua = $tienThua;

                    // Create payment audit record in thanh_toan table
                    ThanhToan::create([
                        'id_don_hang' => $donHang->id_don_hang,
                        'so_tien' => $tongTien,
                        'phuong_thuc_thanh_toan' => $paymentMethod,
                        'url_ma_qr' => 'pending',
                        'ngay_tao' => now()->toDateString(),
                    ]);
                }

                // Lưu trạng thái thanh toán (enum) và tự động đặt đơn "Đã phục vụ"
                $donHang->trang_thai_thanh_toan = $trangThai === 'Đã thanh toán' ? 'paid' : ($trangThai === 'Chưa thanh toán' ? 'unpaid' : 'refunded');
                if ($trangThai === 'Đã thanh toán') {
                    $donHang->trang_thai_don_hang = 'completed';

                    // Sau khi thanh toán: tự động cập nhật tất cả món sang trạng thái "served" (Đã phục vụ)
                    ChiTietDonHang::where('id_don_hang', $donHang->id_don_hang)
                        ->update(['trang_thai_che_bien' => 'served']);
                }
                $donHang->save();

                if ($trangThai === 'Đã thanh toán') {
                    // Delete other unpaid orders on same table
                    DonHang::where('id_ban_an', $donHang->id_ban_an)
                        ->where('id_don_hang', '!=', $donHang->id_don_hang)
                        ->where('trang_thai_thanh_toan', '!=', 'Đã thanh toán')
                        ->delete();

                    // Check if any unpaid orders remain on this table
                    $unpaidOrders = DonHang::where('id_ban_an', $donHang->id_ban_an)
                        ->where('trang_thai_thanh_toan', '!=', 'Đã thanh toán')
                        ->count();

                    // Mark table as empty if all orders paid
                    if ($unpaidOrders === 0 && $donHang->id_ban_an) {
                        $banAn = BanAn::find($donHang->id_ban_an);
                        if ($banAn) {
                            $banAn->trang_thai = 'trống';
                            $banAn->save();
                        }
                    }
                }

                DB::commit();

                return response()->json([
                    'status'  => 'success',
                    'message' => 'Cập nhật trạng thái thanh toán thành công',
                    'data'    => [
                        'id_don_hang'           => $donHang->id_don_hang,
                        'trang_thai_thanh_toan' => $donHang->trang_thai_thanh_toan,
                        'tien_thua'             => $donHang->tien_thua,
                        'so_tien_nhan'          => $donHang->so_tien_nhan ?? null,
                    ],
                ], 200);
            } catch (\Exception $e) {
                DB::rollback();
                throw $e;
            }
        } catch (\Exception $e) {
            Log::error('Lỗi cập nhật trạng thái thanh toán: ' . $e->getMessage());
            return response()->json([
                'status'  => 'error',
                'message' => 'Có lỗi xảy ra khi cập nhật trạng thái thanh toán',
                'data'    => null,
            ], 500);
        }
    }

    /**
     * Lấy đơn hàng chưa thanh toán theo bàn
     */
    public function laydonhangchuathanhtoantheoban($id_ban_an)
    {
        try {
            $order = DonHang::with([
                'chiTietDonHangs' => function ($q) {
                    $q->select('id_chi_tiet_don','id_don_hang', 'id_mon_an', 'so_luong', 'gia', 'ghi_chu')
                      ->with(['monAn' => function ($q2) {
                          $q2->select('id_mon_an','ten_mon_an','gia','url_hinh');
                      }]);
                },
                'banAn',
            ])
            ->where('id_ban_an', $id_ban_an)
            ->where(function ($q) {
                $q->where('trang_thai_thanh_toan', 'unpaid')
                  ->orWhere('trang_thai_thanh_toan', 'Chưa thanh toán')
                  ->orWhere('trang_thai_thanh_toan', '')
                  ->orWhereNull('trang_thai_thanh_toan');
            })
            ->latest('created_at')
            ->first();

            if (!$order) {
                return response()->json([
                    'status'  => 'success',
                    'message' => 'Không có đơn chưa thanh toán',
                    'data'    => [
                        'items'       => [],
                        'order_count' => 0,
                        'order_total' => 0,
                    ],
                ], 200);
            }

            $items = $order->chiTietDonHangs->map(function ($ct) {
                $so_luong   = (int) ($ct->so_luong ?? 0);
                $don_gia    = (float) (optional($ct->monAn)->gia ?? $ct->gia ?? 0);
                $thanh_tien = $so_luong * $don_gia;

                return [
                    'id_mon_an'   => $ct->id_mon_an,
                    'ten_mon_an'  => optional($ct->monAn)->ten_mon_an,
                    'url_hinh'    => optional($ct->monAn)->url_hinh,
                    'so_luong'    => $so_luong,
                    'don_gia'     => $don_gia,
                    'thanh_tien'  => $thanh_tien,
                ];
            });

            $order_count = (int) $items->sum('so_luong');
            $order_total = (float) $items->sum('thanh_tien');

            return response()->json([
                'status'  => 'success',
                'message' => 'OK',
                'data'    => [
                    'id_don_hang'  => $order->id_don_hang,
                    'id_ban_an'    => $order->id_ban_an,
                    'items'        => $items,
                    'order_count'  => $order_count,
                    'order_total'  => $order_total,
                ],
            ], 200);
        } catch (\Throwable $e) {
            Log::error('[laydonhangchuathanhtoantheoban] '.$e->getMessage());
            return response()->json([
                'status'  => 'error',
                'message' => 'Có lỗi xảy ra khi lấy đơn hàng',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

   
    public function timkiemdonhang(Request $request): JsonResponse
    {
        try {
            $id_ban_an = $request->input('id_ban_an');
            if (!empty($id_ban_an)) {
                return $this->laydonhangchuathanhtoantheoban($id_ban_an);
            }

            $query = $request->input('query', '');
            $trang_thai_thanh_toan = $request->input('trang_thai_thanh_toan');
            $perPage = (int) $request->input('perPage', 10);

            $donHangQuery = DonHang::query();

            if ($query !== '') {
                $donHangQuery->where(function ($q) use ($query) {
                    $q->where('id_don_hang', 'like', "%{$query}%");
                });
            }

            if (!empty($trang_thai_thanh_toan)) {
                $donHangQuery->where('trang_thai_thanh_toan', $trang_thai_thanh_toan);
            }

            $results = $donHangQuery
                ->with(['chiTietDonHangs.monAn'])
                ->orderByDesc('created_at')
                ->paginate($perPage);

            return response()->json([
                'status'  => 'success',
                'message' => 'Tìm kiếm đơn hàng thành công',
                'data'    => $results,
            ], 200);
        } catch (\Exception $e) {
            Log::error('Lỗi khi xử lý search đơn hàng: ' . $e->getMessage());
            return response()->json([
                'status'  => 'error',
                'message' => 'Có lỗi xảy ra khi tìm kiếm/lấy đơn hàng',
                'data'    => null,
            ], 500);
        }
    }

   
    public function tongdoanhthutheocuahang(Request $request, $id_cua_hang): JsonResponse
    {
        $totalRevenue = DonHang::where('id_cua_hang', $id_cua_hang)
            ->whereIn('trang_thai_thanh_toan', ['Đã thanh toán', 'paid', 'da_thanh_toan'])
            ->sum('tong_tien');

        return response()->json([
            'message' => 'Successfully',
            'id_cua_hang' => $id_cua_hang,
            'total_revenue' => $totalRevenue,
        ]);
    }

    public function tongsodonhangtheocuahang(Request $request, $id_cua_hang): JsonResponse
    {
        $totalOrders = DonHang::where('id_cua_hang', $id_cua_hang)->count();

        return response()->json([
            'message' => 'Successfully',
            'id_cua_hang' => $id_cua_hang,
            'total_orders' => $totalOrders,
        ]);
    }

   
    public function danhsachdonhang($id_cua_hang): JsonResponse
    {
        try {
            $orders = DonHang::where('id_cua_hang', $id_cua_hang)
                ->where('active', true)
                ->orderByDesc('created_at')
                ->get()
                ->map(function ($o) {
                    $rawPay = (string) ($o->trang_thai_thanh_toan ?? '');
                    $normalizedPaid = in_array($rawPay, ['Đã thanh toán', 'paid', 'da_thanh_toan'], true);
                    return [
                        'id_don_hang' => $o->id_don_hang,
                        'id_ban_an' => $o->id_ban_an,
                        'id_cua_hang' => $o->id_cua_hang,
                        'tong_tien' => (float) $o->tong_tien,
                        'phi_dich_vu' => (float) ($o->phi_dich_vu ?? 0),
                        'vat' => (float) ($o->vat ?? 0),
                        'trang_thai_thanh_toan' => $normalizedPaid ? 'Đã thanh toán' : 'Chưa thanh toán',
                        'trang_thai_don_hang' => $o->trang_thai_don_hang ?? 'Chờ chế biến',
                        'ngay_tao' => $o->created_at,
                    ];
                });

            return response()->json([
                'message' => 'Successfully',
                'donhang' => $orders,
            ], 200);
        } catch (\Exception $e) {
            Log::error('danhSachDonHang error: ' . $e->getMessage());
            return response()->json([
                'message' => 'Error',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

    public function doanhthutheothang(Request $request): JsonResponse
    {
        $id_cua_hang = $request->query('id_cua_hang');
        $year = $request->query('year', now()->year);
        $type = $request->query('type', 'all');

        if (!$id_cua_hang) {
            return response()->json([
                'status'  => false,
                'message' => 'Thiếu tham số id_cua_hang.'
            ], 400);
        }

        $query = DB::table('don_hang')
            ->join('chi_tiet_don_hang', 'don_hang.id_don_hang', '=', 'chi_tiet_don_hang.id_don_hang')
            ->join('mon_an', 'chi_tiet_don_hang.id_mon_an', '=', 'mon_an.id_mon_an')
            ->where('don_hang.id_cua_hang', $id_cua_hang)
            ->whereYear('don_hang.created_at', $year)
            ->whereIn('don_hang.trang_thai_thanh_toan', ['Đã thanh toán', 'paid', 'da_thanh_toan']);

        if ($type !== 'all') {
            $query->where('mon_an.id_danh_muc', $type);
        }

        $doanhThuTheoThang = $query
            ->selectRaw('MONTH(don_hang.created_at) as thang, SUM(chi_tiet_don_hang.so_luong * chi_tiet_don_hang.gia) as tong_doanh_thu')
            ->groupBy(DB::raw('MONTH(don_hang.created_at)'))
            ->orderBy('thang')
            ->get();

        $doanhThuDayDu = collect(range(1, 12))->map(function ($thang) use ($doanhThuTheoThang) {
            $thangData = $doanhThuTheoThang->firstWhere('thang', $thang);
            return [
                'thang' => $thang,
                'tong_doanh_thu' => $thangData->tong_doanh_thu ?? 0,
            ];
        });

        return response()->json([
            'message'      => 'Successfully',
            'id_cua_hang'  => $id_cua_hang,
            'year'         => $year,
            'type'         => $type,
            'data'         => $doanhThuDayDu,
        ]);
    }

    /**
     * Chuyển bàn cho một đơn hàng chưa thanh toán
     */
    public function chuyenBan(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'id_don_hang' => 'required|integer|exists:don_hang,id_don_hang',
            'id_ban_cu'   => 'required|integer|exists:ban_an,id_ban_an',
            'id_ban_moi'  => 'required|integer|exists:ban_an,id_ban_an',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Dữ liệu không hợp lệ',
                'errors'  => $validator->errors(),
            ], 422);
        }

        try {
            DB::beginTransaction();

            $order = DonHang::find($request->id_don_hang);
            if (!$order) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Không tìm thấy đơn hàng',
                ], 404);
            }

            // Chỉ cho phép chuyển khi chưa thanh toán
            $isUnpaid = !in_array($order->trang_thai_thanh_toan, ['Đã thanh toán', 'paid', 'da_thanh_toan'], true);
            if (!$isUnpaid) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Đơn hàng đã thanh toán, không thể chuyển bàn',
                ], 400);
            }

            $oldTable = BanAn::find($request->id_ban_cu);
            $newTable = BanAn::find($request->id_ban_moi);

            if (!$oldTable || !$newTable) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Bàn không tồn tại',
                ], 404);
            }

            // Cập nhật đơn hàng sang bàn mới
            $order->id_ban_an = $newTable->id_ban_an;
            $order->save();

            // Cập nhật trạng thái bàn: bàn mới -> đang phục vụ, bàn cũ -> nếu không còn đơn chưa thanh toán thì trống
            $newTable->trang_thai = 'dang_phuc_vu';
            $newTable->save();

            $stillHasUnpaid = DonHang::where('id_ban_an', $oldTable->id_ban_an)
                ->whereNotIn('trang_thai_thanh_toan', ['Đã thanh toán'])
                ->exists();
            if (!$stillHasUnpaid) {
                $oldTable->trang_thai = 'con_trong';
                $oldTable->save();
            }

            DB::commit();
            return response()->json([
                'status'  => 'success',
                'message' => 'Chuyển bàn thành công',
                'data'    => [
                    'id_don_hang' => $order->id_don_hang,
                    'id_ban_moi'  => $order->id_ban_an,
                ],
            ], 200);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Lỗi chuyển bàn: ' . $e->getMessage());
            return response()->json([
                'status'  => 'error',
                'message' => 'Lỗi khi chuyển bàn',
            ], 500);
        }
    }
    /**
     * Dành cho NV: lấy danh sách đơn chưa thanh toán (có phân trang)
     */
    public function laydanhsachdonhangchuathanhtoan(Request $request): JsonResponse
{
    try {
        $page        = (int) $request->get('page', 1);
        $limit       = (int) $request->get('limit', 10);
        $search      = trim((string) $request->get('search', ''));
        $tableFilter = trim((string) $request->get('table_filter', ''));
        
        $user = $this->getCurrentUser($request);
        // Lọc theo cửa hàng: ưu tiên id_cua_hang của user; nếu có id_doanh_nghiep thì lấy tất cả cửa hàng thuộc DN
        $idCuaHangList = null;
        if ($user && $user->id_cua_hang) {
            $idCuaHangList = [(int) $user->id_cua_hang];
        } elseif ($user && !empty($user->id_doanh_nghiep)) {
            $idCuaHangList = \App\Models\CuaHang::where('id_doanh_nghiep', $user->id_doanh_nghiep)->pluck('id_cua_hang')->toArray();
        }
        if (empty($idCuaHangList)) {
            $idCuaHangList = [1];
        }

        // Đơn chưa thanh toán: DB có thể lưu 'unpaid', 'Chưa thanh toán', 'chua_thanh_toan'
        $unpaidStatuses = ['Chưa thanh toán', 'unpaid', 'chua_thanh_toan', '', null];

        $query = DonHang::with([
            'chiTietDonHangs' => function ($q) {
                $q->with('monAn');
            },
            'banAn',
        ])
        ->whereIn('id_cua_hang', $idCuaHangList)
        ->where(function ($q) use ($unpaidStatuses) {
            $q->whereIn('trang_thai_thanh_toan', $unpaidStatuses)
              ->orWhereNull('trang_thai_thanh_toan');
        });

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('id_don_hang', 'like', "%{$search}%")
                  // Đúng: banAn (không phải ban_an)
                  ->orWhereHas('banAn', function ($subQ) use ($search) {
                      $subQ->where('ten_ban', 'like', "%{$search}%");
                  })
                  ->orWhereHas('chiTietDonHangs.monAn', function ($subQ) use ($search) {
                      $subQ->where('ten_mon_an', 'like', "%{$search}%");
                  });
            });
        }

        if ($tableFilter !== '') {
            // Đúng: banAn
            $query->whereHas('banAn', function ($q) use ($tableFilter) {
                $q->where('ten_ban', 'like', "%{$tableFilter}%");
            });
        }

        $don_hang_list = $query->orderBy('created_at', 'desc')
            ->paginate($limit, ['*'], 'page', $page);

        return response()->json([
            'error'   => false,
            'message' => 'Lấy danh sách đơn hàng thành công',
            'data'    => [
                'current_page' => $don_hang_list->currentPage(),
                'data'         => $don_hang_list->items(),
                'total'        => $don_hang_list->total(),
                'last_page'    => $don_hang_list->lastPage(),
                'per_page'     => $don_hang_list->perPage(),
                'from'         => $don_hang_list->firstItem(),
                'to'           => $don_hang_list->lastItem(),
            ],
        ], 200);
    } catch (\Exception $e) {
        return response()->json([
            'error'   => true,
            'message' => 'Lỗi khi lấy danh sách đơn hàng',
            'details' => $e->getMessage(),
        ], 500);
    }
}

    /**
     * Bộ lọc đơn hàng tổng quát (không phân trang)
     */
    public function locdonhang(Request $request): JsonResponse
    {
        $query = DonHang::query();

        if ($request->has('keyword')) {
            $keyword = $request->input('keyword');
            $query->where('id_don_hang', 'like', "%$keyword%")
                ->orWhere('trang_thai_don_hang', 'like', "%$keyword%")
                ->orWhere('trang_thai_thanh_toan', 'like', "%$keyword%");
        }

        if ($request->has('trang_thai_thanh_toan')) {
            $query->where('trang_thai_thanh_toan', $request->input('trang_thai_thanh_toan'));
        }

        $result = $query->get();
        return response()->json([
            'status' => 'success',
            'message' => 'Danh sách đơn hàng',
            'data' => $result,
        ]);
    }


    public function capnhatdonhang(Request $request, $id_don_hang): JsonResponse

    {
        try {
            $validator = Validator::make($request->all(), [
                'trang_thai_don_hang' => 'sometimes|string',
                'trang_thai_thanh_toan' => 'sometimes|in:unpaid,paid,refunded,Chưa thanh toán,Đã thanh toán,Hoàn tiền',
                'phi_dich_vu' => 'sometimes|numeric|min:0',
                'vat' => 'sometimes|numeric|min:0',
                'tong_tien' => 'sometimes|numeric|min:0',
                'items' => 'sometimes|array',
                'items.*.id_chi_tiet_don' => 'required_with:items|exists:chi_tiet_don_hang,id_chi_tiet_don',
                'items.*.so_luong' => 'sometimes|integer|min:1',
                'items.*.ghi_chu' => 'sometimes|nullable|string|max:255',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Dữ liệu không hợp lệ',
                    'errors' => $validator->errors()
                ], 422);
            }

            DB::beginTransaction();

            $donHang = DonHang::with('chiTietDonHangs')->find($id_don_hang);
            if (!$donHang) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Không tìm thấy đơn hàng',
                    'data' => null
                ], 404);
            }


            if ($request->has('trang_thai_don_hang')) {
                $donHang->trang_thai_don_hang = $request->trang_thai_don_hang;
            }
            if ($request->has('trang_thai_thanh_toan')) {
                $trangThai = $request->trang_thai_thanh_toan;
                if ($trangThai === 'paid') $trangThai = 'Đã thanh toán';
                elseif ($trangThai === 'unpaid') $trangThai = 'Chưa thanh toán';
                elseif ($trangThai === 'refunded') $trangThai = 'Hoàn tiền';
                $donHang->trang_thai_thanh_toan = $trangThai;
            }
            if ($request->has('phi_dich_vu')) $donHang->phi_dich_vu = $request->phi_dich_vu;
            if ($request->has('vat')) $donHang->vat = $request->vat;

            $changedItems = [];
            $itemErrors = [];

            if ($request->has('items')) {
                foreach ($request->items as $idx => $itemData) {
                    $chiTiet = ChiTietDonHang::where('id_chi_tiet_don', $itemData['id_chi_tiet_don'])
                        ->where('id_don_hang', $id_don_hang)
                        ->first();
                    if (!$chiTiet) {
                        $itemErrors[] = [
                            'id_chi_tiet_don' => $itemData['id_chi_tiet_don'],
                            'message' => 'Chi tiết không thuộc đơn hàng'
                        ];
                        continue;
                    }
                    $dirty = false;
                    if (array_key_exists('so_luong', $itemData) && $itemData['so_luong'] != $chiTiet->so_luong) {
                        $chiTiet->so_luong = $itemData['so_luong'];
                        $dirty = true;
                    }
                    if (array_key_exists('ghi_chu', $itemData) && $itemData['ghi_chu'] !== $chiTiet->ghi_chu) {
                        $chiTiet->ghi_chu = $itemData['ghi_chu'];
                        $dirty = true;
                    }
                    if ($dirty) {
                        $chiTiet->save();
                        $changedItems[] = $chiTiet->id_chi_tiet_don;
                    }
                }
            }

            if ($request->has('tong_tien')) {
                $donHang->tong_tien = $request->tong_tien;
            } else {
                $tong = ChiTietDonHang::where('id_don_hang', $id_don_hang)
                    ->sum(DB::raw('so_luong * gia'));
                $donHang->tong_tien = $tong + (float)($donHang->phi_dich_vu ?? 0) + (float)($donHang->vat ?? 0);
            }

            $donHang->save();


            if ($donHang->trang_thai_thanh_toan === 'Đã thanh toán' && $donHang->id_ban_an) {
                if ($banAn = \App\Models\BanAn::find($donHang->id_ban_an)) {
                    $banAn->trang_thai = 'trống';
                    $banAn->save();
                }
            }

            DB::commit();

            return response()->json([
                'status' => 'success',
                'message' => 'Cập nhật đơn hàng thành công',
                'data' => [
                    'id_don_hang' => $donHang->id_don_hang,
                    'tong_tien' => $donHang->tong_tien,
                    'changed_items' => $changedItems,
                    'item_errors' => $itemErrors,
                ]
            ], 200);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Lỗi khi cập nhật đơn hàng: ' . $e->getMessage());
            return response()->json([
                'status' => 'error',
                'message' => 'Có lỗi xảy ra khi cập nhật đơn hàng',
                'data' => null
            ], 500);
        }
    }


    /**
     * Dành cho NV: cập nhật trạng thái nhiều chi tiết món
     */
    public function capnhattrangthainhieuchitietmon(Request $request): JsonResponse
    {
        try {
            DB::beginTransaction();
            if (!$request->has('id_don_hang') || !$request->has('items') || !is_array($request->items)) {
                return response()->json(['error' => true, 'message' => 'Thiếu dữ liệu'], 422);
            }

            $mapToVN = function ($raw) {
                if (!$raw) return 'Chờ chế biến';
                $v = strtolower(trim($raw));
                return match (true) {
                    in_array($v, ['pending', '1']) => 'Chờ chế biến',
                    in_array($v, ['prepared', 'processing', '3']) => 'Đang chế biến',
                    in_array($v, ['served', 'completed', '4']) => 'Đã phục vụ',
                    in_array($v, ['cancelled', 'canceled', '5', 'huy', 'hủy', 'huỷ']) => 'Đã huỷ món',
                    default => $raw,
                };
            };
            foreach ($request->items as $item) {
                $chi_tiet = ChiTietDonHang::where('id_chi_tiet_don', $item['id_chi_tiet'])
                    ->where('id_don_hang', $request->id_don_hang)
                    ->first();

                if (!$chi_tiet) {
                    DB::rollBack();
                    return response()->json(['error' => true, 'message' => 'Chi tiết không tồn tại'], 400);
                }

                $chi_tiet->trang_thai_che_bien = $mapToVN($item['trang_thai_che_bien']);

                if ($chi_tiet->trang_thai_che_bien == 'Đã phục vụ') {
                    $chi_tiet->thoi_gian_phuc_vu = now();
                }

                $chi_tiet->save();
            }

            $all_items = ChiTietDonHang::where('id_don_hang', $request->id_don_hang)->get();
            $completed = $all_items->where('trang_thai_che_bien', 'Đã phục vụ')->count();

            $don_hang = DonHang::find($request->id_don_hang);
            if ($completed == $all_items->count()) {
                $don_hang->trang_thai_don_hang = 'Đã phục vụ';
            } elseif ($completed === 0) {
                $don_hang->trang_thai_don_hang = 'Chờ chế biến';
            } else {
                $don_hang->trang_thai_don_hang = 'Đang chế biến';
            }
            $don_hang->save();

            DB::commit();

            return response()->json([
                'error' => false,
                'message' => 'Cập nhật thành công',
                'data' => [
                    'id_don_hang' => $request->id_don_hang,
                    'trang_thai_don_hang' => $don_hang->trang_thai_don_hang,
                    'so_mon_cap_nhat' => count($request->items),
                ],
            ], 200);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'error' => true,
                'message' => 'Lỗi cập nhật: ' . $e->getMessage(),
            ], 500);
        }
    }
    public function capnhattrangthaidonhang(Request $request, $id_don_hang)
    {
        try {

            $donHang = DonHang::find($id_don_hang);
            if (!$donHang) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Không tìm thấy đơn hàng',
                ], 404);
            }


            $statusCode = $request->input('status_code');
            if (!is_numeric($statusCode) || $statusCode < 0 || $statusCode > 5) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Mã trạng thái không hợp lệ. Phải là số từ 0-5.',
                ], 400);
            }


            DB::statement(
                "UPDATE don_hang SET trang_thai_don_hang = ? WHERE id_don_hang = ?",
                [$statusCode, $id_don_hang]
            );


            $statusText = '';
            switch ($statusCode) {
                case 1:
                    $statusText = 'Chờ chế biến';
                    break;
                case 3:
                    $statusText = 'Đang chế biến';
                    break;
                case 4:
                    $statusText = 'Đã phục vụ';
                    break;
                case 5:
                    $statusText = 'Đã huỷ món';
                    break;
            }


            $itemsUpdated = 0;
            if ((int)$statusCode === 5) {
                $itemsUpdated = DB::table('chi_tiet_don_hang')
                    ->where('id_don_hang', $id_don_hang)
                    ->where(function ($q) {
                        $q->whereNull('trang_thai_che_bien')
                            ->orWhereNotIn('trang_thai_che_bien', ['Đã phục vụ', 'Đã huỷ món']);
                    })
                    ->update(['trang_thai_che_bien' => 'Đã huỷ món']);
            }

            return response()->json([
                'status' => 'success',
                'message' => 'Cập nhật trạng thái đơn hàng thành công',
                'data' => [
                    'id_don_hang' => $id_don_hang,
                    'trang_thai_don_hang' => $statusCode,
                    'status_text' => $statusText,
                    'items_canceled' => $itemsUpdated
                ]
            ]);
        } catch (\Exception $e) {
            Log::error('Order status update error: ' . $e->getMessage());
            Log::error($e->getTraceAsString());

            return response()->json([
                'status' => 'error',
                'message' => 'Có lỗi xảy ra khi cập nhật trạng thái: ' . $e->getMessage(),
            ], 500);
        }
    }


    public function laydonhangchuathanhtoantheobanvacuahang(Request $request): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'id_cua_hang' => 'required|integer|exists:cua_hang,id_cua_hang',
                'id_ban_an'   => 'nullable|integer|exists:ban_an,id_ban_an',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'status'  => 'error',
                    'message' => 'Dữ liệu không hợp lệ',
                    'errors'  => $validator->errors(),
                ], 422);
            }

            $idCuaHang = (int) $request->id_cua_hang;
            $idBanAn   = $request->filled('id_ban_an') ? (int) $request->id_ban_an : null;

            $UNPAID_SET = ['Chưa thanh toán', 'unpaid', '', null];

            $donHang = DonHang::with(['chiTietDonHangs.monAn', 'cuaHang', 'banAn'])
                ->where('id_cua_hang', $idCuaHang)
                ->when(!is_null($idBanAn), function ($q) use ($idBanAn) {
                    $q->where('id_ban_an', $idBanAn);
                }, function ($q) {
                    $q->whereNull('id_ban_an');
                })
                ->whereIn('trang_thai_thanh_toan', $UNPAID_SET)
                ->orderByDesc('created_at')
                ->first();

            if (!$donHang) {
                return response()->json([
                    'status'  => 'success',
                    'message' => 'Không có đơn chưa thanh toán cho bàn/cửa hàng này',
                    'data'    => null,
                ], 200);
            }

            return response()->json([
                'status'  => 'success',
                'message' => 'Lấy đơn chưa thanh toán thành công',
                'data'    => $donHang,
            ], 200);
        } catch (\Exception $e) {

            Log::error('Lỗi layDonHangChuaThanhToanTheoBanVaCuaHang: ' . $e->getMessage());
            return response()->json([
                'status'  => 'error',
                'message' => 'Có lỗi xảy ra khi lấy đơn chưa thanh toán',
                'data'    => null,
            ], 500);
        }
    }
    // ... Code cũ ở trên ...

    /**
     * 👇👇👇 HÀM MỚI 1: Xóa một món ăn khỏi đơn hàng 👇👇👇
     */
    public function xoaChiTietDonHang($id): JsonResponse
    {
        try {
            DB::beginTransaction();
            
            // 1. Tìm chi tiết món ăn
            $chiTiet = ChiTietDonHang::find($id);

            if (!$chiTiet) {
                return response()->json([
                    'status' => 'error', 
                    'message' => 'Không tìm thấy món ăn này'
                ], 404);
            }

            $id_don_hang = $chiTiet->id_don_hang;

            // 2. Xóa món
            $chiTiet->delete();

            // 3. Tính lại tổng tiền cho đơn hàng (QUAN TRỌNG)
            $this->tinhLaiTongTien($id_don_hang);

            DB::commit();

            return response()->json([
                'status' => 'success',
                'message' => 'Đã xóa món ăn thành công'
            ], 200);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Lỗi xóa món: ' . $e->getMessage());
            return response()->json(['status' => 'error', 'message' => 'Lỗi server'], 500);
        }
    }

    /**
     * 👇👇👇 HÀM MỚI 2: Cập nhật số lượng món ăn 👇👇👇
     */
    public function capNhatSoLuongMon(Request $request, $id): JsonResponse
    {
        try {
            $so_luong = $request->input('so_luong');
            
            if (!$so_luong || $so_luong < 1) {
                return response()->json(['status' => 'error', 'message' => 'Số lượng không hợp lệ'], 400);
            }

            DB::beginTransaction();

            // 1. Tìm món ăn
            $chiTiet = ChiTietDonHang::find($id);
            if (!$chiTiet) {
                return response()->json(['status' => 'error', 'message' => 'Không tìm thấy món ăn'], 404);
            }

            // 2. Cập nhật số lượng
            $chiTiet->so_luong = $so_luong;
            $chiTiet->save();

            // 3. Tính lại tổng tiền
            $this->tinhLaiTongTien($chiTiet->id_don_hang);

            DB::commit();

            return response()->json([
                'status' => 'success',
                'message' => 'Cập nhật số lượng thành công'
            ], 200);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Lỗi cập nhật số lượng: ' . $e->getMessage());
            return response()->json(['status' => 'error', 'message' => 'Lỗi server'], 500);
        }
    }

    /**
     * Hàm phụ: Giúp tính lại tổng tiền đơn hàng sau khi xóa/sửa
     */
    private function tinhLaiTongTien($id_don_hang)
    {
        $donHang = DonHang::find($id_don_hang);
        if ($donHang) {
            // Tính tổng tiền các món còn lại
            $tong = ChiTietDonHang::where('id_don_hang', $id_don_hang)
                ->sum(DB::raw('so_luong * gia'));
            
            // Cộng thêm VAT, Phí dịch vụ (nếu có)
            $donHang->tong_tien = $tong + (float)($donHang->phi_dich_vu ?? 0) + (float)($donHang->vat ?? 0);
            $donHang->save();
        }
    }

    
    // Trong DonHangController.php

   // Tìm đến cuối file DonHangController.php và thay thế hàm huyDonHang bằng hàm này:

    public function huyDonHang(Request $request, $id)
    {
        try {
            // Lý do huỷ: cho phép rỗng, FE đã truyền mặc định "Huỷ bởi admin"
            $ly_do = $request->input('li_do_huy', 'Huỷ bởi admin');

            DB::beginTransaction();

            // Lấy đơn hàng
            $donHang = DonHang::find($id);
            if (!$donHang) {
                DB::rollBack();
                return response()->json([
                    'status'  => 'error',
                    'message' => 'Không tìm thấy đơn hàng',
                ], 404);
            }

            // Xoá chi tiết đơn hàng trước
            ChiTietDonHang::where('id_don_hang', $id)->delete();

            // Xoá bản ghi thanh toán nếu có
            ThanhToan::where('id_don_hang', $id)->delete();

            // Cuối cùng xoá đơn hàng
            $donHang->delete();

            DB::commit();

            return response()->json([
                'status'  => 'success',
                'message' => 'Đã xoá đơn hàng khỏi hệ thống',
                'data'    => [
                    'id_don_hang' => (int) $id,
                    'li_do_huy'   => $ly_do,
                ],
            ], 200);
        } catch (\Exception $e) {
            DB::rollBack();
            \Log::error('Lỗi hủy/xoá đơn: ' . $e->getMessage());
            return response()->json([
                'status'  => 'error',
                'message' => 'Lỗi hệ thống: ' . $e->getMessage(),
            ], 500);
        }
    }

    // ====================== CALL-TO-PAY (GỌI THANH TOÁN) ======================

    /**
     * Gọi khách hàng / Đánh dấu đơn cần thanh toán
     * Staff initiates call-to-pay for unpaid order
     */
    public function goiThanhToan(Request $request, $id_don_hang)
    {
        try {
            $donHang = DonHang::find($id_don_hang);
            if (!$donHang) {
                return response()->json(['status' => 'error', 'message' => 'Không tìm thấy đơn hàng'], 404);
            }

            // Check if user owns this store
            $user = Auth::user();
            if ($donHang->id_cua_hang !== $user->id_cua_hang) {
                return response()->json(['status' => 'error', 'message' => 'Bạn không có quyền gọi đơn này'], 403);
            }

            // Can only call for unpaid orders
            if ($donHang->trang_thai_thanh_toan === 'Đã thanh toán' || $donHang->trang_thai_thanh_toan === 'paid') {
                return response()->json([
                    'status' => 'error', 
                    'message' => 'Đơn hàng này đã được thanh toán rồi'
                ], 400);
            }

            // Can only call for completed orders
            if ($donHang->trang_thai_don_hang !== 'completed') {
                return response()->json([
                    'status' => 'error', 
                    'message' => 'Chỉ có thể gọi thanh toán cho các đơn đã hoàn thành'
                ], 400);
            }

            // Update call-to-pay info
            $donHang->update([
                'goi_thanh_toan' => true,
                'goi_thanh_toan_luc' => now(),
                'goi_thanh_toan_boi' => $user->id
            ]);

            return response()->json([
                'status' => 'success',
                'message' => 'Đã đánh dấu gọi thanh toán thành công',
                'data' => [
                    'id_don_hang' => $id_don_hang,
                    'goi_thanh_toan' => $donHang->goi_thanh_toan,
                    'goi_thanh_toan_luc' => $donHang->goi_thanh_toan_luc,
                    'sdt_khach_hang' => $donHang->sdt_khach_hang,
                    'tong_tien' => $donHang->tong_tien
                ]
            ], 200);

        } catch (\Exception $e) {
            \Log::error('Lỗi gọi thanh toán: ' . $e->getMessage());
            return response()->json([
                'status' => 'error', 
                'message' => 'Lỗi hệ thống: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Khách hàng gọi thanh toán tại bàn (không cần đăng nhập).
     * Chỉ cần id_don_hang; có thể gửi thêm id_ban_an để xác minh đúng bàn.
     */
    public function khachGoiThanhToan(Request $request, $id_don_hang)
    {
        try {
            $donHang = DonHang::find($id_don_hang);
            if (!$donHang) {
                return response()->json(['status' => 'error', 'message' => 'Không tìm thấy đơn hàng'], 404);
            }

            $id_ban_an = $request->input('id_ban_an');
            if ($id_ban_an !== null && (int) $id_ban_an !== (int) $donHang->id_ban_an) {
                return response()->json(['status' => 'error', 'message' => 'Đơn hàng không thuộc bàn này'], 403);
            }

            if (in_array($donHang->trang_thai_thanh_toan, ['Đã thanh toán', 'paid'], true)) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Đơn hàng này đã được thanh toán rồi',
                ], 400);
            }

            $donHang->update([
                'goi_thanh_toan' => true,
                'goi_thanh_toan_luc' => now(),
                'goi_thanh_toan_boi' => null,
            ]);

            return response()->json([
                'status' => 'success',
                'message' => 'Đã gửi yêu cầu thanh toán. Nhân viên sẽ tới bàn bạn trong giây lát.',
                'data' => [
                    'id_don_hang' => (int) $id_don_hang,
                    'goi_thanh_toan' => true,
                    'goi_thanh_toan_luc' => $donHang->fresh()->goi_thanh_toan_luc?->toIso8601String(),
                ],
            ], 200);
        } catch (\Exception $e) {
            Log::error('Lỗi khách gọi thanh toán: ' . $e->getMessage());
            return response()->json([
                'status' => 'error',
                'message' => 'Lỗi hệ thống: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Lấy danh sách đơn hàng đang chờ gọi thanh toán (chưa gọi)
     * Get orders ready for call-to-pay (completed but unpaid)
     */
    public function layDanhSachChoDangGoi(Request $request)
    {
        try {
            $user = Auth::user();
            $id_cua_hang = $user->id_cua_hang ?? 1;

            $orders = DonHang::where('id_cua_hang', $id_cua_hang)
                ->whereIn('trang_thai_thanh_toan', ['Chưa thanh toán', 'unpaid', 'chua_thanh_toan'])
                ->where('trang_thai_don_hang', 'completed')
                ->where('goi_thanh_toan', false)
                ->orderBy('created_at', 'asc')
                ->get()
                ->map(function ($order) {
                    return [
                        'id_don_hang' => $order->id_don_hang,
                        'id_ban_an' => $order->id_ban_an,
                        'tong_tien' => $order->tong_tien,
                        'sdt_khach_hang' => $order->sdt_khach_hang,
                        'created_at' => $order->created_at->format('H:i:s d-m-Y'),
                        'trang_thai_don_hang' => $order->trang_thai_don_hang,
                        'trang_thai_thanh_toan' => $order->trang_thai_thanh_toan
                    ];
                });

            return response()->json([
                'status' => 'success',
                'data' => $orders,
                'total' => count($orders)
            ], 200);

        } catch (\Exception $e) {
            \Log::error('Lỗi lấy danh sách gọi thanh toán: ' . $e->getMessage());
            return response()->json([
                'status' => 'error', 
                'message' => 'Lỗi hệ thống: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Lấy danh sách đơn hàng đã gọi thanh toán
     * Get orders that have been called for payment
     */
    public function layDanhSachDaGoi(Request $request)
    {
        try {
            $user = Auth::user();
            $id_cua_hang = $user->id_cua_hang ?? 1;

            $orders = DonHang::where('id_cua_hang', $id_cua_hang)
                ->where('goi_thanh_toan', true)
                ->where('trang_thai_thanh_toan', '!=', 'Đã thanh toán')
                ->where('trang_thai_thanh_toan', '!=', 'paid')
                ->orderBy('goi_thanh_toan_luc', 'desc')
                ->get()
                ->map(function ($order) {
                    return [
                        'id_don_hang' => $order->id_don_hang,
                        'id_ban_an' => $order->id_ban_an,
                        'tong_tien' => $order->tong_tien,
                        'sdt_khach_hang' => $order->sdt_khach_hang,
                        'goi_thanh_toan_luc' => $order->goi_thanh_toan_luc?->format('H:i:s d-m-Y'),
                        'trang_thai_thanh_toan' => $order->trang_thai_thanh_toan,
                        'thoi_gian_cho_thanh_toan' => $order->goi_thanh_toan_luc ? 
                            \Carbon\Carbon::parse($order->goi_thanh_toan_luc)->diffForHumans() : null
                    ];
                });

            return response()->json([
                'status' => 'success',
                'data' => $orders,
                'total' => count($orders)
            ], 200);

        } catch (\Exception $e) {
            \Log::error('Lỗi lấy danh sách đã gọi: ' . $e->getMessage());
            return response()->json([
                'status' => 'error', 
                'message' => 'Lỗi hệ thống: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Check QR code expiry status for an order
     * Returns whether QR is expired and how many hours remain
     */
    public function checkQrExpiry($id_don_hang): JsonResponse
    {
        try {
            $donHang = DonHang::find($id_don_hang);
            
            if (!$donHang) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Không tìm thấy đơn hàng',
                    'data' => null
                ], 404);
            }

            $isExpired = $donHang->isQrExpired();
            $hoursRemaining = $donHang->getQrExpiryHours();
            $createdAt = $donHang->qr_created_at;
            $expiresAt = $createdAt ? $createdAt->addHours(12) : null;

            return response()->json([
                'status' => 'success',
                'data' => [
                    'id_don_hang' => $donHang->id_don_hang,
                    'is_qr_expired' => $isExpired,
                    'hours_remaining' => $hoursRemaining,
                    'qr_created_at' => $createdAt,
                    'qr_expires_at' => $expiresAt,
                    'hours_old' => $createdAt ? $createdAt->diffInHours(now()) : 0,
                    'message' => $isExpired 
                        ? 'Mã QR đã hết hạn'
                        : "Mã QR còn ${hoursRemaining} giờ"
                ]
            ], 200);

        } catch (\Exception $e) {
            \Log::error('Lỗi kiểm tra QR expiry: ' . $e->getMessage());
            return response()->json([
                'status' => 'error',
                'message' => 'Lỗi hệ thống: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * One-off helper: đồng bộ các đơn đã thanh toán cũ
     * - Mọi đơn có trạng thái thanh toán thuộc tập paid sẽ:
     *   + Đặt trang_thai_don_hang = 'completed' (nếu chưa)
     *   + Set tất cả chi_tiet_don_hang.trang_thai_che_bien = 'Đã phục vụ'
     */
    public function fixPaidOrders(): JsonResponse
    {
        try {
            $paidStatuses = ['paid', 'Đã thanh toán', 'da_thanh_toan'];

            $orders = DonHang::whereIn('trang_thai_thanh_toan', $paidStatuses)->get();

            $updatedOrders = 0;
            $updatedItems  = 0;

            foreach ($orders as $order) {
                // Cập nhật trạng thái đơn nếu chưa completed
                if ($order->trang_thai_don_hang !== 'completed') {
                    $order->trang_thai_don_hang = 'completed';
                    $order->save();
                    $updatedOrders++;
                }

                // Cập nhật trạng thái các món trong đơn
                $count = ChiTietDonHang::where('id_don_hang', $order->id_don_hang)
                    ->update(['trang_thai_che_bien' => 'Đã phục vụ']);

                $updatedItems += $count;
            }

            return response()->json([
                'status'  => 'success',
                'message' => 'Đã đồng bộ đơn đã thanh toán',
                'data'    => [
                    'so_don_duoc_cap_nhat'   => $updatedOrders,
                    'so_mon_duoc_cap_nhat'   => $updatedItems,
                    'tong_don_da_thanh_toan' => $orders->count(),
                ],
            ], 200);
        } catch (\Exception $e) {
            \Log::error('Lỗi fixPaidOrders: ' . $e->getMessage());
            return response()->json([
                'status'  => 'error',
                'message' => 'Lỗi hệ thống: ' . $e->getMessage(),
            ], 500);
        }
    }

}
