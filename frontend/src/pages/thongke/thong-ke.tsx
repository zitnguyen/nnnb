import CustomBreadcrumbs from "../../components/admin/duongdan/duong-dan-tuy-chinh";
import FilterThongKe from "../../components/quanly/filter-thong-ke";
import { useAuth } from "../../contexts/AuthProvider";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ComposedChart,
  Bar,
} from "recharts";
import { useEffect, useState } from "react";
import {
  layTongSoMonAn,
  layTongDoanhThu,
  layTongSoDonHang,
  layTongSoNhanVien,
  layMonAnThinhHanh,
  layDoanhThuHangThang,
  layDanhSachNam,
  layTongThu,
  layThuHangThang,
  layTongTienThua,
  layTienThuaHangThang,
  layBaoCaoKhoangThoi,
} from "@/api/thong-ke-api";
import { layTatCaDanhMuc } from "@/api/danh-muc-api";

import { DEFAULT_ID_CUA_HANG } from "@/config/constants";
import { base_url_img } from "../../config/axios";
import { ChevronDown, TrendingUp } from "lucide-react";

import { DanhMuc } from "@/types/types";

export default function ThongKe() {
  const { user } = useAuth();
  const id_cua_hang =
    user?.id_cua_hang ?? (Number(localStorage.getItem("id_cua_hang")) || DEFAULT_ID_CUA_HANG);

  const [year, setYear] = useState<string>(() => String(new Date().getFullYear()));
  const [allYears, setAllYears] = useState<Array<number | string>>([]);
  const [typeCategory, setTypeCategory] = useState<number>(0);

  // Stats Cards
  const [totalMenus, setTotalMenus] = useState<number>(0);
  const [totalRevenue, setTotalRevenue] = useState<number>(0);
  const [totalTax, setTotalTax] = useState<number>(0);
  const [totalSurplus, setTotalSurplus] = useState<number>(0);
  const [totalOrders, setTotalOrders] = useState<number>(0);
  const [totalEmployees, setTotalEmployees] = useState<number>(0);

  // Charts Data
  const [monthlyRevenue, setMonthlyRevenue] = useState<
    Array<{ name: string; value: number }>
  >([]);
  const [monthlyTax, setMonthlyTax] = useState<
    Array<{ name: string; value: number }>
  >([]);
  const [monthlySurplus, setMonthlySurplus] = useState<
    Array<{ name: string; value: number }>
  >([]);
  const [combinedChartData, setCombinedChartData] = useState<
    Array<{ name: string; revenue: number; tax: number; surplus: number }>
  >([]);

  const [totalYearRevenue, setTotalYearRevenue] = useState<number>(0);
  const [totalYearTax, setTotalYearTax] = useState<number>(0);
  const [totalYearSurplus, setTotalYearSurplus] = useState<number>(0);

  const [trendingMenus, setTrendingMenus] = useState<any[]>([]);
  const [categories, setCategories] = useState<DanhMuc[]>([]);
  const [loading, setLoading] = useState(true);

  /** Bộ lọc theo khoảng thời gian (từ Áp dụng trên filter) */
  const [dateRangeFilter, setDateRangeFilter] = useState<{
    period: "day" | "month" | "year";
    from: string;
    to: string;
  } | null>(null);
  const [dateRangeResult, setDateRangeResult] = useState<{
    totals: { revenue: number; tax: number; surplus: number; orders: number };
    data: Array<{ name: string; revenue: number; tax: number; surplus: number }>;
  } | null>(null);
  const [dateRangeLoading, setDateRangeLoading] = useState(false);

  // Helper to extract data from various response formats
  const pick = <T,>(obj: any, ...paths: string[]): T | undefined =>
    paths.reduce<any>((acc, p) => {
      if (acc !== undefined) return acc;
      return p.split(".").reduce<any>((o, k) => (o ? o[k] : undefined), obj);
    }, undefined);

  const fetchData = async () => {
    setLoading(true);

    try {
      const [
        menusRes,
        revRes,
        taxRes,
        surplusRes,
        ordersRes,
        empRes,
        yearsRes,
        trendingRes,
        cateRes,
      ] = await Promise.all([
        layTongSoMonAn(id_cua_hang),
        layTongDoanhThu(id_cua_hang),
        layTongThu(id_cua_hang),
        layTongTienThua(id_cua_hang),
        layTongSoDonHang(id_cua_hang),
        layTongSoNhanVien(id_cua_hang),
        layDanhSachNam(id_cua_hang),
        layMonAnThinhHanh(id_cua_hang),
        layTatCaDanhMuc(),
      ]);

      setTotalMenus(
        Number(
          pick<number>(
            menusRes,
            "data.totalMenus",
            "du_lieu.totalMenus",
            "totalMenus",
          ) ?? 0,
        ),
      );

      setTotalRevenue(
        Number(
          pick<number>(
            revRes,
            "data.totalRevenue",
            "du_lieu.totalRevenue",
            "totalRevenue",
          ) ?? 0,
        ),
      );

      setTotalTax(
        Number(
          pick<number>(
            taxRes,
            "data.totalTax",
            "du_lieu.totalTax",
            "totalTax",
          ) ?? 0,
        ),
      );

      setTotalSurplus(
        Number(
          pick<number>(
            surplusRes,
            "data.totalSurplus",
            "du_lieu.totalSurplus",
            "totalSurplus",
          ) ?? 0,
        ),
      );

      setTotalOrders(
        Number(
          pick<number>(
            ordersRes,
            "data.totalOrders",
            "du_lieu.totalOrders",
            "totalOrders",
          ) ?? 0,
        ),
      );

      setTotalEmployees(
        Number(
          pick<number>(
            empRes,
            "data.totalEmployees",
            "du_lieu.totalEmployees",
            "totalEmployees",
          ) ?? 0,
        ),
      );

      const rawYears =
        pick<any[]>(yearsRes, "data.years", "du_lieu.years", "years") ?? [];
      const currentYear = new Date().getFullYear();
      setAllYears(
        [...new Set([currentYear, ...rawYears])].sort(
          (a, b) => Number(b) - Number(a),
        ),
      );

      setTrendingMenus(
        pick<any[]>(
          trendingRes,
          "data.trendingMenus",
          "du_lieu.trendingMenus",
          "data",
          "du_lieu",
        ) ?? [],
      );

      setCategories(
        (pick<any[]>(cateRes, "du_lieu", "data", "items") ?? []) as DanhMuc[],
      );
    } catch (error) {
      console.error("Error fetching statistics data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id_cua_hang) {
      fetchData();
    }
  }, [id_cua_hang]);

  /** Khi user bấm Áp dụng bộ lọc theo ngày/tháng -> gọi API khoảng thời gian */
  useEffect(() => {
    if (!id_cua_hang || !dateRangeFilter) {
      setDateRangeResult(null);
      return;
    }
    let cancelled = false;
    setDateRangeLoading(true);
    const periodParam =
      dateRangeFilter.period === "day"
        ? "daily"
        : dateRangeFilter.period === "month"
          ? "monthly"
          : "daily";
    layBaoCaoKhoangThoi(
      dateRangeFilter.from,
      dateRangeFilter.to,
      periodParam,
      id_cua_hang,
    )
      .then((res: any) => {
        if (cancelled) return;
        const totals = res?.totals ?? res?.data?.totals ?? {};
        const rawData = res?.data ?? [];
        const data = Array.isArray(rawData)
          ? rawData.map((row: any) => ({
              name:
                row.date
                  ? String(row.date).slice(0, 10)
                  : row.month
                    ? String(row.month).slice(0, 7)
                    : "",
              revenue: Number(row.revenue ?? 0),
              tax: Number(row.tax ?? 0),
              surplus: Number(row.surplus ?? 0),
            }))
          : [];
        setDateRangeResult({
          totals: {
            revenue: Number(totals.revenue ?? 0),
            tax: Number(totals.tax ?? 0),
            surplus: Number(totals.surplus ?? 0),
            orders: Number(totals.orders ?? 0),
          },
          data,
        });
      })
      .catch(() => {
        if (!cancelled) setDateRangeResult(null);
      })
      .finally(() => {
        if (!cancelled) setDateRangeLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id_cua_hang, dateRangeFilter]);

  // Fetch monthly data for charts
  useEffect(() => {
    if (id_cua_hang) {
      const fetchChartData = async () => {
        try {
          const [revRes, taxRes, surplusRes] = await Promise.all([
            layDoanhThuHangThang(year, typeCategory, id_cua_hang),
            layThuHangThang(year, typeCategory, id_cua_hang),
            layTienThuaHangThang(year, typeCategory, id_cua_hang),
          ]);

          const revList =
            pick<any[]>(
              revRes,
              "data.monthlyRevenue",
              "du_lieu.monthlyRevenue",
              "monthlyRevenue",
              "data",
              "du_lieu",
            ) ?? [];

          const taxList =
            pick<any[]>(
              taxRes,
              "data.monthlyTax",
              "du_lieu.monthlyTax",
              "monthlyTax",
              "data",
              "du_lieu",
            ) ?? [];

          const surplusList =
            pick<any[]>(
              surplusRes,
              "data.monthlySurplus",
              "du_lieu.monthlySurplus",
              "monthlySurplus",
              "data",
              "du_lieu",
            ) ?? [];

          setMonthlyRevenue(Array.isArray(revList) ? revList : []);
          setMonthlyTax(Array.isArray(taxList) ? taxList : []);
          setMonthlySurplus(Array.isArray(surplusList) ? surplusList : []);

          // Combine data for the composite chart
          const combined = (Array.isArray(revList) ? revList : []).map(
            (item: any, idx: number) => ({
              name: item.name,
              revenue: Number(item.value || 0),
              tax: Number(
                Array.isArray(taxList) && taxList[idx] ? taxList[idx].value : 0,
              ),
              surplus: Number(
                Array.isArray(surplusList) && surplusList[idx]
                  ? surplusList[idx].value
                  : 0,
              ),
            }),
          );
          setCombinedChartData(combined);

          setTotalYearRevenue(
            Number(
              pick<number>(
                revRes,
                "data.totalYearRevenue",
                "du_lieu.totalYearRevenue",
                "totalYearRevenue",
              ) ??
                (Array.isArray(revList)
                  ? revList.reduce((s, i) => s + Number(i?.value || 0), 0)
                  : 0),
            ),
          );

          setTotalYearTax(
            Number(
              pick<number>(
                taxRes,
                "data.totalYearTax",
                "du_lieu.totalYearTax",
                "totalYearTax",
              ) ??
                (Array.isArray(taxList)
                  ? taxList.reduce((s, i) => s + Number(i?.value || 0), 0)
                  : 0),
            ),
          );

          setTotalYearSurplus(
            Number(
              pick<number>(
                surplusRes,
                "data.totalYearSurplus",
                "du_lieu.totalYearSurplus",
                "totalYearSurplus",
              ) ??
                (Array.isArray(surplusList)
                  ? surplusList.reduce((s, i) => s + Number(i?.value || 0), 0)
                  : 0),
            ),
          );
        } catch (error) {
          console.error("Error fetching chart data:", error);
        }
      };

      fetchChartData();
    }
  }, [year, typeCategory, id_cua_hang]);

  if (!id_cua_hang) {
    return (
      <div className="flex items-center justify-center h-[550px]">
        <span className="text-red-500 text-lg font-semibold">
          Không thể xác định cửa hàng. Vui lòng đăng nhập lại.
        </span>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[550px]">
        <span className="animate-spin rounded-full h-12 w-12 border-t-4 border-orange-400 border-solid"></span>
        <span className="ml-4 text-orange-500 text-xl font-semibold">
          Đang tải dữ liệu...
        </span>
      </div>
    );
  }

  return (
    <div className="px-8 py-6">
      <CustomBreadcrumbs children={{ item: "Thống kê" }} />

      {/* Filter Panel */}
      <FilterThongKe
        categories={categories}
        selectedYear={year}
        onYearChange={setYear}
        years={allYears}
        onCategoryChange={setTypeCategory}
        onApplyFilter={(period, fromDate, toDate) =>
          setDateRangeFilter({ period, from: fromDate, to: toDate })
        }
      />

      {/* Top 6 Statistics Cards (4 đầu có thể theo khoảng ngày khi đã Áp dụng) */}
      <div className="grid grid-cols-6 gap-4 mb-8">
        <div className="bg-gradient-to-r from-orange-400 to-orange-300 rounded-xl p-6 flex flex-col gap-2 shadow">
          <div className="text-white opacity-80 text-sm font-medium">
            Tổng doanh thu
            {dateRangeFilter && (
              <span className="block text-xs opacity-90">(theo khoảng đã chọn)</span>
            )}
          </div>
          <div className="text-2xl font-bold text-white">
            {dateRangeLoading
              ? "..."
              : (dateRangeResult?.totals?.revenue ?? totalRevenue).toLocaleString(
                  "vi-VN",
                  { style: "currency", currency: "VND" },
                )}
          </div>
        </div>

        <div className="bg-gradient-to-r from-blue-400 to-blue-300 rounded-xl p-6 flex flex-col gap-2 shadow">
          <div className="text-white opacity-80 text-sm font-medium">
            Tổng thuế (VAT)
          </div>
          <div className="text-2xl font-bold text-white">
            {dateRangeLoading
              ? "..."
              : (dateRangeResult?.totals?.tax ?? totalTax).toLocaleString(
                  "vi-VN",
                  { style: "currency", currency: "VND" },
                )}
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-400 to-green-300 rounded-xl p-6 flex flex-col gap-2 shadow">
          <div className="text-white opacity-80 text-sm font-medium">
            Tổng tiền thừa
          </div>
          <div className="text-2xl font-bold text-white">
            {dateRangeLoading
              ? "..."
              : (dateRangeResult?.totals?.surplus ?? totalSurplus).toLocaleString(
                  "vi-VN",
                  { style: "currency", currency: "VND" },
                )}
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-400 to-purple-300 rounded-xl p-6 flex flex-col gap-2 shadow">
          <div className="text-white opacity-80 text-sm font-medium">
            Số đơn hàng
          </div>
          <div className="text-2xl font-bold text-white">
            {dateRangeLoading ? "..." : (dateRangeResult?.totals?.orders ?? totalOrders)}
          </div>
        </div>

        <div className="bg-gradient-to-r from-red-400 to-red-300 rounded-xl p-6 flex flex-col gap-2 shadow">
          <div className="text-white opacity-80 text-sm font-medium">
            Số món ăn
          </div>
          <div className="text-2xl font-bold text-white">{totalMenus}</div>
        </div>

        <div className="bg-gradient-to-r from-indigo-400 to-indigo-300 rounded-xl p-6 flex flex-col gap-2 shadow">
          <div className="text-white opacity-80 text-sm font-medium">
            Số nhân viên
          </div>
          <div className="text-2xl font-bold text-white">{totalEmployees}</div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 gap-8 mb-8">
        {/* Combined Chart - Revenue, Tax, Surplus */}
        <div className="bg-white rounded-2xl p-8 shadow">
          <div className="mb-6">
            <h2 className="text-xl font-bold mb-1">
              Thống kê Doanh thu - Thuế - Tiền thừa
              {dateRangeFilter ? " (theo khoảng đã chọn)" : " theo tháng"}
            </h2>
            <div className="flex gap-4 text-sm">
              <span className="text-gray-600">
                <span className="inline-block w-3 h-3 bg-orange-500 rounded mr-2"></span>
                Doanh thu:{" "}
                {(dateRangeResult?.totals?.revenue ?? totalYearRevenue).toLocaleString(
                  "vi-VN",
                  { style: "currency", currency: "VND" },
                )}
              </span>
              <span className="text-gray-600">
                <span className="inline-block w-3 h-3 bg-blue-500 rounded mr-2"></span>
                Thuế:{" "}
                {(dateRangeResult?.totals?.tax ?? totalYearTax).toLocaleString(
                  "vi-VN",
                  { style: "currency", currency: "VND" },
                )}
              </span>
              <span className="text-gray-600">
                <span className="inline-block w-3 h-3 bg-green-500 rounded mr-2"></span>
                Tiền thừa:{" "}
                {(dateRangeResult?.totals?.surplus ?? totalYearSurplus).toLocaleString(
                  "vi-VN",
                  { style: "currency", currency: "VND" },
                )}
              </span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={350}>
            <ComposedChart
              data={
                dateRangeResult?.data?.length
                  ? dateRangeResult.data
                  : combinedChartData
              }
            >
              <defs>
                <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ff9800" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#ff9800" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis
                tickFormatter={(v) => {
                  const value = Number(v);
                  if (value >= 1000000) {
                    return `${(value / 1000000).toFixed(value % 1000000 === 0 ? 0 : 1)}tr`;
                  }
                  if (value >= 1000) {
                    return `${(value / 1000).toFixed(value % 1000 === 0 ? 0 : 1)}k`;
                  }
                  return value;
                }}
              />
              <Tooltip
                formatter={(value) =>
                  Number(value).toLocaleString("vi-VN", {
                    style: "currency",
                    currency: "VND",
                  })
                }
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#ff9800"
                fill="url(#colorRev)"
                strokeWidth={2}
                name="Doanh thu"
              />
              <Bar dataKey="tax" fill="#3b82f6" name="Thuế" />
              <Bar dataKey="surplus" fill="#10b981" name="Tiền thừa" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-3 gap-8 mb-8">
        {/* Individual Revenue Chart */}
        <div className="bg-white rounded-2xl p-6 shadow col-span-1">
          <h3 className="text-lg font-bold mb-4">Doanh thu theo tháng</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={monthlyRevenue}>
              <defs>
                <linearGradient
                  id="colorRevIndividual"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#ff9800" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#ff9800" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip formatter={(value) => Number(value).toLocaleString()} />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#ff9800"
                fill="url(#colorRevIndividual)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Individual Tax Chart */}
        <div className="bg-white rounded-2xl p-6 shadow col-span-1">
          <h3 className="text-lg font-bold mb-4">Thuế theo tháng</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={monthlyTax}>
              <defs>
                <linearGradient
                  id="colorTaxIndividual"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip formatter={(value) => Number(value).toLocaleString()} />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#3b82f6"
                fill="url(#colorTaxIndividual)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Individual Surplus Chart */}
        <div className="bg-white rounded-2xl p-6 shadow col-span-1">
          <h3 className="text-lg font-bold mb-4">Tiền thừa theo tháng</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={monthlySurplus}>
              <defs>
                <linearGradient
                  id="colorSurplusIndividual"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#10b981" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#10b981" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip formatter={(value) => Number(value).toLocaleString()} />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#10b981"
                fill="url(#colorSurplusIndividual)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Trending Menus */}
      <div className="bg-white rounded-2xl p-6 shadow">
        <div className="font-bold text-lg mb-6 flex items-center gap-2">
          <TrendingUp size={20} className="text-orange-500" />
          Món ăn nổi bật
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
          {trendingMenus?.map((item: any, idx: number) => (
            <div
              key={idx}
              className="flex flex-col items-center p-4 bg-gray-50 rounded-lg"
            >
              <img
                src={`${base_url_img}${item.mon_an.url_hinh}`}
                alt={item.mon_an.ten_mon_an}
                className="w-20 h-20 object-cover rounded-lg mb-2 border"
              />
              <div className="text-center">
                <div className="font-bold text-sm mb-1 text-gray-800">
                  {item.mon_an.ten_mon_an}
                </div>
                <div className="text-xs text-gray-600 mb-2">
                  {Number(item.mon_an.gia).toLocaleString("vi-VN", {
                    style: "currency",
                    currency: "VND",
                  })}
                </div>
                <div className="inline-block px-3 py-1 bg-orange-100 text-orange-600 rounded-full text-xs font-semibold">
                  Đã bán: {item.total_sold}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
