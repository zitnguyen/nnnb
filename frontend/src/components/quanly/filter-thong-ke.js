import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ChevronDown, Calendar } from "lucide-react";
import { useState } from "react";
export default function FilterThongKe({ onDateChange, onCategoryChange, onPeriodChange, onApplyFilter, categories, selectedYear, onYearChange, years, }) {
    const [period, setPeriod] = useState("month");
    const [category, setCategory] = useState(0);
    const [fromDate, setFromDate] = useState(new Date(new Date().getFullYear(), 0, 1).toISOString().split("T")[0]);
    const [toDate, setToDate] = useState(new Date().toISOString().split("T")[0]);
    const handlePeriodChange = (newPeriod) => {
        setPeriod(newPeriod);
        onPeriodChange?.(newPeriod);
    };
    const handleCategoryChange = (newCategory) => {
        setCategory(newCategory);
        onCategoryChange?.(newCategory);
    };
    const handleDateChange = () => {
        onDateChange?.(fromDate, toDate);
        onApplyFilter?.(period, fromDate, toDate);
    };
    return (_jsxs("div", { className: "bg-white rounded-2xl p-6 shadow mb-6", children: [_jsx("div", { className: "flex items-center justify-between mb-4", children: _jsx("h3", { className: "text-lg font-bold text-gray-800", children: "B\u1ED9 l\u1ECDc" }) }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-5 gap-4", children: [_jsxs("div", { className: "flex flex-col gap-2", children: [_jsx("label", { className: "text-sm font-semibold text-gray-700", children: "Lo\u1EA1i th\u1EDDi gian" }), _jsxs("div", { className: "flex gap-2", children: [_jsx("button", { onClick: () => handlePeriodChange("day"), className: `flex-1 px-3 py-2 rounded-lg font-medium transition-all text-sm ${period === "day"
                                            ? "bg-orange-500 text-white"
                                            : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`, type: "button", children: "Ng\u00E0y" }), _jsx("button", { onClick: () => handlePeriodChange("month"), className: `flex-1 px-3 py-2 rounded-lg font-medium transition-all text-sm ${period === "month"
                                            ? "bg-orange-500 text-white"
                                            : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`, children: "Th\u00E1ng" }), _jsx("button", { onClick: () => handlePeriodChange("year"), className: `flex-1 px-3 py-2 rounded-lg font-medium transition-all text-sm ${period === "year"
                                            ? "bg-orange-500 text-white"
                                            : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`, children: "N\u0103m" })] })] }), _jsxs("div", { className: "flex flex-col gap-2", children: [_jsx("label", { className: "text-sm font-semibold text-gray-700", children: "T\u1EEB ng\u00E0y" }), _jsxs("div", { className: "relative", children: [_jsx(Calendar, { size: 16, className: "absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" }), _jsx("input", { type: "date", value: fromDate, onChange: (e) => setFromDate(e.target.value), className: "w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm" })] })] }), _jsxs("div", { className: "flex flex-col gap-2", children: [_jsx("label", { className: "text-sm font-semibold text-gray-700", children: "\u0110\u1EBFn ng\u00E0y" }), _jsxs("div", { className: "relative", children: [_jsx(Calendar, { size: 16, className: "absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" }), _jsx("input", { type: "date", value: toDate, onChange: (e) => setToDate(e.target.value), className: "w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm" })] })] }), _jsxs("div", { className: "flex flex-col gap-2", children: [_jsx("label", { className: "text-sm font-semibold text-gray-700", children: "Danh m\u1EE5c" }), _jsxs("div", { className: "relative", children: [_jsxs("select", { value: category, onChange: (e) => handleCategoryChange(Number(e.target.value)), className: "appearance-none w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-500", children: [_jsx("option", { value: 0, children: "T\u1EA5t c\u1EA3" }), categories.map((cat) => (_jsx("option", { value: cat.id_danh_muc, children: cat.ten_danh_muc }, cat.id_danh_muc)))] }), _jsx(ChevronDown, { size: 16, className: "absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" })] })] }), _jsxs("div", { className: "flex flex-col gap-2", children: [_jsx("label", { className: "text-sm font-semibold text-gray-700", children: "N\u0103m" }), _jsxs("div", { className: "relative", children: [_jsx("select", { value: selectedYear || new Date().getFullYear(), onChange: (e) => onYearChange?.(e.target.value), className: "appearance-none w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-500", children: years.map((year) => (_jsx("option", { value: year, children: year }, year))) }), _jsx(ChevronDown, { size: 16, className: "absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" })] })] })] }), _jsx("div", { className: "flex justify-end mt-4", children: _jsx("button", { onClick: handleDateChange, className: "px-6 py-2 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 transition-all shadow", children: "\u00C1p d\u1EE5ng" }) })] }));
}
