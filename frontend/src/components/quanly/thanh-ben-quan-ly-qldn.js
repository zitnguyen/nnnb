import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link, useLocation } from "react-router-dom";
import { Storefront, Category, RestaurantMenu, People, BarChart, ChevronLeft as ChevronLeftIcon, } from "@mui/icons-material";
import { useAuth } from "@/contexts/AuthProvider";
const navItems = [
    {
        icon: _jsx(Storefront, { fontSize: "small" }),
        label: "Cửa hàng",
        url: "/quanlydoanhnghiep",
        section: "cuahang",
    },
    {
        icon: _jsx(Category, { fontSize: "small" }),
        label: "Danh mục",
        url: "/quanlydoanhnghiep/danh-muc",
        section: "danhmuc",
    },
    {
        icon: _jsx(RestaurantMenu, { fontSize: "small" }),
        label: "Món ăn",
        url: "/admin/mon-an",
        section: "monan",
    },
    {
        icon: _jsx(Category, { fontSize: "small" }),
        label: "Món kèm",
        url: "/quanlydoanhnghiep/mon-kem",
        section: "monkem",
    },
    {
        icon: _jsx(People, { fontSize: "small" }),
        label: "Nhân sự",
        url: "/quanlydoanhnghiep/nhan-su",
        section: "nhansu",
    },
    {
        icon: _jsx(BarChart, { fontSize: "small" }),
        label: "Thống kê",
        url: "/quanlydoanhnghiep/thong-ke",
        section: "thongke",
    },
];
const SidebarQLDN = ({ collapsed, setCollapsed, }) => {
    const { user, isLoading } = useAuth();
    const location = useLocation();
    return (_jsxs("aside", { className: `relative ${collapsed ? "w-20" : "w-60"} bg-white border-r-2 border-gray-300 text-gray-800 shadow-lg flex flex-col transition-all duration-300`, children: [_jsxs("div", { className: "p-4 flex items-center gap-2", children: [_jsx("div", { className: "w-10 h-10 rounded-full border flex items-center justify-center bg-gray-100 text-black", children: "\uD83D\uDC64" }), !collapsed && (_jsx("span", { className: "font-semibold text-lg", children: isLoading ? "Đang tải..." : user?.ho_ten || "Tài khoản" }))] }), _jsx("div", { title: collapsed ? "Mở menu" : "Thu gọn menu", className: `absolute top-1/2 -translate-y-1/2 right-[-12px] bg-white rounded-full shadow p-1 cursor-pointer border transition-transform duration-300 ${collapsed ? "rotate-180" : ""}`, onClick: () => setCollapsed(!collapsed), children: _jsx(ChevronLeftIcon, { className: "text-gray-600" }) }), _jsx("ul", { className: "mt-1", children: navItems.map((item, idx) => {
                    let isActive = false;
                    if (item.url === "/quanlydoanhnghiep") {
                        isActive =
                            location.pathname === "/quanlydoanhnghiep" ||
                                location.pathname === "/quanlydoanhnghiep/";
                    }
                    else {
                        isActive =
                            location.pathname === item.url ||
                                location.pathname.startsWith(item.url + "/");
                    }
                    return (_jsxs(Link, { to: item.url, className: `flex items-center gap-3 px-4 py-3 cursor-pointer transition rounded-md mx-2 my-1 ${isActive
                            ? "bg-[#DE6604] text-white shadow-lg"
                            : "hover:bg-[#DE6604] hover:text-white hover:translate-x-2"}`, children: [item.icon, !collapsed && (_jsx("span", { className: "text-sm font-medium", children: item.label }))] }, idx));
                }) })] }));
};
export default SidebarQLDN;
