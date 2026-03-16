import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import CustomBreadcrumbs from "../../components/admin/duongdan/duong-dan-tuy-chinh";
import FilterThongKe from "../../components/quanly/filter-thong-ke";
import { useAuth } from "../../contexts/AuthProvider";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ComposedChart, Bar, } from "recharts";
import { useEffect, useState } from "react";
import { layTongSoMonAn, layTongDoanhThu, layTongSoDonHang, layTongSoNhanVien, layMonAnThinhHanh, layDoanhThuHangThang, layDanhSachNam, layTongThu, layThuHangThang, layTongTienThua, layTienThuaHangThang, layBaoCaoKhoangThoi, } from "@/api/thong-ke-api";
import { DEFAULT_ID_CUA_HANG } from "@/config/constants";
import { layTatCaDanhMuc } from "@/api/danh-muc-api";
import { base_url_img } from "../../config/axios";
import { TrendingUp } from "lucide-react";
export default function ThongKe() {
    const { user } = useAuth();
    const id_cua_hang = user?.id_cua_hang ?? (Number(localStorage.getItem("id_cua_hang")) || DEFAULT_ID_CUA_HANG);
    const [year, setYear] = useState(() => String(new Date().getFullYear()));
    const [allYears, setAllYears] = useState([]);
    const [typeCategory, setTypeCategory] = useState(0);
    // Stats Cards
    const [totalMenus, setTotalMenus] = useState(0);
    const [totalRevenue, setTotalRevenue] = useState(0);
    const [totalTax, setTotalTax] = useState(0);
    const [totalSurplus, setTotalSurplus] = useState(0);
    const [totalOrders, setTotalOrders] = useState(0);
    const [totalEmployees, setTotalEmployees] = useState(0);
    // Charts Data
    const [monthlyRevenue, setMonthlyRevenue] = useState([]);
    const [monthlyTax, setMonthlyTax] = useState([]);
    const [monthlySurplus, setMonthlySurplus] = useState([]);
    const [combinedChartData, setCombinedChartData] = useState([]);
    const [totalYearRevenue, setTotalYearRevenue] = useState(0);
    const [totalYearTax, setTotalYearTax] = useState(0);
    const [totalYearSurplus, setTotalYearSurplus] = useState(0);
    const [trendingMenus, setTrendingMenus] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    /** Bộ lọc theo khoảng thời gian (từ Áp dụng trên filter) */
    const [dateRangeFilter, setDateRangeFilter] = useState(null);
    const [dateRangeResult, setDateRangeResult] = useState(null);
    const [dateRangeLoading, setDateRangeLoading] = useState(false);
    // Helper to extract data from various response formats
    const pick = (obj, ...paths) => paths.reduce((acc, p) => {
        if (acc !== undefined)
            return acc;
        return p.split(".").reduce((o, k) => (o ? o[k] : undefined), obj);
    }, undefined);
    const fetchData = async () => {
        setLoading(true);
        try {
            const [menusRes, revRes, taxRes, surplusRes, ordersRes, empRes, yearsRes, trendingRes, cateRes,] = await Promise.all([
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
            setTotalMenus(Number(pick(menusRes, "data.totalMenus", "du_lieu.totalMenus", "totalMenus") ?? 0));
            setTotalRevenue(Number(pick(revRes, "data.totalRevenue", "du_lieu.totalRevenue", "totalRevenue") ?? 0));
            setTotalTax(Number(pick(taxRes, "data.totalTax", "du_lieu.totalTax", "totalTax") ?? 0));
            setTotalSurplus(Number(pick(surplusRes, "data.totalSurplus", "du_lieu.totalSurplus", "totalSurplus") ?? 0));
            setTotalOrders(Number(pick(ordersRes, "data.totalOrders", "du_lieu.totalOrders", "totalOrders") ?? 0));
            setTotalEmployees(Number(pick(empRes, "data.totalEmployees", "du_lieu.totalEmployees", "totalEmployees") ?? 0));
            const rawYears = pick(yearsRes, "data.years", "du_lieu.years", "years") ?? [];
            const currentYear = new Date().getFullYear();
            setAllYears([...new Set([currentYear, ...rawYears])].sort((a, b) => Number(b) - Number(a)));
            setTrendingMenus(pick(trendingRes, "data.trendingMenus", "du_lieu.trendingMenus", "data", "du_lieu") ?? []);
            setCategories((pick(cateRes, "du_lieu", "data", "items") ?? []));
        }
        catch (error) {
            console.error("Error fetching statistics data:", error);
        }
        finally {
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
        const periodParam = dateRangeFilter.period === "day"
            ? "daily"
            : dateRangeFilter.period === "month"
                ? "monthly"
                : "daily";
        layBaoCaoKhoangThoi(dateRangeFilter.from, dateRangeFilter.to, periodParam, id_cua_hang)
            .then((res) => {
            if (cancelled)
                return;
            const totals = res?.totals ?? res?.data?.totals ?? {};
            const rawData = res?.data ?? [];
            const data = Array.isArray(rawData)
                ? rawData.map((row) => ({
                    name: row.date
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
            if (!cancelled)
                setDateRangeResult(null);
        })
            .finally(() => {
            if (!cancelled)
                setDateRangeLoading(false);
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
                    const revList = pick(revRes, "data.monthlyRevenue", "du_lieu.monthlyRevenue", "monthlyRevenue", "data", "du_lieu") ?? [];
                    const taxList = pick(taxRes, "data.monthlyTax", "du_lieu.monthlyTax", "monthlyTax", "data", "du_lieu") ?? [];
                    const surplusList = pick(surplusRes, "data.monthlySurplus", "du_lieu.monthlySurplus", "monthlySurplus", "data", "du_lieu") ?? [];
                    setMonthlyRevenue(Array.isArray(revList) ? revList : []);
                    setMonthlyTax(Array.isArray(taxList) ? taxList : []);
                    setMonthlySurplus(Array.isArray(surplusList) ? surplusList : []);
                    // Combine data for the composite chart
                    const combined = (Array.isArray(revList) ? revList : []).map((item, idx) => ({
                        name: item.name,
                        revenue: Number(item.value || 0),
                        tax: Number(Array.isArray(taxList) && taxList[idx] ? taxList[idx].value : 0),
                        surplus: Number(Array.isArray(surplusList) && surplusList[idx]
                            ? surplusList[idx].value
                            : 0),
                    }));
                    setCombinedChartData(combined);
                    setTotalYearRevenue(Number(pick(revRes, "data.totalYearRevenue", "du_lieu.totalYearRevenue", "totalYearRevenue") ??
                        (Array.isArray(revList)
                            ? revList.reduce((s, i) => s + Number(i?.value || 0), 0)
                            : 0)));
                    setTotalYearTax(Number(pick(taxRes, "data.totalYearTax", "du_lieu.totalYearTax", "totalYearTax") ??
                        (Array.isArray(taxList)
                            ? taxList.reduce((s, i) => s + Number(i?.value || 0), 0)
                            : 0)));
                    setTotalYearSurplus(Number(pick(surplusRes, "data.totalYearSurplus", "du_lieu.totalYearSurplus", "totalYearSurplus") ??
                        (Array.isArray(surplusList)
                            ? surplusList.reduce((s, i) => s + Number(i?.value || 0), 0)
                            : 0)));
                }
                catch (error) {
                    console.error("Error fetching chart data:", error);
                }
            };
            fetchChartData();
        }
    }, [year, typeCategory, id_cua_hang]);
    if (!id_cua_hang) {
        return (_jsx("div", { className: "flex items-center justify-center h-[550px]", children: _jsx("span", { className: "text-red-500 text-lg font-semibold", children: "Kh\u00F4ng th\u1EC3 x\u00E1c \u0111\u1ECBnh c\u1EEDa h\u00E0ng. Vui l\u00F2ng \u0111\u0103ng nh\u1EADp l\u1EA1i." }) }));
    }
    if (loading) {
        return (_jsxs("div", { className: "flex items-center justify-center h-[550px]", children: [_jsx("span", { className: "animate-spin rounded-full h-12 w-12 border-t-4 border-orange-400 border-solid" }), _jsx("span", { className: "ml-4 text-orange-500 text-xl font-semibold", children: "\u0110ang t\u1EA3i d\u1EEF li\u1EC7u..." })] }));
    }
    return (_jsxs("div", { className: "px-8 py-6", children: [_jsx(CustomBreadcrumbs, { children: { item: "Thống kê" } }), _jsx(FilterThongKe, { categories: categories, selectedYear: year, onYearChange: setYear, years: allYears, onCategoryChange: setTypeCategory, onApplyFilter: (period, fromDate, toDate) => setDateRangeFilter({ period, from: fromDate, to: toDate }) }), _jsxs("div", { className: "grid grid-cols-6 gap-4 mb-8", children: [_jsxs("div", { className: "bg-gradient-to-r from-orange-400 to-orange-300 rounded-xl p-6 flex flex-col gap-2 shadow", children: [_jsxs("div", { className: "text-white opacity-80 text-sm font-medium", children: ["T\u1ED5ng doanh thu", dateRangeFilter && (_jsx("span", { className: "block text-xs opacity-90", children: "(theo kho\u1EA3ng \u0111\u00E3 ch\u1ECDn)" }))] }), _jsx("div", { className: "text-2xl font-bold text-white", children: dateRangeLoading
                                    ? "..."
                                    : (dateRangeResult?.totals?.revenue ?? totalRevenue).toLocaleString("vi-VN", { style: "currency", currency: "VND" }) })] }), _jsxs("div", { className: "bg-gradient-to-r from-blue-400 to-blue-300 rounded-xl p-6 flex flex-col gap-2 shadow", children: [_jsx("div", { className: "text-white opacity-80 text-sm font-medium", children: "T\u1ED5ng thu\u1EBF (VAT)" }), _jsx("div", { className: "text-2xl font-bold text-white", children: dateRangeLoading
                                    ? "..."
                                    : (dateRangeResult?.totals?.tax ?? totalTax).toLocaleString("vi-VN", { style: "currency", currency: "VND" }) })] }), _jsxs("div", { className: "bg-gradient-to-r from-green-400 to-green-300 rounded-xl p-6 flex flex-col gap-2 shadow", children: [_jsx("div", { className: "text-white opacity-80 text-sm font-medium", children: "T\u1ED5ng ti\u1EC1n th\u1EEBa" }), _jsx("div", { className: "text-2xl font-bold text-white", children: dateRangeLoading
                                    ? "..."
                                    : (dateRangeResult?.totals?.surplus ?? totalSurplus).toLocaleString("vi-VN", { style: "currency", currency: "VND" }) })] }), _jsxs("div", { className: "bg-gradient-to-r from-purple-400 to-purple-300 rounded-xl p-6 flex flex-col gap-2 shadow", children: [_jsx("div", { className: "text-white opacity-80 text-sm font-medium", children: "S\u1ED1 \u0111\u01A1n h\u00E0ng" }), _jsx("div", { className: "text-2xl font-bold text-white", children: dateRangeLoading ? "..." : (dateRangeResult?.totals?.orders ?? totalOrders) })] }), _jsxs("div", { className: "bg-gradient-to-r from-red-400 to-red-300 rounded-xl p-6 flex flex-col gap-2 shadow", children: [_jsx("div", { className: "text-white opacity-80 text-sm font-medium", children: "S\u1ED1 m\u00F3n \u0103n" }), _jsx("div", { className: "text-2xl font-bold text-white", children: totalMenus })] }), _jsxs("div", { className: "bg-gradient-to-r from-indigo-400 to-indigo-300 rounded-xl p-6 flex flex-col gap-2 shadow", children: [_jsx("div", { className: "text-white opacity-80 text-sm font-medium", children: "S\u1ED1 nh\u00E2n vi\u00EAn" }), _jsx("div", { className: "text-2xl font-bold text-white", children: totalEmployees })] })] }), _jsx("div", { className: "grid grid-cols-1 gap-8 mb-8", children: _jsxs("div", { className: "bg-white rounded-2xl p-8 shadow", children: [_jsxs("div", { className: "mb-6", children: [_jsxs("h2", { className: "text-xl font-bold mb-1", children: ["Th\u1ED1ng k\u00EA Doanh thu - Thu\u1EBF - Ti\u1EC1n th\u1EEBa", dateRangeFilter ? " (theo khoảng đã chọn)" : " theo tháng"] }), _jsxs("div", { className: "flex gap-4 text-sm", children: [_jsxs("span", { className: "text-gray-600", children: [_jsx("span", { className: "inline-block w-3 h-3 bg-orange-500 rounded mr-2" }), "Doanh thu:", " ", (dateRangeResult?.totals?.revenue ?? totalYearRevenue).toLocaleString("vi-VN", { style: "currency", currency: "VND" })] }), _jsxs("span", { className: "text-gray-600", children: [_jsx("span", { className: "inline-block w-3 h-3 bg-blue-500 rounded mr-2" }), "Thu\u1EBF:", " ", (dateRangeResult?.totals?.tax ?? totalYearTax).toLocaleString("vi-VN", { style: "currency", currency: "VND" })] }), _jsxs("span", { className: "text-gray-600", children: [_jsx("span", { className: "inline-block w-3 h-3 bg-green-500 rounded mr-2" }), "Ti\u1EC1n th\u1EEBa:", " ", (dateRangeResult?.totals?.surplus ?? totalYearSurplus).toLocaleString("vi-VN", { style: "currency", currency: "VND" })] })] })] }), _jsx(ResponsiveContainer, { width: "100%", height: 350, children: _jsxs(ComposedChart, { data: dateRangeResult?.data?.length
                                    ? dateRangeResult.data
                                    : combinedChartData, children: [_jsx("defs", { children: _jsxs("linearGradient", { id: "colorRev", x1: "0", y1: "0", x2: "0", y2: "1", children: [_jsx("stop", { offset: "0%", stopColor: "#ff9800", stopOpacity: 0.4 }), _jsx("stop", { offset: "100%", stopColor: "#ff9800", stopOpacity: 0.05 })] }) }), _jsx(CartesianGrid, { strokeDasharray: "3 3" }), _jsx(XAxis, { dataKey: "name" }), _jsx(YAxis, { tickFormatter: (v) => {
                                            const value = Number(v);
                                            if (value >= 1000000) {
                                                return `${(value / 1000000).toFixed(value % 1000000 === 0 ? 0 : 1)}tr`;
                                            }
                                            if (value >= 1000) {
                                                return `${(value / 1000).toFixed(value % 1000 === 0 ? 0 : 1)}k`;
                                            }
                                            return value;
                                        } }), _jsx(Tooltip, { formatter: (value) => Number(value).toLocaleString("vi-VN", {
                                            style: "currency",
                                            currency: "VND",
                                        }) }), _jsx(Legend, {}), _jsx(Area, { type: "monotone", dataKey: "revenue", stroke: "#ff9800", fill: "url(#colorRev)", strokeWidth: 2, name: "Doanh thu" }), _jsx(Bar, { dataKey: "tax", fill: "#3b82f6", name: "Thu\u1EBF" }), _jsx(Bar, { dataKey: "surplus", fill: "#10b981", name: "Ti\u1EC1n th\u1EEBa" })] }) })] }) }), _jsxs("div", { className: "grid grid-cols-3 gap-8 mb-8", children: [_jsxs("div", { className: "bg-white rounded-2xl p-6 shadow col-span-1", children: [_jsx("h3", { className: "text-lg font-bold mb-4", children: "Doanh thu theo th\u00E1ng" }), _jsx(ResponsiveContainer, { width: "100%", height: 250, children: _jsxs(AreaChart, { data: monthlyRevenue, children: [_jsx("defs", { children: _jsxs("linearGradient", { id: "colorRevIndividual", x1: "0", y1: "0", x2: "0", y2: "1", children: [_jsx("stop", { offset: "0%", stopColor: "#ff9800", stopOpacity: 0.4 }), _jsx("stop", { offset: "100%", stopColor: "#ff9800", stopOpacity: 0.05 })] }) }), _jsx(CartesianGrid, { strokeDasharray: "3 3" }), _jsx(XAxis, { dataKey: "name", fontSize: 12 }), _jsx(YAxis, { fontSize: 12 }), _jsx(Tooltip, { formatter: (value) => Number(value).toLocaleString() }), _jsx(Area, { type: "monotone", dataKey: "value", stroke: "#ff9800", fill: "url(#colorRevIndividual)" })] }) })] }), _jsxs("div", { className: "bg-white rounded-2xl p-6 shadow col-span-1", children: [_jsx("h3", { className: "text-lg font-bold mb-4", children: "Thu\u1EBF theo th\u00E1ng" }), _jsx(ResponsiveContainer, { width: "100%", height: 250, children: _jsxs(AreaChart, { data: monthlyTax, children: [_jsx("defs", { children: _jsxs("linearGradient", { id: "colorTaxIndividual", x1: "0", y1: "0", x2: "0", y2: "1", children: [_jsx("stop", { offset: "0%", stopColor: "#3b82f6", stopOpacity: 0.4 }), _jsx("stop", { offset: "100%", stopColor: "#3b82f6", stopOpacity: 0.05 })] }) }), _jsx(CartesianGrid, { strokeDasharray: "3 3" }), _jsx(XAxis, { dataKey: "name", fontSize: 12 }), _jsx(YAxis, { fontSize: 12 }), _jsx(Tooltip, { formatter: (value) => Number(value).toLocaleString() }), _jsx(Area, { type: "monotone", dataKey: "value", stroke: "#3b82f6", fill: "url(#colorTaxIndividual)" })] }) })] }), _jsxs("div", { className: "bg-white rounded-2xl p-6 shadow col-span-1", children: [_jsx("h3", { className: "text-lg font-bold mb-4", children: "Ti\u1EC1n th\u1EEBa theo th\u00E1ng" }), _jsx(ResponsiveContainer, { width: "100%", height: 250, children: _jsxs(AreaChart, { data: monthlySurplus, children: [_jsx("defs", { children: _jsxs("linearGradient", { id: "colorSurplusIndividual", x1: "0", y1: "0", x2: "0", y2: "1", children: [_jsx("stop", { offset: "0%", stopColor: "#10b981", stopOpacity: 0.4 }), _jsx("stop", { offset: "100%", stopColor: "#10b981", stopOpacity: 0.05 })] }) }), _jsx(CartesianGrid, { strokeDasharray: "3 3" }), _jsx(XAxis, { dataKey: "name", fontSize: 12 }), _jsx(YAxis, { fontSize: 12 }), _jsx(Tooltip, { formatter: (value) => Number(value).toLocaleString() }), _jsx(Area, { type: "monotone", dataKey: "value", stroke: "#10b981", fill: "url(#colorSurplusIndividual)" })] }) })] })] }), _jsxs("div", { className: "bg-white rounded-2xl p-6 shadow", children: [_jsxs("div", { className: "font-bold text-lg mb-6 flex items-center gap-2", children: [_jsx(TrendingUp, { size: 20, className: "text-orange-500" }), "M\u00F3n \u0103n n\u1ED5i b\u1EADt"] }), _jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4", children: trendingMenus?.map((item, idx) => (_jsxs("div", { className: "flex flex-col items-center p-4 bg-gray-50 rounded-lg", children: [_jsx("img", { src: `${base_url_img}${item.mon_an.url_hinh}`, alt: item.mon_an.ten_mon_an, className: "w-20 h-20 object-cover rounded-lg mb-2 border" }), _jsxs("div", { className: "text-center", children: [_jsx("div", { className: "font-bold text-sm mb-1 text-gray-800", children: item.mon_an.ten_mon_an }), _jsx("div", { className: "text-xs text-gray-600 mb-2", children: Number(item.mon_an.gia).toLocaleString("vi-VN", {
                                                style: "currency",
                                                currency: "VND",
                                            }) }), _jsxs("div", { className: "inline-block px-3 py-1 bg-orange-100 text-orange-600 rounded-full text-xs font-semibold", children: ["\u0110\u00E3 b\u00E1n: ", item.total_sold] })] })] }, idx))) })] })] }));
}
