import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Menu as MenuIcon, Category as CategoryIcon, ShoppingCart as ShoppingCartIcon, Hotel as HotelIcon, People as PeopleIcon, BarChart as BarChartIcon, ChevronLeft as ChevronLeftIcon, QrCode2 as QrCode2Icon, } from "@mui/icons-material";
import { Link, useLocation } from "react-router-dom";
import { useSearch } from "../../contexts/SearchContext";
import React from "react";
import { useAuth } from "@/contexts/AuthProvider";
const menuItems = [
    {
        icon: _jsx(ShoppingCartIcon, { fontSize: "small" }),
        label: "Đơn hàng",
        url: "/admin/don-hang",
        section: "donhang",
    },
    {
        icon: _jsx(MenuIcon, { fontSize: "small" }),
        label: "Menu",
        url: "/admin/menu",
        section: "menu",
    },
    {
        icon: _jsx(CategoryIcon, { fontSize: "small" }),
        label: "Danh mục",
        url: "/admin/quanlydanhmuc",
        section: "danhmuc",
    },
    {
        icon: _jsx(HotelIcon, { fontSize: "small" }),
        label: "Bàn ăn",
        url: "/admin/quanlybanan",
        section: "banan",
    },
    {
        icon: _jsx(QrCode2Icon, { fontSize: "small" }),
        label: "Link / QR đặt món",
        url: "/admin/link-dat-mon",
        section: "linkdatmon",
    },
    {
        icon: _jsx(PeopleIcon, { fontSize: "small" }),
        label: "Nhân viên",
        url: "/admin/staff",
        section: "staff",
    },
    {
        icon: _jsx(BarChartIcon, { fontSize: "small" }),
        label: "Thống kê",
        url: "/admin/thongke",
        section: "thongke",
    },
];
export default function ThanhBenQuanTri({ collapsed, setCollapsed, }) {
    const { setCurrentSection, setSearchQuery } = useSearch();
    const { user, isLoading } = useAuth();
    const location = useLocation();
    React.useEffect(() => {
        const found = menuItems.find((item) => location.pathname.startsWith(item.url));
        if (found) {
            setCurrentSection(found.section);
            setSearchQuery("");
        }
    }, [location.pathname]);
    return (_jsxs("aside", { className: `relative ${collapsed ? "w-20" : "w-60"} bg-white border-r-2 border-gray-300 text-gray-800 shadow-lg flex flex-col transition-all duration-300`, children: [_jsxs("div", { className: "p-4 flex items-center gap-2", children: [_jsx("div", { className: "w-10 h-10 rounded-full border flex items-center justify-center bg-gray-100 text-black", children: "\uD83D\uDC64" }), !collapsed && (_jsx("span", { className: "font-semibold text-lg", children: isLoading ? "Đang tải..." : user?.ho_ten || "Tài khoản" }))] }), _jsx("div", { title: collapsed ? "Mở menu" : "Thu gọn menu", className: `absolute top-1/2 -translate-y-1/2 right-[-12px] bg-white rounded-full shadow p-1 cursor-pointer border transition-transform duration-300 ${collapsed ? "rotate-180" : ""}`, onClick: () => setCollapsed(!collapsed), children: _jsx(ChevronLeftIcon, { className: "text-gray-600" }) }), _jsx("ul", { className: "mt-1", children: menuItems.map((item, idx) => {
                    const isActive = location.pathname.startsWith(item.url);
                    return (_jsxs(Link, { to: item.url, className: `flex items-center gap-3 px-4 py-3 cursor-pointer transition rounded-md mx-2 my-1 ${isActive
                            ? "bg-[#DE6604] text-white shadow-lg"
                            : "hover:bg-[#DE6604] hover:text-white hover:translate-x-2"}`, onClick: () => {
                            setCurrentSection(item.section);
                            setSearchQuery("");
                        }, children: [item.icon, !collapsed && (_jsx("span", { className: "text-sm font-medium", children: item.label }))] }, idx));
                }) })] }));
}
