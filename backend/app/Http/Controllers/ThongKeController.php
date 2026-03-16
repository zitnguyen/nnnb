<?php

namespace App\Http\Controllers;

use App\Models\ChiTietDonHang;
use App\Models\DonHang;
use App\Models\MonAn;
use App\Models\User;
use Illuminate\Http\Request;

class ThongKeController extends Controller
{
    /** Các giá trị trong DB khi đơn đã thanh toán (Đã thanh toán = hiển thị, paid/da_thanh_toan = lưu DB) */
    private const PAID_STATUSES = ['Đã thanh toán', 'paid', 'da_thanh_toan'];

    public function laytongthucdon(Request $request)
    {
        try {
            $id_cua_hang = $request->input('id_cua_hang');
            if (!$id_cua_hang) {
                return response()->json([
                    'success' => true,
                    'totalMenus' => 0,
                    'message' => 'id_cua_hang không được cung cấp'
                ], 200);
            }

            $totalMenus = MonAn::where('id_cua_hang', (int)$id_cua_hang)->count();

            return response()->json([
                'success' => true,
                'totalMenus' => $totalMenus
            ], 200);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Đã xảy ra lỗi khi lấy tổng số menu.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function laytongdoanhthu(Request $request)
    {
        try {
            $id_cua_hang = $request->input('id_cua_hang');
            if (!$id_cua_hang) {
                return response()->json([
                    'success' => true,
                    'totalRevenue' => 0,
                    'message' => 'id_cua_hang không được cung cấp'
                ], 200);
            }

            $id = (int)$id_cua_hang;
            $totalRevenue = DonHang::where('id_cua_hang', $id)
                ->whereIn('trang_thai_thanh_toan', self::PAID_STATUSES)
                ->sum('tong_tien');

            return response()->json([
                'success' => true,
                'totalRevenue' => $totalRevenue
            ], 200);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Đã xảy ra lỗi khi lấy tổng doanh thu.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function laytongdonhang(Request $request)
    {
        try {
            $id_cua_hang = $request->input('id_cua_hang');
            if (!$id_cua_hang) {
                return response()->json([
                    'success' => true,
                    'totalOrders' => 0,
                    'message' => 'id_cua_hang không được cung cấp'
                ], 200);
            }

            $id = (int)$id_cua_hang;
            $totalOrders = DonHang::where('id_cua_hang', $id)->count();

            return response()->json([
                'success' => true,
                'totalOrders' => $totalOrders
            ], 200);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Đã xảy ra lỗi khi lấy tổng số đơn hàng.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function laytongnhanvien(Request $request)
    {
        try {
            $id_cua_hang = $request->input('id_cua_hang');
            if (!$id_cua_hang) {
                return response()->json([
                    'success' => true,
                    'totalEmployees' => 0,
                    'message' => 'id_cua_hang không được cung cấp'
                ], 200);
            }

            $id = (int)$id_cua_hang;
            $totalEmployees = User::where('id_cua_hang', $id)->count();

            return response()->json([
                'success' => true,
                'totalEmployees' => $totalEmployees
            ], 200);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Đã xảy ra lỗi khi lấy tổng số nhân viên.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function laythucdonthinhhanh(Request $request)
    {
        try {
            $id_cua_hang = $request->input('id_cua_hang');
            if (!$id_cua_hang) {
                return response()->json([
                    'success' => true,
                    'trendingMenus' => [],
                    'message' => 'id_cua_hang không được cung cấp'
                ], 200);
            }

            $id = (int)$id_cua_hang;
            $topMenus = ChiTietDonHang::selectRaw('id_mon_an, SUM(so_luong) as total_sold')
                ->with('monAn')
                ->whereHas('donHang', function ($query) use ($id) {
                    $query->where('id_cua_hang', $id)
                          ->whereIn('trang_thai_thanh_toan', self::PAID_STATUSES);
                })
                ->groupBy('id_mon_an')
                ->orderByDesc('total_sold')
                ->limit(6)
                ->get();

            return response()->json([
                'success' => true,
                'trendingMenus' => $topMenus
            ], 200);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Đã xảy ra lỗi khi lấy danh sách món ăn trending.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function laydsnamcodonhang(Request $request)
    {
        try {
            $id_cua_hang = $request->input('id_cua_hang');
            if (!$id_cua_hang) {
                return response()->json([
                    'success' => true,
                    'years' => [],
                    'message' => 'id_cua_hang không được cung cấp'
                ], 200);
            }

            $id = (int)$id_cua_hang;
            $years = DonHang::where('id_cua_hang', $id)
                ->selectRaw('YEAR(created_at) as year')
                ->distinct()
                ->orderBy('year', 'desc')
                ->pluck('year');

            return response()->json([
                'success' => true,
                'years' => $years
            ], 200);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Đã xảy ra lỗi khi lấy danh sách năm.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function laydoanhthutheothang(Request $request)
    {
        try {
            $id_cua_hang = $request->input('id_cua_hang');
            if (!$id_cua_hang) {
                $monthlyRevenue = [];
                for ($m = 1; $m <= 12; $m++) {
                    $monthlyRevenue[] = ['name' => $m, 'value' => 0];
                }
                return response()->json([
                    'success' => true,
                    'year' => date('Y'),
                    'monthlyRevenue' => $monthlyRevenue,
                    'totalYearRevenue' => 0,
                    'message' => 'id_cua_hang không được cung cấp'
                ], 200);
            }

            $id       = (int)$id_cua_hang;
            $year     = (int) ($request->input('year') ?? date('Y'));
            $category = (int) ($request->input('category') ?? 0);

            $base = DonHang::query()
                ->where('id_cua_hang', $id)
                ->whereIn('trang_thai_thanh_toan', self::PAID_STATUSES)
                ->whereYear('created_at', $year);

            if ($category !== 0) {
                $base->whereHas('chiTietDonHangs', function ($q) use ($category) {
                    $q->whereHas('monAn', function ($q2) use ($category) {
                        $q2->where('id_danh_muc', $category);
                    });
                });
            }

            $rows = $base->selectRaw('MONTH(created_at) as m, SUM(tong_tien) as total')
                ->groupBy('m')
                ->pluck('total', 'm');

            $monthlyRevenue   = [];
            $totalYearRevenue = 0.0;
            for ($m = 1; $m <= 12; $m++) {
                $val = (float) ($rows[$m] ?? 0);
                $monthlyRevenue[] = ['name' => $m, 'value' => $val];
                $totalYearRevenue += $val;
            }

            return response()->json([
                'success' => true,
                'year' => $year,
                'monthlyRevenue' => $monthlyRevenue,
                'totalYearRevenue' => $totalYearRevenue
            ], 200);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Đã xảy ra lỗi khi lấy doanh thu theo tháng.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // ====================== TAX (THUẾ) ======================
    
    public function laytongthu(Request $request)
    {
        try {
            $id_cua_hang = $request->input('id_cua_hang');
            if (!$id_cua_hang) {
                return response()->json([
                    'success' => true,
                    'totalTax' => 0,
                    'message' => 'id_cua_hang không được cung cấp'
                ], 200);
            }

            $id = (int)$id_cua_hang;
            $totalTax = DonHang::where('id_cua_hang', $id)
                ->whereIn('trang_thai_thanh_toan', self::PAID_STATUSES)
                ->sum('vat');

            return response()->json([
                'success' => true,
                'totalTax' => $totalTax
            ], 200);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Đã xảy ra lỗi khi lấy tổng thuế.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function laythutheothang(Request $request)
    {
        try {
            $id_cua_hang = $request->input('id_cua_hang');
            if (!$id_cua_hang) {
                $monthlyTax = [];
                for ($m = 1; $m <= 12; $m++) {
                    $monthlyTax[] = ['name' => $m, 'value' => 0];
                }
                return response()->json([
                    'success' => true,
                    'year' => date('Y'),
                    'monthlyTax' => $monthlyTax,
                    'totalYearTax' => 0,
                    'message' => 'id_cua_hang không được cung cấp'
                ], 200);
            }

            $id       = (int)$id_cua_hang;
            $year     = (int) ($request->input('year') ?? date('Y'));
            $category = (int) ($request->input('category') ?? 0);

            $base = DonHang::query()
                ->where('id_cua_hang', $id)
                ->whereIn('trang_thai_thanh_toan', self::PAID_STATUSES)
                ->whereYear('created_at', $year);

            if ($category !== 0) {
                $base->whereHas('chiTietDonHangs', function ($q) use ($category) {
                    $q->whereHas('monAn', function ($q2) use ($category) {
                        $q2->where('id_danh_muc', $category);
                    });
                });
            }

            $rows = $base->selectRaw('MONTH(created_at) as m, SUM(vat) as total')
                ->groupBy('m')
                ->pluck('total', 'm');

            $monthlyTax   = [];
            $totalYearTax = 0.0;
            for ($m = 1; $m <= 12; $m++) {
                $val = (float) ($rows[$m] ?? 0);
                $monthlyTax[] = ['name' => $m, 'value' => $val];
                $totalYearTax += $val;
            }

            return response()->json([
                'success' => true,
                'year' => $year,
                'monthlyTax' => $monthlyTax,
                'totalYearTax' => $totalYearTax
            ], 200);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Đã xảy ra lỗi khi lấy thuế theo tháng.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // ====================== PROFIT / SURPLUS (LỢI NHUẬN) ======================

    /**
     * Lấy tổng lợi nhuận (Profit = Revenue - Tax - Service Fee)
     */
    public function laytongloinhuan(Request $request)
    {
        try {
            $id_cua_hang = $request->input('id_cua_hang');
            if (!$id_cua_hang) {
                return response()->json([
                    'success' => true,
                    'totalRevenue' => 0,
                    'totalTax' => 0,
                    'totalServiceFee' => 0,
                    'totalProfit' => 0,
                    'message' => 'id_cua_hang không được cung cấp'
                ], 200);
            }

            $id = (int)$id_cua_hang;
            
            // Get revenue (from paid orders)
            $totalRevenue = DonHang::where('id_cua_hang', $id)
                ->whereIn('trang_thai_thanh_toan', self::PAID_STATUSES)
                ->sum('tong_tien');

            // Get tax (VAT)
            $totalTax = DonHang::where('id_cua_hang', $id)
                ->whereIn('trang_thai_thanh_toan', self::PAID_STATUSES)
                ->sum('vat');

            // Get service fee
            $totalServiceFee = DonHang::where('id_cua_hang', $id)
                ->whereIn('trang_thai_thanh_toan', self::PAID_STATUSES)
                ->sum('phi_dich_vu');

            // Calculate profit
            $totalProfit = $totalRevenue - $totalTax - $totalServiceFee;

            return response()->json([
                'success' => true,
                'totalRevenue' => (float)$totalRevenue,
                'totalTax' => (float)$totalTax,
                'totalServiceFee' => (float)$totalServiceFee,
                'totalProfit' => (float)$totalProfit,
                'profitMargin' => $totalRevenue > 0 ? round(($totalProfit / $totalRevenue) * 100, 2) : 0
            ], 200);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Đã xảy ra lỗi khi lính tổng lợi nhuận.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Lấy lợi nhuận với bộ lọc ngày tháng (from_date, to_date)
     * Format: YYYY-MM-DD hoặc YYYY-MM
     */
    public function layloinhuan(Request $request)
    {
        try {
            $id_cua_hang = $request->input('id_cua_hang');
            if (!$id_cua_hang) {
                return response()->json([
                    'success' => true,
                    'data' => [
                        'totalRevenue' => 0,
                        'totalTax' => 0,
                        'totalServiceFee' => 0,
                        'totalProfit' => 0
                    ],
                    'message' => 'id_cua_hang không được cung cấp'
                ], 200);
            }

            $id = (int)$id_cua_hang;
            $from_date = $request->input('from_date');
            $to_date = $request->input('to_date');
            $category = (int)($request->input('category') ?? 0);

            $query = DonHang::query()
                ->where('id_cua_hang', $id)
                ->whereIn('trang_thai_thanh_toan', self::PAID_STATUSES);

            // Apply date filters
            if ($from_date) {
                $query->where('created_at', '>=', $from_date . ' 00:00:00');
            }
            if ($to_date) {
                $query->where('created_at', '<=', $to_date . ' 23:59:59');
            }

            // Apply category filter if specified
            if ($category !== 0) {
                $query->whereHas('chiTietDonHangs', function ($q) use ($category) {
                    $q->whereHas('monAn', function ($q2) use ($category) {
                        $q2->where('id_danh_muc', $category);
                    });
                });
            }

            $totalRevenue = (float)$query->sum('tong_tien');
            $totalTax = (float)$query->sum('vat');
            $totalServiceFee = (float)$query->sum('phi_dich_vu');
            $totalProfit = $totalRevenue - $totalTax - $totalServiceFee;
            $profitMargin = $totalRevenue > 0 ? round(($totalProfit / $totalRevenue) * 100, 2) : 0;

            return response()->json([
                'success' => true,
                'data' => [
                    'totalRevenue' => $totalRevenue,
                    'totalTax' => $totalTax,
                    'totalServiceFee' => $totalServiceFee,
                    'totalProfit' => $totalProfit,
                    'profitMargin' => $profitMargin
                ],
                'filters' => [
                    'from_date' => $from_date,
                    'to_date' => $to_date,
                    'category' => $category
                ]
            ], 200);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Đã xảy ra lỗi khi lấy lợi nhuận.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Lấy doanh thu với bộ lọc ngày tháng chi tiết
     * Hỗ trợ các bộ lọc: from_date, to_date, category
     */
    public function laydoanhthuloc(Request $request)
    {
        try {
            $id_cua_hang = $request->input('id_cua_hang');
            if (!$id_cua_hang) {
                return response()->json([
                    'success' => true,
                    'totalRevenue' => 0,
                    'totalTax' => 0,
                    'totalServiceFee' => 0,
                    'orderCount' => 0,
                    'message' => 'id_cua_hang không được cung cấp'
                ], 200);
            }

            $id = (int)$id_cua_hang;
            $from_date = $request->input('from_date');
            $to_date = $request->input('to_date');
            $category = (int)($request->input('category') ?? 0);

            $query = DonHang::query()
                ->where('id_cua_hang', $id)
                ->whereIn('trang_thai_thanh_toan', self::PAID_STATUSES);

            // Apply date filters
            if ($from_date) {
                $query->where('created_at', '>=', $from_date . ' 00:00:00');
            }
            if ($to_date) {
                $query->where('created_at', '<=', $to_date . ' 23:59:59');
            }

            // Apply category filter if specified
            if ($category !== 0) {
                $query->whereHas('chiTietDonHangs', function ($q) use ($category) {
                    $q->whereHas('monAn', function ($q2) use ($category) {
                        $q2->where('id_danh_muc', $category);
                    });
                });
            }

            $totalRevenue = (float)$query->sum('tong_tien');
            $totalTax = (float)$query->sum('vat');
            $totalServiceFee = (float)$query->sum('phi_dich_vu');
            $orderCount = $query->count();

            return response()->json([
                'success' => true,
                'totalRevenue' => $totalRevenue,
                'totalTax' => $totalTax,
                'totalServiceFee' => $totalServiceFee,
                'orderCount' => $orderCount,
                'averageOrderValue' => $orderCount > 0 ? round($totalRevenue / $orderCount, 0) : 0,
                'filters' => [
                    'from_date' => $from_date,
                    'to_date' => $to_date,
                    'category' => $category
                ]
            ], 200);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Đã xảy ra lỗi khi lấy doanh thu.',
                'error' => $e->getMessage()
            ], 500);
        }
    }


    // ====================== SURPLUS MONEY (SỐ TIỀN THỪA) ======================
    
    public function laytienthoa(Request $request)
    {
        try {
            $id_cua_hang = $request->input('id_cua_hang');
            if (!$id_cua_hang) {
                return response()->json([
                    'success' => true,
                    'totalSurplus' => 0,
                    'message' => 'id_cua_hang không được cung cấp'
                ], 200);
            }

            $id = (int)$id_cua_hang;
            $totalSurplus = DonHang::where('id_cua_hang', $id)
                ->whereIn('trang_thai_thanh_toan', self::PAID_STATUSES)
                ->sum('tien_thua');

            return response()->json([
                'success' => true,
                'totalSurplus' => $totalSurplus
            ], 200);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Đã xảy ra lỗi khi lấy tổng tiền thừa.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function laytienthuatheothang(Request $request)
    {
        try {
            $id_cua_hang = $request->input('id_cua_hang');
            if (!$id_cua_hang) {
                $monthlySurplus = [];
                for ($m = 1; $m <= 12; $m++) {
                    $monthlySurplus[] = ['name' => $m, 'value' => 0];
                }
                return response()->json([
                    'success' => true,
                    'year' => date('Y'),
                    'monthlySurplus' => $monthlySurplus,
                    'totalYearSurplus' => 0,
                    'message' => 'id_cua_hang không được cung cấp'
                ], 200);
            }

            $id       = (int)$id_cua_hang;
            $year     = (int) ($request->input('year') ?? date('Y'));
            $category = (int) ($request->input('category') ?? 0);

            $base = DonHang::query()
                ->where('id_cua_hang', $id)
                ->whereIn('trang_thai_thanh_toan', self::PAID_STATUSES)
                ->whereYear('created_at', $year);

            if ($category !== 0) {
                $base->whereHas('chiTietDonHangs', function ($q) use ($category) {
                    $q->whereHas('monAn', function ($q2) use ($category) {
                        $q2->where('id_danh_muc', $category);
                    });
                });
            }

            $rows = $base->selectRaw('MONTH(created_at) as m, SUM(tien_thua) as total')
                ->groupBy('m')
                ->pluck('total', 'm');

            $monthlySurplus   = [];
            $totalYearSurplus = 0.0;
            for ($m = 1; $m <= 12; $m++) {
                $val = (float) ($rows[$m] ?? 0);
                $monthlySurplus[] = ['name' => $m, 'value' => $val];
                $totalYearSurplus += $val;
            }

            return response()->json([
                'success' => true,
                'year' => $year,
                'monthlySurplus' => $monthlySurplus,
                'totalYearSurplus' => $totalYearSurplus
            ], 200);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Đã xảy ra lỗi khi lấy tiền thừa theo tháng.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // ====================== DATE RANGE STATISTICS ======================
    
    public function laybaocaokhoangthoi(Request $request)
    {
        try {
            $id_cua_hang = $request->input('id_cua_hang');
            if (!$id_cua_hang) {
                return response()->json([
                    'success' => true,
                    'data' => [],
                    'message' => 'id_cua_hang không được cung cấp'
                ], 200);
            }

            $id         = (int)$id_cua_hang;
            $from_date  = $request->input('from_date');
            $to_date    = $request->input('to_date');
            $period     = $request->input('period', 'daily'); // daily, monthly, yearly

            if (!$from_date || !$to_date) {
                return response()->json([
                    'success' => false,
                    'message' => 'Cần cung cấp from_date và to_date'
                ], 400);
            }

            $base = DonHang::query()
                ->where('id_cua_hang', $id)
                ->whereIn('trang_thai_thanh_toan', self::PAID_STATUSES)
                ->whereBetween('created_at', [$from_date, $to_date]);

            $data = [];
            
            if ($period === 'daily') {
                $rows = $base->selectRaw('DATE(created_at) as date, 
                    SUM(tong_tien) as revenue, 
                    SUM(vat) as tax, 
                    SUM(tien_thua) as surplus,
                    COUNT(*) as orders')
                    ->groupByRaw('DATE(created_at)')
                    ->orderBy('date')
                    ->get();

                foreach ($rows as $row) {
                    $data[] = [
                        'date' => $row->date,
                        'revenue' => (float)$row->revenue,
                        'tax' => (float)$row->tax,
                        'surplus' => (float)$row->surplus,
                        'orders' => (int)$row->orders
                    ];
                }
            } elseif ($period === 'monthly') {
                $rows = $base->selectRaw('DATE_TRUNC(\'month\', created_at) as month, 
                    SUM(tong_tien) as revenue, 
                    SUM(vat) as tax, 
                    SUM(tien_thua) as surplus,
                    COUNT(*) as orders')
                    ->groupByRaw('DATE_TRUNC(\'month\', created_at)')
                    ->orderByRaw('DATE_TRUNC(\'month\', created_at)')
                    ->get();

                foreach ($rows as $row) {
                    $data[] = [
                        'month' => $row->month,
                        'revenue' => (float)$row->revenue,
                        'tax' => (float)$row->tax,
                        'surplus' => (float)$row->surplus,
                        'orders' => (int)$row->orders
                    ];
                }
            }

            $totals = $base->selectRaw('SUM(tong_tien) as total_revenue, 
                SUM(vat) as total_tax, 
                SUM(tien_thua) as total_surplus,
                COUNT(*) as total_orders')
                ->first();

            return response()->json([
                'success' => true,
                'data' => $data,
                'totals' => [
                    'revenue' => (float)($totals->total_revenue ?? 0),
                    'tax' => (float)($totals->total_tax ?? 0),
                    'surplus' => (float)($totals->total_surplus ?? 0),
                    'orders' => (int)($totals->total_orders ?? 0)
                ]
            ], 200);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Đã xảy ra lỗi khi lấy báo cáo khoảng thời gian.',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
