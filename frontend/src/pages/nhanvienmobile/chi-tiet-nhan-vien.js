import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Switch, CircularProgress, Snackbar, Alert } from "@mui/material";
import monAnNvApi from "@/api/mon-an-nv-api";
const STATUS_OPTIONS = {
    available: "Có sẵn",
    sold_out: "Hết món",
    preparing: "Đang chuẩn bị",
};
const STATUS_COLORS = {
    available: "bg-green-100 text-green-700 border-green-300",
    sold_out: "bg-red-100 text-red-600 border-red-300",
    preparing: "bg-yellow-100 text-yellow-700 border-yellow-300",
};
// Helper function to format price
const formatPrice = (price) => {
    return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
        minimumFractionDigits: 0,
    }).format(price);
};
const ChiTietNhanVien = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const [dish, setDish] = useState();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [updating, setUpdating] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [status, setStatus] = useState();
    useEffect(() => {
        const fetchDish = async () => {
            try {
                setLoading(true);
                const item = await monAnNvApi.layMonAnNVTheoId(Number(id)); // <-- trả MonAnNV
                setDish(item); // <-- set thẳng payload
            }
            catch (err) {
                setError(err instanceof Error ? err.message : "Có lỗi xảy ra");
            }
            finally {
                setLoading(false);
            }
        };
        if (id)
            fetchDish();
    }, [id]);
    const handleStatusChange = async (newStatus) => {
        if (!dish)
            return;
        try {
            setUpdating(true);
            await monAnNvApi.capNhatTrangThaiMonNV(dish.id_mon_an, newStatus); // <-- truyền id_mon_an
            setDish((prev) => (prev ? { ...prev, kha_dung: newStatus } : prev));
            setShowSuccess(true);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : "Không thể cập nhật trạng thái");
        }
        finally {
            setUpdating(false);
        }
    };
    if (loading) {
        return (_jsx("section", { className: "min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-orange-50 via-white to-yellow-50", children: _jsxs("div", { className: "flex flex-col items-center gap-6", children: [_jsx(CircularProgress, { size: 60, sx: { color: "#f97316" } }), _jsx("p", { className: "text-gray-600 text-xl", children: "\u0110ang t\u1EA3i th\u00F4ng tin m\u00F3n \u0103n..." })] }) }));
    }
    if (error || !dish) {
        return (_jsx("section", { className: "min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-orange-50 via-white to-yellow-50", children: _jsxs("div", { className: "w-full bg-white rounded-3xl shadow-2xl border-2 border-red-200 p-8 sm:p-12 flex flex-col items-center", children: [_jsxs("div", { className: "text-red-600 text-center mb-8", children: [_jsx("div", { className: "text-8xl mb-4", children: "\uD83D\uDE15" }), _jsx("h2", { className: "text-2xl sm:text-3xl font-bold mb-4", children: "C\u00F3 l\u1ED7i x\u1EA3y ra" }), _jsx("p", { className: "text-gray-600 text-lg", children: error || "Không tìm thấy món ăn" })] }), _jsx("button", { onClick: () => navigate(-1), className: "px-8 py-4 rounded-2xl bg-gradient-to-r from-gray-400 via-gray-500 to-gray-400 text-white font-bold hover:scale-105 transition text-xl shadow-lg", children: "Quay l\u1EA1i" })] }) }));
    }
    return (_jsxs("section", { className: "min-h-screen bg-gradient-to-br from-gray-50 via-white to-orange-50", children: [_jsxs("div", { className: "relative bg-gradient-to-r from-orange-500 to-red-500 py-6 px-4 lg:px-8", children: [_jsx("div", { className: "absolute inset-0 bg-black/10" }), _jsxs("div", { className: "relative max-w-7xl mx-auto flex items-center gap-4", children: [_jsx("button", { onClick: () => navigate(-1), className: "p-2 rounded-xl bg-white/20 backdrop-blur-sm text-white hover:bg-white/30 transition-all duration-300", children: _jsx("svg", { className: "w-6 h-6", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M15 19l-7-7 7-7" }) }) }), _jsxs("div", { children: [_jsx("h1", { className: "text-2xl lg:text-3xl font-bold text-white", children: "Chi ti\u1EBFt m\u00F3n \u0103n" }), _jsx("p", { className: "text-orange-100", children: "Th\u00F4ng tin v\u00E0 qu\u1EA3n l\u00FD m\u00F3n \u0103n" })] })] })] }), _jsx("div", { className: "max-w-7xl mx-auto px-4 lg:px-8 py-8", children: _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12", children: [_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "relative group", children: [_jsxs("div", { className: "aspect-[4/3] rounded-3xl overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200 shadow-2xl", children: [_jsx("img", { src: dish?.url_hinh, alt: dish?.ten_mon_an, className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-500", onError: (e) => {
                                                        const target = e.target;
                                                        target.src = "/logo.jpg";
                                                    } }), _jsx("div", { className: "absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" })] }), _jsxs("div", { className: "absolute -top-3 -right-3 bg-orange-500 text-white px-4 py-2 rounded-full font-bold shadow-lg border-4 border-white", children: ["#", dish.id_mon_an] }), _jsx("div", { className: "absolute top-4 left-4", children: _jsx("span", { className: `px-4 py-2 rounded-full text-sm font-bold shadow-lg backdrop-blur-sm border-2 ${dish.kha_dung === 1
                                                    ? "bg-green-100 text-green-700 border-green-300"
                                                    : "bg-red-100 text-red-700 border-red-300"}`, children: dish.kha_dung === 1 ? "Có sẵn" : "Hết món" }) })] }), _jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsx("div", { className: "bg-white rounded-2xl p-6 shadow-lg border border-gray-100", children: _jsxs("div", { className: "text-center", children: [_jsx("div", { className: "text-3xl mb-2", children: "\uD83D\uDCB0" }), _jsx("div", { className: "text-2xl font-bold text-orange-600", children: formatPrice(dish.gia) }), _jsx("div", { className: "text-sm text-gray-500", children: "Gi\u00E1 m\u00F3n \u0103n" })] }) }), _jsx("div", { className: "bg-white rounded-2xl p-6 shadow-lg border border-gray-100", children: _jsxs("div", { className: "text-center", children: [_jsx("div", { className: "text-3xl mb-2", children: "\uD83C\uDF7D\uFE0F" }), _jsx("div", { className: "text-sm text-gray-500", children: "Danh m\u1EE5c" }), _jsx("div", { className: "text-lg font-bold text-gray-800", children: dish.danh_muc?.ten_danh_muc || "Món ăn" })] }) })] })] }), _jsxs("div", { className: "space-y-8", children: [_jsx("div", { className: "bg-white rounded-3xl p-8 shadow-xl border border-gray-100", children: _jsx("div", { className: "text-center lg:text-left", children: _jsx("h1", { className: "text-3xl lg:text-4xl font-bold text-gray-900 mb-4 leading-tight", children: dish?.ten_mon_an }) }) }), _jsxs("div", { className: "bg-white rounded-3xl p-8 shadow-xl border border-gray-100", children: [_jsxs("h3", { className: "text-xl font-bold text-gray-900 mb-6 flex items-center gap-3", children: [_jsx("div", { className: "w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center", children: _jsx("svg", { className: "w-5 h-5 text-orange-600", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" }) }) }), "Qu\u1EA3n l\u00FD tr\u1EA1ng th\u00E1i"] }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center gap-4", children: [_jsx("span", { className: "text-gray-600 font-medium", children: "Tr\u1EA1ng th\u00E1i hi\u1EC7n t\u1EA1i:" }), _jsx(Switch, { checked: dish.kha_dung === 1, color: "success", onChange: (e) => handleStatusChange(e.target.checked ? 1 : 0), disabled: updating, size: "medium" })] }), _jsxs("div", { className: "flex items-center gap-3", children: [_jsx("span", { className: `px-4 py-2 rounded-full text-sm font-bold shadow-md border-2 ${dish.kha_dung === 1
                                                                ? "bg-green-100 text-green-700 border-green-300"
                                                                : "bg-red-100 text-red-700 border-red-300"}`, children: dish.kha_dung === 1 ? "Có sẵn" : "Hết món" }), updating && (_jsx(CircularProgress, { size: 24, sx: { color: "#f97316" } }))] })] })] }), _jsxs("div", { className: "bg-white rounded-3xl p-8 shadow-xl border border-gray-100", children: [_jsxs("h3", { className: "text-xl font-bold text-gray-900 mb-4 flex items-center gap-3", children: [_jsx("div", { className: "w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center", children: _jsx("svg", { className: "w-5 h-5 text-blue-600", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" }) }) }), "M\u00F4 t\u1EA3 m\u00F3n \u0103n"] }), _jsx("div", { className: "bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100", children: _jsx("p", { className: "text-gray-700 leading-relaxed text-lg", children: dish.mo_ta }) })] }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4", children: [_jsx("button", { onClick: () => navigate(-1), className: "group relative px-8 py-4 rounded-2xl bg-gradient-to-r from-gray-500 to-gray-600 text-white font-bold hover:from-gray-600 hover:to-gray-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105", children: _jsxs("span", { className: "flex items-center justify-center gap-2", children: [_jsx("svg", { className: "w-5 h-5 transition-transform group-hover:-translate-x-1", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M15 19l-7-7 7-7" }) }), "Quay l\u1EA1i"] }) }), _jsx("button", { onClick: () => window.location.reload(), className: "group relative px-8 py-4 rounded-2xl bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold hover:from-orange-600 hover:to-red-600 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105", children: _jsxs("span", { className: "flex items-center justify-center gap-2", children: [_jsx("svg", { className: "w-5 h-5 transition-transform group-hover:rotate-180", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" }) }), "L\u00E0m m\u1EDBi"] }) })] })] })] }) }), _jsx(Snackbar, { open: showSuccess, autoHideDuration: 3000, onClose: () => setShowSuccess(false), anchorOrigin: { vertical: "top", horizontal: "center" }, children: _jsx(Alert, { onClose: () => setShowSuccess(false), severity: "success", sx: { width: "100%" }, children: "C\u1EADp nh\u1EADt tr\u1EA1ng th\u00E1i th\u00E0nh c\u00F4ng!" }) }), _jsx(Snackbar, { open: !!error, autoHideDuration: 5000, onClose: () => setError(null), anchorOrigin: { vertical: "top", horizontal: "center" }, children: _jsx(Alert, { onClose: () => setError(null), severity: "error", sx: { width: "100%" }, children: error }) })] }));
};
export default ChiTietNhanVien;
