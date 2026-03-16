import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { Card, CardContent, Typography, Select, MenuItem, InputLabel, FormControl, Box, TextField } from "@mui/material";
import Grid from "@mui/material/Grid";
import { FaMoneyBillWave, FaShoppingCart, FaStore } from "react-icons/fa";
const stores = [
    { id: 1, name: "Cửa hàng A" },
    { id: 2, name: "Cửa hàng B" },
    { id: 3, name: "Cửa hàng C" },
];
const trendingMenus = [
    {
        name: "Medium Spicy Spaghetti Italiano",
        price: "$5.6",
        orders: 89,
        img: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=64&q=80"
    },
    {
        name: "Watermelon juice with ice",
        price: "$5.6",
        orders: 89,
        img: "https://images.unsplash.com/photo-1464306076886-debede6bbf09?auto=format&fit=crop&w=64&q=80"
    },
    {
        name: "Chicken curry special with cucumber",
        price: "$5.6",
        orders: 89,
        img: "https://images.unsplash.com/photo-1519864600265-abb23847ef2c?auto=format&fit=crop&w=64&q=80"
    },
    {
        name: "Italiano Pizza With Garlic",
        price: "$5.6",
        orders: 89,
        img: "https://images.unsplash.com/photo-1542281286-9e0a16bb7366?auto=format&fit=crop&w=64&q=80"
    },
    {
        name: "Tuna Soup spinach with himalaya salt",
        price: "$5.6",
        orders: 89,
        img: "https://images.unsplash.com/photo-1523987355523-c7b5b0723c6a?auto=format&fit=crop&w=64&q=80"
    },
];
export default function ThongKeDonHang() {
    const [storeFilter, setStoreFilter] = useState("");
    const [filterType, setFilterType] = useState("month");
    const [dateRange, setDateRange] = useState({ from: "2025-10-01", to: "2025-10-13" });
    // Dữ liệu cứng demo, thay đổi theo filter
    const stats = {
        revenue: filterType === "day" ? 12000000 : filterType === "month" ? 320000000 : 4200000000,
        orders: filterType === "day" ? 120 : filterType === "month" ? 3200 : 42000,
        success: filterType === "day" ? 110 : filterType === "month" ? 3000 : 40000,
        cancel: filterType === "day" ? 10 : filterType === "month" ? 200 : 1500,
        bestStore: stores[1].name,
        worstStore: stores[2].name,
    };
    // Dữ liệu cứng cho biểu đồ doanh thu
    const chartLabels = filterType === "day"
        ? ["0h", "4h", "8h", "12h", "16h", "20h", "24h"]
        : filterType === "month"
            ? ["Tuần 1", "Tuần 2", "Tuần 3", "Tuần 4"]
            : ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const chartData = {
        labels: chartLabels,
        datasets: [
            {
                label: "Income",
                data: filterType === "day"
                    ? [1, 2, 3, 4, 3, 2, 1].map(x => x * 2000000)
                    : filterType === "month"
                        ? [8, 10, 6, 8].map(x => x * 40000000)
                        : [400, 600, 1000, 700, 800, 900, 600, 800, 1000, 900, 1100, 1200].map(x => x * 1000),
                fill: true,
                backgroundColor: "rgba(255,99,132,0.2)",
                borderColor: "#ff5e62",
                tension: 0.4,
            },
        ],
    };
    return (_jsxs("div", { className: "p-6 bg-white min-h-screen", children: [_jsx("h2", { className: "text-2xl font-bold mb-6", children: "Th\u1ED1ng k\u00EA" }), _jsxs(Box, { className: "flex flex-col md:flex-row gap-4 mb-6 items-center", children: [_jsxs(FormControl, { size: "small", sx: { minWidth: 180 }, children: [_jsx(InputLabel, { id: "store-filter-label", children: "C\u1EEDa h\u00E0ng" }), _jsxs(Select, { labelId: "store-filter-label", value: storeFilter, label: "C\u1EEDa h\u00E0ng", onChange: e => setStoreFilter(e.target.value), displayEmpty: true, children: [_jsx(MenuItem, { value: "", children: "T\u1EA5t c\u1EA3 c\u1EEDa h\u00E0ng" }), stores.map(s => (_jsx(MenuItem, { value: s.id, children: s.name }, s.id)))] })] }), _jsxs(FormControl, { size: "small", sx: { minWidth: 140 }, children: [_jsx(InputLabel, { id: "filter-type-label", children: "Ki\u1EC3u l\u1ECDc" }), _jsxs(Select, { labelId: "filter-type-label", value: filterType, label: "Ki\u1EC3u l\u1ECDc", onChange: e => setFilterType(e.target.value), children: [_jsx(MenuItem, { value: "day", children: "Ng\u00E0y" }), _jsx(MenuItem, { value: "month", children: "Th\u00E1ng" }), _jsx(MenuItem, { value: "year", children: "N\u0103m" })] })] }), _jsx(TextField, { type: "date", size: "small", label: "T\u1EEB ng\u00E0y", value: dateRange.from, onChange: e => setDateRange({ ...dateRange, from: e.target.value }), InputLabelProps: { shrink: true } }), _jsx(TextField, { type: "date", size: "small", label: "\u0110\u1EBFn ng\u00E0y", value: dateRange.to, onChange: e => setDateRange({ ...dateRange, to: e.target.value }), InputLabelProps: { shrink: true } })] }), _jsxs(Grid, { container: true, spacing: 3, className: "mb-6", children: [_jsx(Grid, { item: true, xs: 12, md: 4, children: _jsxs(Box, { className: "rounded-xl shadow-lg p-5 bg-gradient-to-tr from-pink-400 to-orange-300 text-white flex flex-col items-center", children: [_jsx(FaMoneyBillWave, { size: 32, className: "mb-2" }), _jsxs(Typography, { variant: "h5", className: "font-bold", children: [stats.revenue.toLocaleString(), " \u0111"] }), _jsx(Typography, { variant: "body2", children: "Doanh thu" })] }) }), _jsx(Grid, { item: true, xs: 12, md: 4, children: _jsxs(Box, { className: "rounded-xl shadow-lg p-5 bg-gradient-to-tr from-blue-400 to-purple-300 text-white flex flex-col items-center", children: [_jsx(FaShoppingCart, { size: 32, className: "mb-2" }), _jsx(Typography, { variant: "h5", className: "font-bold", children: stats.orders }), _jsx(Typography, { variant: "body2", children: "T\u1ED5ng s\u1ED1 \u0111\u01A1n h\u00E0ng" }), _jsxs(Box, { className: "flex gap-2 mt-2", children: [_jsxs("span", { className: "bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs", children: ["Th\u00E0nh c\u00F4ng: ", stats.success] }), _jsxs("span", { className: "bg-red-100 text-red-700 px-2 py-1 rounded-full text-xs", children: ["H\u1EE7y: ", stats.cancel] })] })] }) }), _jsx(Grid, { item: true, xs: 12, md: 4, children: _jsxs(Box, { className: "rounded-xl shadow-lg p-5 bg-gradient-to-tr from-yellow-400 to-orange-300 text-white flex flex-col items-center", children: [_jsx(FaStore, { size: 32, className: "mb-2" }), _jsx(Typography, { variant: "body2", children: "C\u1EEDa h\u00E0ng doanh thu cao nh\u1EA5t" }), _jsx(Typography, { variant: "h6", className: "font-bold", children: stats.bestStore }), _jsx(Typography, { variant: "body2", className: "mt-2", children: "C\u1EEDa h\u00E0ng doanh thu th\u1EA5p nh\u1EA5t" }), _jsx(Typography, { variant: "h6", className: "font-bold", children: stats.worstStore })] }) })] }), _jsx(Card, { className: "rounded-xl shadow-md mb-8", children: _jsxs(CardContent, { children: [_jsxs("div", { className: "flex justify-between items-center mb-2", children: [_jsx(Typography, { variant: "h6", className: "font-bold", children: "Bi\u1EC3u \u0111\u1ED3 doanh thu" }), _jsx("span", { className: "text-sm text-gray-500", children: filterType === "day" ? "Theo ngày" : filterType === "month" ? "Theo tháng" : "Theo năm" })] }), _jsxs("div", { className: "bg-white rounded-lg p-2", children: [_jsxs(Typography, { variant: "h4", color: "primary", children: [stats.revenue.toLocaleString(), " \u0111"] }), _jsx("img", { src: "https://i.imgur.com/1Q9Z1ZB.png", alt: "chart", className: "w-full h-40 object-contain" }), _jsx("div", { className: "flex gap-2 mt-2 justify-center", children: chartLabels.map(label => (_jsx("span", { className: "px-2 py-1 rounded bg-gray-100 text-gray-600 text-xs font-semibold", children: label }, label))) })] })] }) })] }));
}
