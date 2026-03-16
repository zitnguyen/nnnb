import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import AccountMenu from "@/components/chung/danh-sach-tha-xuong";
import { useRef, useState } from "react";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthProvider";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import SettingsIcon from "@mui/icons-material/Settings";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
const headerIcons = [
    NotificationsNoneIcon,
    SettingsIcon,
    HelpOutlineIcon,
];
export default function TieuDeQuanLy() {
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef(null);
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);
    const dangXuat = async () => {
        try {
            await logout();
            toast.success("Đăng xuất thành công!");
            navigate("/login");
        }
        catch (err) {
            toast.error("Đăng xuất thất bại!");
        }
    };
    return (_jsxs("header", { className: "flex items-center px-6 bg-[#DE6604] h-16 shadow", children: [_jsx("div", { className: "text-sm opacity-80 font-semibold select-none flex-1" }), _jsxs("div", { className: "flex items-center text-black gap-3 ml-6 flex-shrink-0", children: [headerIcons.map((Icon, idx) => (_jsx("div", { className: "p-2 rounded-full cursor-pointer text-black hover:bg-white hover:text-[#DE6604] hover:-translate-y-1 hover:shadow-lg transition-transform transition-shadow duration-200", children: _jsx(Icon, { fontSize: "small" }) }, idx))), _jsxs("div", { className: "flex items-center gap-2 relative", ref: menuRef, children: [_jsxs("button", { onClick: () => setMenuOpen(!menuOpen), className: "flex items-center gap-2 rounded-full px-4 py-1 bg-white text-black font-semibold shadow hover:bg-gray-200 hover:text-white transition", children: [_jsx(AccountCircleIcon, {}), _jsxs("div", { className: "flex flex-col items-start", children: [_jsx("span", { children: user?.ho_ten || user?.email || "Người dùng" }), _jsx("span", { className: "text-lg font-bold text-[#DE6604]", children: "Qu\u1EA3n tr\u1ECB" })] }), _jsx(ArrowDropDownIcon, {})] }), _jsx(AccountMenu, { open: menuOpen, anchorRef: menuRef, onProfileClick: () => toast.info("Chức năng đang phát triển!"), onSettingsClick: () => toast.info("Chức năng đang phát triển!"), onChangePasswordClick: () => toast.info("Chức năng đang phát triển!"), onLanguageClick: () => toast.info("Chức năng đang phát triển!"), onLogoutClick: () => {
                                    setMenuOpen(false);
                                    setConfirmLogoutOpen(true);
                                } })] })] })] }));
}
