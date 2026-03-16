import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import SearchIcon from "@mui/icons-material/Search";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import RoomIcon from "@mui/icons-material/Room";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import AccountMenu from "../../chung/danh-sach-tha-xuong";
import CaiDatHopThoai from "./cai-dat-hop-thoai";
import CuaSoDoiMatKhau from "../../chung/cua-so-doi-mat-khau";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../../../contexts/AuthProvider";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, } from "@mui/material";
const TieuDeThanhToan = ({ searchTerm, setSearchTerm, menuOpen, setMenuOpen, menuRef, }) => {
    const [openCaiDatHopThoai, setOpenCaiDatHopThoai] = React.useState(false);
    const [openCuaSoDoiMatKhau, setOpenCuaSoDoiMatKhau] = React.useState(false);
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [confirmLogoutOpen, setConfirmLogoutOpen] = React.useState(false);
    const dangXuat = async () => {
        try {
            await logout();
            toast.success("Đăng xuất thành công!");
            navigate("/login");
        }
        catch (err) {
            console.log("Logout error:", err);
            toast.error("Đăng xuất thất bại!");
        }
    };
    const doiMatKhau = async (oldPass, newPass, onSuccess) => {
        try {
            toast.success("Đổi mật khẩu thành công!");
            onSuccess();
        }
        catch (err) {
            toast.error("Có lỗi khi đổi mật khẩu!");
        }
    };
    const handleSettingsClick = () => {
        setOpenCaiDatHopThoai(true);
        setMenuOpen(false);
    };
    return (_jsxs("div", { className: "flex items-center justify-between bg-[#DE6604] px-8 py-4 h-16 shadow-md relative", children: [_jsxs("div", { className: "flex items-center bg-white rounded-full px-4 py-2 w-80 shadow-sm border border-gray-200", children: [_jsx(SearchIcon, { className: "text-gray-400 mr-2" }), _jsx("input", { className: "bg-transparent outline-none text-base flex-1", placeholder: "T\u00ECm h\u00E0ng h\u00F3a", value: searchTerm, onChange: (e) => setSearchTerm(e.target.value) })] }), _jsxs("div", { className: "flex items-center gap-1 text-white font-medium text-base absolute left-1/2 transform -translate-x-1/2", children: [_jsx(RoomIcon, { fontSize: "small" }), "Xin ch\u00E0o ", user?.ho_ten || "ông Bea"] }), _jsxs("div", { className: "flex items-center gap-4 relative", ref: menuRef, children: [_jsxs("button", { onClick: () => setMenuOpen(!menuOpen), className: "flex items-center gap-1 rounded-full px-5 py-2 bg-white text-[#DE6604] font-semibold shadow hover:bg-orange-100 transition", children: [_jsx(AccountCircleIcon, {}), " ", user?.ho_ten || "Mr.Bea", _jsx(ArrowDropDownIcon, {})] }), _jsx(AccountMenu, { open: menuOpen, anchorRef: menuRef, onProfileClick: () => {
                            /* Xử lý khi click Thông tin cá nhân */
                            toast.info("Chức năng đang phát triển!");
                        }, onSettingsClick: handleSettingsClick, onChangePasswordClick: () => {
                            setOpenCuaSoDoiMatKhau(true);
                            setMenuOpen(false);
                        }, onLanguageClick: () => {
                            toast.info("Chức năng đang phát triển!");
                        }, onLogoutClick: () => {
                            setMenuOpen(false);
                            setConfirmLogoutOpen(true); // ⬅ mở modal xác nhận
                        } })] }), openCaiDatHopThoai && (_jsx(CaiDatHopThoai, { onClose: () => setOpenCaiDatHopThoai(false) })), openCuaSoDoiMatKhau && (_jsx(CuaSoDoiMatKhau, { open: openCuaSoDoiMatKhau, onClose: () => setOpenCuaSoDoiMatKhau(false), onSubmit: doiMatKhau })), _jsxs(Dialog, { open: confirmLogoutOpen, onClose: () => setConfirmLogoutOpen(false), fullWidth: true, maxWidth: "xs", PaperProps: {
                    style: {
                        borderRadius: 16,
                        padding: "8px",
                    },
                }, children: [_jsx(DialogTitle, { sx: { textAlign: "center", paddingBottom: 0 }, children: _jsxs("div", { className: "flex flex-col items-center gap-2", children: [_jsx("svg", { xmlns: "http://www.w3.org/2000/svg", className: "w-12 h-12 text-[#DE6604]", fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", strokeWidth: 2, children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" }) }), _jsx("span", { className: "text-lg font-bold text-gray-800", children: "X\u00E1c nh\u1EADn \u0111\u0103ng xu\u1EA5t" })] }) }), _jsx(DialogContent, { sx: { textAlign: "center", color: "#555", fontSize: "0.95rem" }, children: "B\u1EA1n c\u00F3 ch\u1EAFc ch\u1EAFn mu\u1ED1n \u0111\u0103ng xu\u1EA5t kh\u1ECFi h\u1EC7 th\u1ED1ng?" }), _jsxs(DialogActions, { sx: { justifyContent: "center", gap: 2, paddingBottom: 2 }, children: [_jsx(Button, { onClick: () => setConfirmLogoutOpen(false), variant: "outlined", sx: {
                                    borderColor: "#DE6604",
                                    color: "#DE6604",
                                    borderRadius: "20px",
                                    px: 3,
                                    "&:hover": {
                                        borderColor: "#DE6604",
                                        backgroundColor: "rgba(222,102,4,0.08)",
                                    },
                                }, children: "H\u1EE7y" }), _jsx(Button, { variant: "contained", sx: {
                                    backgroundColor: "#DE6604",
                                    borderRadius: "20px",
                                    px: 3,
                                    "&:hover": {
                                        backgroundColor: "#c85503",
                                    },
                                }, onClick: () => {
                                    setConfirmLogoutOpen(false);
                                    dangXuat();
                                }, children: "\u0110\u0103ng xu\u1EA5t" })] })] })] }));
};
export default TieuDeThanhToan;
