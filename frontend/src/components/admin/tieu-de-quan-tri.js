import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import SearchIcon from "@mui/icons-material/Search";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import AccountMenu from "../chung/danh-sach-tha-xuong";
import { useRef, useState } from "react";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthProvider";
import { useSearch } from "../../contexts/SearchContext";
import { useDebounce } from "use-debounce";
import { Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button, } from "@mui/material";
import axiosInstance from "../../config/axios";
// Ẩn icon thông báo/cài đặt/trợ giúp tạm thời
const SHOW_HEADER_ICONS = false;
const roleLabelById = {
    // 1: "Nhân viên",
    // 2: "Quản trị",
    // 3: "Thu ngân",
    // 4: "Quản lý doanh nghiệp",
    1: "Quản lý",
    2: "Nhân viên phục vụ",
    3: "Thu ngân",
    4: "Đầu bếp",
    5: "Phụ bếp",
    6: "Doanh nghiệp",
};
export default function TieuDeQuanTri() {
    const [menuOpen, setMenuOpen] = useState(false);
    const { searchQuery, setSearchQuery, currentSection } = useSearch();
    const menuRef = useRef(null);
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [debouncedQuery] = useDebounce(searchQuery, 400);
    const [changePwdOpen, setChangePwdOpen] = useState(false);
    const [currentPwd, setCurrentPwd] = useState("");
    const [newPwd, setNewPwd] = useState("");
    const [confirmPwd, setConfirmPwd] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);
    const dangXuat = async () => {
        try {
            await logout();
            toast.success("Đăng xuất thành công!");
            navigate("/login");
        }
        catch (err) {
            console.error("Đăng xuất thất bại:", err);
            toast.error("Đăng xuất thất bại!");
        }
    };
    const openChangePassword = () => {
        setMenuOpen(false);
        setChangePwdOpen(true);
    };
    const resetChangePwdForm = () => {
        setCurrentPwd("");
        setNewPwd("");
        setConfirmPwd("");
        setSubmitting(false);
    };
    const handleSubmitChangePassword = async () => {
        if (!currentPwd || !newPwd || !confirmPwd) {
            toast.error("Vui lòng nhập đầy đủ thông tin");
            return;
        }
        if (newPwd.length < 6) {
            toast.error("Mật khẩu mới phải có ít nhất 6 ký tự");
            return;
        }
        if (newPwd !== confirmPwd) {
            toast.error("Xác nhận mật khẩu không trùng khớp");
            return;
        }
        try {
            setSubmitting(true);
            const res = await axiosInstance.post("/post-doi-mat-khau", {
                current_password: currentPwd,
                new_password: newPwd,
                new_password_confirmation: confirmPwd,
            });
            toast.success(res?.data?.message || "Đổi mật khẩu thành công");
            setChangePwdOpen(false);
            resetChangePwdForm();
        }
        catch (err) {
            const msg = err?.response?.data?.message || "Đổi mật khẩu thất bại";
            toast.error(msg);
        }
        finally {
            setSubmitting(false);
        }
    };
    const sectionToPlaceholder = {
        danhmuc: "Tìm danh mục...",
        donhang: "Tìm đơn hàng...",
        menu: "Tìm món ăn...",
        banan: "Tìm bàn ăn...",
        staff: "Tìm nhân viên...",
        thongke: "Tìm kiếm...",
    };
    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
    };
    const handleSearchIconClick = () => {
        setSearchQuery(searchQuery.trim());
    };
    return (_jsxs("header", { className: "flex items-center px-6 bg-[#DE6604] h-20 shadow", children: [_jsx("div", { className: "flex-1 flex items-center min-w-0", children: _jsxs("div", { className: "flex items-center bg-white rounded-full px-4 py-2.5 shadow w-full max-w-lg min-w-0", children: [_jsx(SearchIcon, { className: "text-gray-500 cursor-pointer", fontSize: "medium", onClick: handleSearchIconClick, "aria-label": "T\u00ECm ki\u1EBFm" }), _jsx("input", { type: "text", placeholder: sectionToPlaceholder[currentSection] || "Tìm kiếm...", className: "outline-none ml-3 text-base leading-6 text-gray-900 flex-1 bg-transparent min-w-0 placeholder:text-gray-400", value: searchQuery, onChange: handleSearchChange })] }) }), _jsxs("div", { className: "flex items-center text-black gap-4 ml-6 flex-shrink-0", children: [SHOW_HEADER_ICONS && _jsx("div", {}), _jsxs("div", { className: "flex items-center gap-3 relative", ref: menuRef, children: [_jsxs("button", { onClick: () => setMenuOpen(!menuOpen), className: "flex items-center gap-3 rounded-full px-5 py-2 bg-white text-black font-semibold shadow hover:bg-gray-100 transition", "aria-haspopup": "menu", "aria-expanded": menuOpen, children: [_jsx(AccountCircleIcon, { fontSize: "large" }), _jsxs("div", { className: "flex flex-col items-start text-left leading-tight", children: [_jsx("span", { className: "text-base", children: user?.ho_ten || user?.email || "Người dùng" }), _jsx("span", { className: "text-sm font-bold text-[#DE6604]", children: roleLabelById[user?.id_vai_tro || 0] ||
                                                    "Không rõ vai trò" })] }), _jsx(ArrowDropDownIcon, { fontSize: "large" })] }), _jsx(AccountMenu, { open: menuOpen, anchorRef: menuRef, onProfileClick: () => toast.info("Chức năng đang phát triển!"), onSettingsClick: () => toast.info("Chức năng đang phát triển!"), onChangePasswordClick: openChangePassword, onLanguageClick: () => toast.info("Chức năng đang phát triển!"), onLogoutClick: () => {
                                    setMenuOpen(false);
                                    setConfirmLogoutOpen(true);
                                } })] })] }), _jsxs(Dialog, { open: changePwdOpen, onClose: () => {
                    setChangePwdOpen(false);
                    resetChangePwdForm();
                }, fullWidth: true, maxWidth: "xs", children: [_jsx(DialogTitle, { sx: { fontSize: 18, fontWeight: 700 }, children: "\u0110\u1ED5i m\u1EADt kh\u1EA9u" }), _jsx(DialogContent, { children: _jsxs("div", { className: "flex flex-col gap-3 mt-2", children: [_jsx(TextField, { type: "password", label: "M\u1EADt kh\u1EA9u hi\u1EC7n t\u1EA1i", value: currentPwd, onChange: (e) => setCurrentPwd(e.target.value), fullWidth: true, size: "medium" }), _jsx(TextField, { type: "password", label: "M\u1EADt kh\u1EA9u m\u1EDBi", value: newPwd, onChange: (e) => setNewPwd(e.target.value), fullWidth: true, size: "medium" }), _jsx(TextField, { type: "password", label: "X\u00E1c nh\u1EADn m\u1EADt kh\u1EA9u m\u1EDBi", value: confirmPwd, onChange: (e) => setConfirmPwd(e.target.value), fullWidth: true, size: "medium" })] }) }), _jsxs(DialogActions, { sx: { px: 3, pb: 2 }, children: [_jsx(Button, { size: "large", onClick: () => {
                                    setChangePwdOpen(false);
                                    resetChangePwdForm();
                                }, children: "H\u1EE7y" }), _jsx(Button, { size: "large", variant: "contained", onClick: handleSubmitChangePassword, disabled: submitting, sx: { fontWeight: 700 }, children: "L\u01B0u" })] })] }), _jsxs(Dialog, { open: confirmLogoutOpen, onClose: () => setConfirmLogoutOpen(false), fullWidth: true, maxWidth: "xs", PaperProps: { style: { borderRadius: 16, padding: "8px" } }, children: [_jsx(DialogTitle, { sx: { textAlign: "center", paddingBottom: 0 }, children: _jsxs("div", { className: "flex flex-col items-center gap-2", children: [_jsx("svg", { xmlns: "http://www.w3.org/2000/svg", className: "w-14 h-14 text-[#DE6604]", fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", strokeWidth: 2, children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" }) }), _jsx("span", { className: "text-xl font-bold text-gray-800", children: "X\u00E1c nh\u1EADn \u0111\u0103ng xu\u1EA5t" })] }) }), _jsx(DialogContent, { sx: { textAlign: "center", color: "#555", fontSize: "1.05rem" }, children: "B\u1EA1n c\u00F3 ch\u1EAFc ch\u1EAFn mu\u1ED1n \u0111\u0103ng xu\u1EA5t kh\u1ECFi h\u1EC7 th\u1ED1ng?" }), _jsxs(DialogActions, { sx: { justifyContent: "center", gap: 2, paddingBottom: 2 }, children: [_jsx(Button, { size: "large", onClick: () => setConfirmLogoutOpen(false), variant: "outlined", sx: {
                                    borderColor: "#DE6604",
                                    color: "#DE6604",
                                    borderRadius: "24px",
                                    px: 3.5,
                                    "&:hover": {
                                        borderColor: "#DE6604",
                                        backgroundColor: "rgba(222,102,4,0.08)",
                                    },
                                }, children: "H\u1EE7y" }), _jsx(Button, { size: "large", variant: "contained", sx: {
                                    backgroundColor: "#DE6604",
                                    borderRadius: "24px",
                                    px: 3.5,
                                    fontWeight: 700,
                                    "&:hover": { backgroundColor: "#c85503" },
                                }, onClick: () => {
                                    setConfirmLogoutOpen(false);
                                    dangXuat();
                                }, children: "\u0110\u0103ng xu\u1EA5t" })] })] })] }));
}
