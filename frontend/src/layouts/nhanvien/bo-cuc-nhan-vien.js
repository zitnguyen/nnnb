import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// BoCucNhanVien.tsx
import { useState } from "react";
import Footer from "@/components/Footer";
import { Snackbar } from "@mui/material";
import { Link, Outlet, useLocation } from "react-router-dom";
import AdminHeader from "@/components/admin/tieu-de-quan-tri";
import { SearchProvider } from "@/contexts/SearchContext";
const NAV_ITEMS = [
    { path: "/nhanvien/don-hang", label: "Đơn hàng", icon: _jsx("span", { children: "\uD83D\uDCCB" }) },
    { path: "/nhanvien/menu", label: "Món ăn", icon: _jsx("span", { children: "\uD83C\uDF7D\uFE0F" }) },
    { path: "/nhanvien/ban-an", label: "Bàn ăn", icon: _jsx("span", { children: "\uD83D\uDFEA" }) },
];
const BoCucNhanVien = () => {
    const [menuOpen, setMenuOpen] = useState(false); // mobile
    const [logoutModalOpen, setLogoutModalOpen] = useState(false);
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    // NEW: thu gọn sidebar desktop (nhớ vào localStorage)
    const [collapsed, setCollapsed] = useState(() => {
        return localStorage.getItem("nv_sidebar_collapsed") === "1";
    });
    const toggleCollapsed = () => {
        setCollapsed((v) => {
            const next = !v;
            localStorage.setItem("nv_sidebar_collapsed", next ? "1" : "0");
            return next;
        });
    };
    const location = useLocation();
    const isActive = (path) => location.pathname === path;
    const getBtnClass = (active) => [
        "w-full text-left px-4 py-3 rounded-lg font-medium transition-all duration-200",
        "flex items-center gap-3",
        active
            ? "bg-orange-50 border-orange-200 border text-orange-600 shadow-sm"
            : "hover:bg-orange-50 hover:border-orange-200 border border-transparent text-gray-700 hover:text-orange-600 hover:shadow-sm",
    ].join(" ");
    // margin-left cho header + main khi thu gọn/mở rộng
    const mlClass = collapsed ? "lg:ml-16" : "lg:ml-56";
    const handleLogout = () => {
        localStorage.removeItem("access_token");
        localStorage.removeItem("user");
        window.location.href = "/login";
    };
    return (_jsx(SearchProvider, { children: _jsxs("div", { className: "bg-gray-100 min-h-screen flex flex-col", children: [_jsx("aside", { className: [
                        "hidden lg:flex fixed top-0 left-0 h-full bg-white shadow-lg z-50 border-r border-gray-200",
                        "transition-all duration-300",
                        collapsed ? "w-16" : "w-56",
                    ].join(" "), children: _jsxs("div", { className: "relative flex flex-col h-full w-full", children: [_jsxs("div", { className: "flex items-center h-16 px-4 border-b border-gray-100 bg-gradient-to-r from-orange-50 to-orange-100", children: [_jsx("img", { src: "/logo.jpg", alt: "logo", className: "h-8 w-8 rounded-full border-2 border-orange-300 shadow-md" }), !collapsed && (_jsx("div", { className: "ml-2", children: _jsx("h2", { className: "font-bold text-orange-600 text-sm", children: "T3 Restaurant" }) }))] }), _jsx("nav", { className: "flex-1 px-2 py-6 space-y-2", children: NAV_ITEMS.map((it) => {
                                    const active = isActive(it.path);
                                    return (_jsx(Link, { to: it.path, title: collapsed ? it.label : undefined, children: _jsxs("button", { className: getBtnClass(active), children: [_jsx("span", { className: "text-base", children: it.icon }), _jsx("span", { className: collapsed ? "hidden" : "block", children: it.label })] }) }, it.path));
                                }) }), _jsx("div", { className: "px-4 py-4 border-t border-gray-100 bg-gray-50", children: !collapsed && (_jsx("p", { className: "text-xs text-gray-400 text-center", children: "\u00A9 2025 T3 Restaurant" })) }), _jsx("button", { onClick: toggleCollapsed, "aria-label": collapsed ? "Mở rộng menu" : "Thu gọn menu", className: "hidden lg:flex items-center justify-center absolute top-1/2 -right-3 translate-y-[-50%]\r\n                         h-8 w-8 rounded-full bg-white border border-black-300 shadow-sm hover:shadow\r\n                         text-gray-600", children: collapsed ? "›" : "‹" })] }) }), _jsx("div", { className: `fixed inset-0 z-40 bg-black/30 transition lg:hidden ${menuOpen ? "" : "pointer-events-none opacity-0"}`, onClick: () => setMenuOpen(false) }), _jsx("aside", { className: `fixed top-0 left-0 h-full w-56 bg-white shadow-xl z-50 transform transition-transform duration-300 lg:hidden ${menuOpen ? "translate-x-0" : "-translate-x-full"}`, children: _jsxs("div", { className: "flex flex-col h-full", children: [_jsxs("div", { className: "flex items-center justify-between px-4 py-4 border-b border-gray-100 bg-gradient-to-r from-orange-50 to-orange-100", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("img", { src: "/logo.jpg", alt: "logo", className: "h-8 w-8 rounded-full border-2 border-orange-300 shadow-md" }), _jsx("span", { className: "font-bold text-orange-600 text-lg", children: "T3 Restaurant" })] }), _jsx("button", { className: "text-gray-500 text-2xl font-bold hover:text-orange-600 transition-colors", onClick: () => setMenuOpen(false), children: "\u00D7" })] }), _jsx("nav", { className: "flex-1 px-4 py-4 space-y-2", children: NAV_ITEMS.map((it) => {
                                    const active = isActive(it.path);
                                    return (_jsx(Link, { to: it.path, onClick: () => setMenuOpen(false), children: _jsxs("button", { className: getBtnClass(active), children: [_jsx("span", { className: "text-base", children: it.icon }), _jsx("span", { children: it.label })] }) }, it.path));
                                }) }), _jsx("div", { className: "px-4 py-4 border-t border-gray-100 bg-gray-50", children: _jsx("p", { className: "text-xs text-gray-400 text-center", children: "\u00A9 2025 T3 Restaurant" }) })] }) }), _jsx("div", { className: `sticky top-0 z-30 ${mlClass}`, children: _jsx(AdminHeader, {}) }), _jsx("main", { className: `px-1 py-1 md:px-8 ${mlClass}`, children: _jsx(Outlet, {}) }), logoutModalOpen && (_jsxs("div", { className: "fixed inset-0 z-50 flex items-center justify-center", children: [_jsx("div", { className: "absolute inset-0 bg-black/50", onClick: () => setLogoutModalOpen(false) }), _jsx("div", { className: "relative bg-white rounded-xl shadow-2xl max-w-md w-full mx-4 p-6", children: _jsxs("div", { className: "text-center space-y-4", children: [_jsx("div", { className: "flex justify-center", children: _jsx("div", { className: "w-16 h-16 bg-red-100 rounded-full flex items-center justify-center", children: _jsx("span", { className: "text-3xl", children: "\u26A0\uFE0F" }) }) }), _jsx("h3", { className: "text-xl font-semibold text-gray-900", children: "X\u00E1c nh\u1EADn \u0111\u0103ng xu\u1EA5t" }), _jsx("p", { className: "text-gray-600", children: "B\u1EA1n c\u00F3 ch\u1EAFc ch\u1EAFn mu\u1ED1n \u0111\u0103ng xu\u1EA5t kh\u1ECFi h\u1EC7 th\u1ED1ng kh\u00F4ng?" }), _jsxs("div", { className: "flex space-x-3 pt-4", children: [_jsx("button", { onClick: () => setLogoutModalOpen(false), className: "flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50", children: "H\u1EE7y" }), _jsx("button", { onClick: handleLogout, className: "flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600", children: "\u0110\u0103ng xu\u1EA5t" })] })] }) })] })), _jsx(Snackbar, { open: snackbarOpen, autoHideDuration: 2000, onClose: () => setSnackbarOpen(false), message: "\u0110\u00E3 c\u1EADp nh\u1EADt tr\u1EA1ng th\u00E1i m\u00F3n \u0103n!", anchorOrigin: { vertical: "bottom", horizontal: "center" } }), _jsx(Footer, {})] }) }));
};
export default BoCucNhanVien;
