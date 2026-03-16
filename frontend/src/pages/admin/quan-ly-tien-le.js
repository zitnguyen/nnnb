import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import axiosClient from "@/config/axios";
const QuanLyTienLe = () => {
    const [smallChangeData, setSmallChangeData] = useState([]);
    const [statistics, setStatistics] = useState(null);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [filters, setFilters] = useState({
        ngay_bat_dau: "",
        ngay_ket_thuc: "",
        id_cua_hang: "",
    });
    // Load dữ liệu tiền thối nhỏ
    const loadSmallChangeData = async () => {
        setLoading(true);
        try {
            const params = {
                page: currentPage,
                per_page: 20,
                ...filters,
            };
            const response = await axiosClient.get("/tien-thoi-nho", { params });
            if (response.data.status === "success") {
                setSmallChangeData(response.data.data.data);
                setTotalPages(response.data.data.last_page);
            }
        }
        catch (error) {
            console.error("Lỗi load dữ liệu tiền thối nhỏ:", error);
            toast.error("Không thể tải dữ liệu tiền thối nhỏ");
        }
        finally {
            setLoading(false);
        }
    };
    // Load thống kê
    const loadStatistics = async () => {
        try {
            const params = { ...filters };
            const response = await axiosClient.get("/tien-thoi-nho/thong-ke", {
                params,
            });
            if (response.data.status === "success") {
                setStatistics(response.data.data.tong_quat);
            }
        }
        catch (error) {
            console.error("Lỗi load thống kê:", error);
        }
    };
    useEffect(() => {
        loadSmallChangeData();
        loadStatistics();
    }, [currentPage, filters]);
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND",
        }).format(amount);
    };
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleString("vi-VN");
    };
    const handleFilterChange = (key, value) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
        setCurrentPage(1);
    };
    const handlePageChange = (page) => {
        setCurrentPage(page);
    };
    return (_jsx("div", { className: "p-6 bg-gray-50 min-h-screen", children: _jsxs("div", { className: "max-w-7xl mx-auto", children: [_jsxs("div", { className: "mb-6", children: [_jsx("h1", { className: "text-3xl font-bold text-gray-900 mb-2", children: "Qu\u1EA3n l\u00FD Ti\u1EC1n th\u1ED1i nh\u1ECF" }), _jsx("p", { className: "text-gray-600", children: "Theo d\u00F5i v\u00E0 qu\u1EA3n l\u00FD c\u00E1c giao d\u1ECBch c\u00F3 ti\u1EC1n th\u1ED1i d\u01B0\u1EDBi 1000\u0111" })] }), statistics && (_jsxs(motion.div, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6", children: [_jsxs("div", { className: "bg-white p-4 rounded-lg shadow", children: [_jsx("div", { className: "text-sm text-gray-500", children: "T\u1ED5ng giao d\u1ECBch" }), _jsx("div", { className: "text-2xl font-bold text-blue-600", children: statistics.tong_so_giao_dich })] }), _jsxs("div", { className: "bg-white p-4 rounded-lg shadow", children: [_jsx("div", { className: "text-sm text-gray-500", children: "T\u1ED5ng ti\u1EC1n th\u1ED1i g\u1ED1c" }), _jsx("div", { className: "text-2xl font-bold text-green-600", children: formatCurrency(statistics.tong_tien_thoi_goc) })] }), _jsxs("div", { className: "bg-white p-4 rounded-lg shadow", children: [_jsx("div", { className: "text-sm text-gray-500", children: "T\u1ED5ng ti\u1EC1n th\u1ED1i th\u1EF1c t\u1EBF" }), _jsx("div", { className: "text-2xl font-bold text-orange-600", children: formatCurrency(statistics.tong_tien_thoi_thuc_te) })] }), _jsxs("div", { className: "bg-white p-4 rounded-lg shadow", children: [_jsx("div", { className: "text-sm text-gray-500", children: "T\u1ED5ng ti\u1EC1n kh\u00F4ng th\u1ED1i" }), _jsx("div", { className: "text-2xl font-bold text-red-600", children: formatCurrency(statistics.tong_tien_khong_thoi) })] }), _jsxs("div", { className: "bg-white p-4 rounded-lg shadow", children: [_jsx("div", { className: "text-sm text-gray-500", children: "Trung b\u00ECnh ti\u1EC1n th\u1ED1i" }), _jsx("div", { className: "text-2xl font-bold text-purple-600", children: formatCurrency(statistics.trung_binh_tien_thoi) })] })] })), _jsx("div", { className: "bg-white p-4 rounded-lg shadow mb-6", children: _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Ng\u00E0y b\u1EAFt \u0111\u1EA7u" }), _jsx("input", { type: "date", value: filters.ngay_bat_dau, onChange: (e) => handleFilterChange("ngay_bat_dau", e.target.value), className: "w-full border border-gray-300 rounded-md px-3 py-2" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Ng\u00E0y k\u1EBFt th\u00FAc" }), _jsx("input", { type: "date", value: filters.ngay_ket_thuc, onChange: (e) => handleFilterChange("ngay_ket_thuc", e.target.value), className: "w-full border border-gray-300 rounded-md px-3 py-2" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "C\u1EEDa h\u00E0ng" }), _jsx("input", { type: "text", placeholder: "ID c\u1EEDa h\u00E0ng", value: filters.id_cua_hang, onChange: (e) => handleFilterChange("id_cua_hang", e.target.value), className: "w-full border border-gray-300 rounded-md px-3 py-2" })] })] }) }), _jsxs("div", { className: "bg-white rounded-lg shadow overflow-hidden", children: [_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "min-w-full divide-y divide-gray-200", children: [_jsx("thead", { className: "bg-gray-50", children: _jsxs("tr", { children: [_jsx("th", { className: "px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider", children: "\u0110\u01A1n h\u00E0ng" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider", children: "B\u00E0n" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider", children: "Ti\u1EC1n th\u1ED1i g\u1ED1c" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider", children: "Ti\u1EC1n th\u1ED1i th\u1EF1c t\u1EBF" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider", children: "L\u00FD do" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider", children: "Ng\u01B0\u1EDDi x\u1EED l\u00FD" }), _jsx("th", { className: "px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider", children: "Th\u1EDDi gian" })] }) }), _jsx("tbody", { className: "bg-white divide-y divide-gray-200", children: loading ? (_jsx("tr", { children: _jsx("td", { colSpan: 7, className: "px-6 py-4 text-center", children: _jsx("div", { className: "animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto" }) }) })) : smallChangeData.length === 0 ? (_jsx("tr", { children: _jsx("td", { colSpan: 7, className: "px-6 py-4 text-center text-gray-500", children: "Kh\u00F4ng c\u00F3 d\u1EEF li\u1EC7u ti\u1EC1n th\u1ED1i nh\u1ECF" }) })) : (smallChangeData.map((item) => (_jsxs("tr", { className: "hover:bg-gray-50", children: [_jsxs("td", { className: "px-6 py-4 whitespace-nowrap", children: [_jsxs("div", { className: "text-sm font-medium text-gray-900", children: ["#", item.don_hang?.id_don_hang] }), _jsx("div", { className: "text-sm text-gray-500", children: formatCurrency(item.don_hang?.tong_tien || 0) })] }), _jsx("td", { className: "px-6 py-4 whitespace-nowrap", children: _jsx("div", { className: "text-sm text-gray-900", children: item.don_hang?.ban_an?.ten_ban || "N/A" }) }), _jsx("td", { className: "px-6 py-4 whitespace-nowrap", children: _jsx("div", { className: "text-sm font-medium text-red-600", children: formatCurrency(item.so_tien_thoi_goc) }) }), _jsx("td", { className: "px-6 py-4 whitespace-nowrap", children: _jsx("div", { className: "text-sm font-medium text-green-600", children: formatCurrency(item.so_tien_thoi_thuc_te) }) }), _jsx("td", { className: "px-6 py-4", children: _jsx("div", { className: "text-sm text-gray-900 max-w-xs truncate", children: item.ly_do }) }), _jsx("td", { className: "px-6 py-4 whitespace-nowrap", children: _jsx("div", { className: "text-sm text-gray-900", children: item.nguoi_xu_ly }) }), _jsx("td", { className: "px-6 py-4 whitespace-nowrap", children: _jsx("div", { className: "text-sm text-gray-500", children: formatDate(item.thoi_gian_xu_ly) }) })] }, item.id)))) })] }) }), totalPages > 1 && (_jsxs("div", { className: "bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6", children: [_jsxs("div", { className: "flex-1 flex justify-between sm:hidden", children: [_jsx("button", { onClick: () => handlePageChange(currentPage - 1), disabled: currentPage === 1, className: "relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50", children: "Tr\u01B0\u1EDBc" }), _jsx("button", { onClick: () => handlePageChange(currentPage + 1), disabled: currentPage === totalPages, className: "ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50", children: "Sau" })] }), _jsxs("div", { className: "hidden sm:flex-1 sm:flex sm:items-center sm:justify-between", children: [_jsx("div", { children: _jsxs("p", { className: "text-sm text-gray-700", children: ["Trang ", _jsx("span", { className: "font-medium", children: currentPage }), " c\u1EE7a", " ", _jsx("span", { className: "font-medium", children: totalPages })] }) }), _jsx("div", { children: _jsx("nav", { className: "relative z-0 inline-flex rounded-md shadow-sm -space-x-px", children: Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (_jsx("button", { onClick: () => handlePageChange(page), className: `relative inline-flex items-center px-4 py-2 border text-sm font-medium ${page === currentPage
                                                        ? "z-10 bg-blue-50 border-blue-500 text-blue-600"
                                                        : "bg-white border-gray-300 text-gray-500 hover:bg-gray-50"}`, children: page }, page))) }) })] })] }))] })] }) }));
};
export default QuanLyTienLe;
