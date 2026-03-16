import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import nhanVienApi from "../../api/nhan-vien-api";
import cuaHangApi from "../../api/cua-hang-api";
import vaiTroApi from "../../api/vai-tro-api";
import { TextField, Dialog, DialogTitle, DialogContent, DialogActions, Button, CircularProgress, Avatar, IconButton, Skeleton, Tooltip, } from "@mui/material";
import LockResetIcon from "@mui/icons-material/LockReset";
import SaveIcon from "@mui/icons-material/Save";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import BusinessIcon from "@mui/icons-material/Business";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import BadgeIcon from "@mui/icons-material/Badge";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
export default function ThongTinNhanVien() {
    const navigate = useNavigate();
    // States
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
    const [staffInfo, setStaffInfo] = useState(null);
    const [storeName, setStoreName] = useState("");
    const [roleName, setRoleName] = useState("");
    const [saveSuccess, setSaveSuccess] = useState(false);
    // API data states
    const [availableRoles, setAvailableRoles] = useState([]);
    const [availableStores, setAvailableStores] = useState([]);
    // Form states
    const [fullName, setFullName] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [formChanged, setFormChanged] = useState(false);
    // Password states
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    useEffect(() => {
        if (staffInfo) {
            setFormChanged(fullName !== staffInfo.ho_ten ||
                phone !== staffInfo.sdt ||
                email !== staffInfo.email);
        }
    }, [fullName, phone, email, staffInfo]);
    // Load user data
    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                const userStr = localStorage.getItem("user");
                const userData = userStr && userStr !== "undefined" ? JSON.parse(userStr) : {};
                if (!userData || !userData.id_tai_khoan) {
                    throw new Error("Không tìm thấy thông tin đăng nhập");
                }
                console.log("Loading employee data for ID:", userData.id_tai_khoan);
                const response = await nhanVienApi.layNhanVienTheoId(userData.id_tai_khoan);
                const staffData = response.data;
                console.log("Employee data loaded:", staffData);
                setStaffInfo(staffData);
                setFullName(staffData.ho_ten || "");
                setPhone(staffData.sdt || "");
                setEmail(staffData.email || "");
                const resolvedStoreName = staffData.ten_cua_hang ||
                    staffData?.cua_hang?.ten_cua_hang ||
                    staffData?.cua_hang?.ten ||
                    staffData?.store?.ten_cua_hang ||
                    staffData?.store?.name;
                if (resolvedStoreName) {
                    console.log("Resolved store name:", resolvedStoreName);
                    setStoreName(resolvedStoreName);
                }
                else if (staffData.id_cua_hang) {
                    try {
                        console.log("Fetching store name for ID:", staffData.id_cua_hang);
                        const storeResponse = await cuaHangApi.layCuaHangTheoId(staffData.id_cua_hang);
                        const fetched = storeResponse.data?.ten_cua_hang ||
                            storeResponse.data?.ten ||
                            `Cửa hàng #${staffData.id_cua_hang}`;
                        setStoreName(fetched);
                    }
                    catch (error) {
                        console.error("Error fetching store details:", error);
                        setStoreName(`Cửa hàng #${staffData.id_cua_hang}`);
                    }
                }
                else {
                    setStoreName("Không xác định");
                }
                const resolvedRoleName = staffData.ten_vai_tro ||
                    staffData?.vai_tro?.ten_vai_tro ||
                    staffData?.vai_tro?.ten ||
                    staffData?.role?.ten_vai_tro ||
                    staffData?.role?.name;
                if (resolvedRoleName) {
                    console.log("Resolved role name:", resolvedRoleName);
                    setRoleName(resolvedRoleName);
                }
                else if (staffData.id_vai_tro) {
                    try {
                        console.log("Fetching role name for ID:", staffData.id_vai_tro);
                        const roleResponse = await vaiTroApi.layVaiTroTheoId(staffData.id_vai_tro);
                        const fetched = roleResponse.data?.ten_vai_tro ||
                            roleResponse.data?.ten ||
                            `Vai trò #${staffData.id_vai_tro}`;
                        setRoleName(fetched);
                    }
                    catch (error) {
                        console.error("Error fetching role details:", error);
                        setRoleName(`Vai trò #${staffData.id_vai_tro}`);
                    }
                }
                else {
                    setRoleName("Không xác định");
                }
                try {
                    const rolesResponse = await vaiTroApi.layTatCaVaiTro();
                    setAvailableRoles(rolesResponse.data || []);
                }
                catch (error) {
                    console.error("Error fetching all roles:", error);
                    setAvailableRoles([]);
                }
                try {
                    const storesResponse = await cuaHangApi.layTatCaCuaHang();
                    setAvailableStores(storesResponse.data || []);
                }
                catch (error) {
                    console.error("Error fetching all stores:", error);
                    setAvailableStores([]);
                }
            }
            catch (error) {
                console.error("Failed to load data:", error);
                toast.error("Không thể tải thông tin cá nhân");
            }
            finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);
    // Update profile handler
    const handleUpdateProfile = async () => {
        if (!staffInfo)
            return;
        try {
            setUpdating(true);
            // Validation
            if (!fullName.trim()) {
                toast.error("Vui lòng nhập họ và tên");
                return;
            }
            if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                toast.error("Email không hợp lệ");
                return;
            }
            // Create update payload
            const updateData = {
                ho_ten: fullName,
                sdt: phone,
                email: email,
                id_cua_hang: staffInfo.id_cua_hang,
                id_vai_tro: staffInfo.id_vai_tro,
                hien_thi: staffInfo.hien_thi,
            };
            // Submit update
            await nhanVienApi.capNhatNhanVien(staffInfo.id, updateData);
            // Update localStorage
            const userStr = localStorage.getItem("user");
            const userData = userStr && userStr !== "undefined" ? JSON.parse(userStr) : {};
            userData.ho_ten = fullName;
            userData.sdt = phone;
            userData.email = email;
            localStorage.setItem("user", JSON.stringify(userData));
            // Show success state
            setSaveSuccess(true);
            setTimeout(() => setSaveSuccess(false), 2000);
            // Update staffInfo state
            setStaffInfo({
                ...staffInfo,
                ho_ten: fullName,
                sdt: phone,
                email: email,
            });
            toast.success("Cập nhật thông tin thành công!");
            setFormChanged(false);
        }
        catch (error) {
            console.error("Error updating profile:", error);
            const errorMessage = error.response?.data?.message || "Có lỗi xảy ra khi cập nhật thông tin";
            toast.error(errorMessage);
        }
        finally {
            setUpdating(false);
        }
    };
    // Reset password form
    const resetPasswordForm = () => {
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setPasswordError("");
        setShowCurrentPassword(false);
        setShowNewPassword(false);
        setShowConfirmPassword(false);
    };
    // Handle dialog close
    const handlePasswordDialogClose = () => {
        resetPasswordForm();
        setPasswordDialogOpen(false);
    };
    // Password change handler
    const handleChangePassword = async () => {
        if (!currentPassword) {
            setPasswordError("Vui lòng nhập mật khẩu hiện tại");
            return;
        }
        if (!newPassword) {
            setPasswordError("Vui lòng nhập mật khẩu mới");
            return;
        }
        if (newPassword !== confirmPassword) {
            setPasswordError("Mật khẩu xác nhận không khớp");
            return;
        }
        if (newPassword.length < 6) {
            setPasswordError("Mật khẩu mới phải có ít nhất 6 ký tự");
            return;
        }
        if (newPassword === currentPassword) {
            setPasswordError("Mật khẩu mới phải khác mật khẩu hiện tại");
            return;
        }
        setPasswordError("");
        if (!staffInfo)
            return;
        try {
            setUpdating(true);
            await nhanVienApi.doiMatKhauNhanVien(staffInfo.id, {
                current_password: currentPassword,
                new_password: newPassword,
            });
            toast.success("Đổi mật khẩu thành công!");
            setPasswordDialogOpen(false);
            resetPasswordForm();
        }
        catch (error) {
            console.error("Error changing password:", error);
            const errorMessage = error.response?.data?.message || "Có lỗi xảy ra khi đổi mật khẩu";
            setPasswordError(errorMessage);
        }
        finally {
            setUpdating(false);
        }
    };
    // Rendering
    if (loading) {
        return (_jsx("div", { className: "min-h-screen bg-gradient-to-br from-gray-50 via-white to-orange-50 py-8 px-4", children: _jsxs("div", { className: "max-w-3xl mx-auto", children: [_jsx("div", { className: "relative bg-gradient-to-r from-orange-500 to-red-500 py-6 px-4 rounded-xl mb-8", children: _jsxs("div", { className: "relative max-w-7xl mx-auto", children: [_jsx(CircularProgress, { color: "warning" }), _jsx("span", { className: "ml-3", children: "\u0110ang t\u1EA3i th\u00F4ng tin..." })] }) }), _jsxs("div", { className: "bg-white rounded-2xl shadow-lg overflow-hidden mb-6", children: [_jsx("div", { className: "bg-gradient-to-r from-orange-500 to-red-500 p-6 relative", children: _jsxs("div", { className: "flex flex-col items-center md:items-start md:flex-row md:space-x-6", children: [_jsx(Skeleton, { variant: "circular", width: 96, height: 96, sx: { bgcolor: "rgba(255,255,255,0.3)" } }), _jsxs("div", { className: "mt-6 md:mt-0", children: [_jsx(Skeleton, { variant: "text", width: 200, height: 32, sx: { bgcolor: "rgba(255,255,255,0.3)" } }), _jsx(Skeleton, { variant: "text", width: 150, height: 24, sx: { bgcolor: "rgba(255,255,255,0.2)" } }), _jsx(Skeleton, { variant: "rounded", width: 120, height: 28, sx: { bgcolor: "rgba(255,255,255,0.2)", mt: 1 } })] })] }) }), _jsxs("div", { className: "p-6", children: [_jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-6", children: [1, 2].map((section) => (_jsxs("div", { className: "space-y-4", children: [_jsx(Skeleton, { variant: "text", width: 180, height: 32 }), _jsx(Skeleton, { variant: "rounded", height: 56 }), _jsx(Skeleton, { variant: "rounded", height: 56 }), _jsx(Skeleton, { variant: "rounded", height: 56 })] }, section))) }), _jsxs("div", { className: "mt-8 flex flex-col sm:flex-row gap-4", children: [_jsx(Skeleton, { variant: "rounded", height: 48, width: "100%" }), _jsx(Skeleton, { variant: "rounded", height: 48, width: "100%" })] })] })] })] }) }));
    }
    // Main render
    return (_jsxs("div", { className: "min-h-screen bg-gradient-to-br from-gray-50 via-white to-orange-50 py-8 px-4", children: [_jsxs("div", { className: "relative bg-gradient-to-r from-orange-500 to-red-500 py-8 px-6 rounded-xl mb-8 shadow-lg", children: [_jsx("div", { className: "absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" }), _jsx("div", { className: "absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full -ml-12 -mb-12" }), _jsxs("div", { className: "relative max-w-7xl mx-auto text-white", children: [_jsx("h1", { className: "text-2xl md:text-3xl font-bold", children: "Th\u00F4ng tin c\u00E1 nh\u00E2n" }), _jsxs("p", { className: "mt-2 opacity-90 flex items-center", children: [_jsx(BadgeIcon, { sx: { fontSize: 18, marginRight: 1 } }), "Xem v\u00E0 c\u1EADp nh\u1EADt th\u00F4ng tin c\u1EE7a b\u1EA1n"] })] })] }), _jsxs("div", { className: "max-w-3xl mx-auto", children: [_jsxs("div", { className: "bg-white rounded-2xl shadow-lg overflow-hidden mb-6 transform hover:scale-[1.01] transition-transform duration-300", children: [_jsxs("div", { className: "bg-gradient-to-r from-orange-500 to-red-500 p-8 relative", children: [_jsx("div", { className: "absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-yellow-500/20 to-red-500/20 rounded-full blur-2xl -mr-32 -mt-32" }), _jsxs("div", { className: "flex flex-col items-center md:items-start md:flex-row md:space-x-8 relative z-10", children: [_jsx(Avatar, { sx: {
                                                    width: 96,
                                                    height: 96,
                                                    fontSize: 36,
                                                    bgcolor: "white",
                                                    color: "#f97316",
                                                    fontWeight: "bold",
                                                    boxShadow: "0 10px 20px rgba(0,0,0,0.1)",
                                                }, children: fullName.charAt(0).toUpperCase() }), _jsxs("div", { className: "mt-6 md:mt-0 text-center md:text-left text-white", children: [_jsx("h2", { className: "text-3xl font-bold", children: fullName }), _jsx("p", { className: "text-xl opacity-90 font-medium", children: roleName }), _jsx("div", { className: "flex items-center justify-center md:justify-start mt-3", children: _jsxs("div", { className: "bg-white/30 backdrop-blur-sm rounded-full py-1.5 px-4 text-sm font-medium", children: [_jsx(BusinessIcon, { sx: { fontSize: 16, marginRight: 1 } }), storeName] }) })] })] })] }), _jsxs("div", { className: "p-8", children: [_jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-8", children: [_jsxs("div", { className: "space-y-5", children: [_jsxs("h3", { className: "text-xl font-semibold text-gray-800 border-b border-orange-100 pb-2 flex items-center", children: [_jsx(EmailIcon, { sx: { color: "#f97316", marginRight: 1 } }), "Th\u00F4ng tin li\u00EAn h\u1EC7"] }), _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm text-gray-600 font-medium", children: "H\u1ECD v\u00E0 t\u00EAn" }), _jsx(TextField, { fullWidth: true, size: "small", variant: "outlined", value: fullName, onChange: (e) => setFullName(e.target.value), disabled: updating, sx: {
                                                                            "& .MuiOutlinedInput-root": {
                                                                                "&.Mui-focused fieldset": {
                                                                                    borderColor: "#f97316",
                                                                                },
                                                                            },
                                                                        } })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm text-gray-600 font-medium", children: "Email" }), _jsx(TextField, { fullWidth: true, size: "small", type: "email", variant: "outlined", value: email, onChange: (e) => setEmail(e.target.value), disabled: updating, InputProps: {
                                                                            startAdornment: (_jsx(EmailIcon, { sx: { color: "#9ca3af", mr: 1, fontSize: 18 } })),
                                                                        }, sx: {
                                                                            "& .MuiOutlinedInput-root": {
                                                                                "&.Mui-focused fieldset": {
                                                                                    borderColor: "#f97316",
                                                                                },
                                                                            },
                                                                        } })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm text-gray-600 font-medium", children: "S\u1ED1 \u0111i\u1EC7n tho\u1EA1i" }), _jsx(TextField, { fullWidth: true, size: "small", variant: "outlined", value: phone, onChange: (e) => setPhone(e.target.value), disabled: updating, InputProps: {
                                                                            startAdornment: (_jsx(PhoneIcon, { sx: { color: "#9ca3af", mr: 1, fontSize: 18 } })),
                                                                        }, sx: {
                                                                            "& .MuiOutlinedInput-root": {
                                                                                "&.Mui-focused fieldset": {
                                                                                    borderColor: "#f97316",
                                                                                },
                                                                            },
                                                                        } })] })] })] }), _jsxs("div", { className: "space-y-5", children: [_jsxs("h3", { className: "text-xl font-semibold text-gray-800 border-b border-orange-100 pb-2 flex items-center", children: [_jsx(BusinessIcon, { sx: { color: "#f97316", marginRight: 1 } }), "Th\u00F4ng tin c\u00F4ng vi\u1EC7c"] }), _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm text-gray-600 font-medium", children: "Vai tr\u00F2" }), _jsx(TextField, { fullWidth: true, size: "small", variant: "outlined", value: roleName || "Đang tải...", disabled: true, sx: {
                                                                            backgroundColor: "#fff8f6",
                                                                            "& .MuiOutlinedInput-root": {
                                                                                "&.Mui-disabled fieldset": {
                                                                                    borderColor: "#fce7dd",
                                                                                },
                                                                            },
                                                                            "& .MuiInputBase-input.Mui-disabled": {
                                                                                WebkitTextFillColor: "#888",
                                                                            },
                                                                        } })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm text-gray-600 font-medium", children: "C\u1EEDa h\u00E0ng" }), _jsx(TextField, { fullWidth: true, size: "small", variant: "outlined", value: storeName || "Đang tải...", disabled: true, sx: {
                                                                            backgroundColor: "#f0f7ff",
                                                                            "& .MuiOutlinedInput-root": {
                                                                                "&.Mui-disabled fieldset": {
                                                                                    borderColor: "#e0eaff",
                                                                                },
                                                                            },
                                                                            "& .MuiInputBase-input.Mui-disabled": {
                                                                                WebkitTextFillColor: "#888",
                                                                            },
                                                                        } })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm text-gray-600 font-medium", children: "Tr\u1EA1ng th\u00E1i" }), _jsxs("div", { className: `p-3 rounded-lg font-medium flex items-center ${staffInfo?.hien_thi
                                                                            ? "bg-green-50 text-green-700 border border-green-200"
                                                                            : "bg-red-50 text-red-700 border border-red-200"}`, children: [_jsx("div", { className: `w-3 h-3 rounded-full mr-2 ${staffInfo?.hien_thi
                                                                                    ? "bg-green-500 animate-pulse"
                                                                                    : "bg-red-500"}` }), staffInfo?.hien_thi ? "Đang hoạt động" : "Tạm khóa"] })] })] })] })] }), _jsxs("div", { className: "mt-8 flex flex-col-reverse sm:flex-row gap-4", children: [_jsx(Button, { onClick: () => setPasswordDialogOpen(true), disabled: updating, variant: "outlined", fullWidth: true, startIcon: _jsx(LockResetIcon, {}), sx: {
                                                    py: 1.5,
                                                    flex: 1,
                                                    borderColor: "#f97316",
                                                    color: "#f97316",
                                                    "&:hover": {
                                                        borderColor: "#ea580c",
                                                        backgroundColor: "rgba(249, 115, 22, 0.04)",
                                                        boxShadow: "0 2px 8px rgba(249, 115, 22, 0.15)",
                                                    },
                                                    fontWeight: "medium",
                                                    borderRadius: "8px",
                                                    textTransform: "none",
                                                    fontSize: "1rem",
                                                }, children: "\u0110\u1ED5i m\u1EADt kh\u1EA9u" }), _jsx(Tooltip, { title: formChanged ? "Lưu thay đổi" : "Chưa có thay đổi để lưu", children: _jsx("span", { className: "flex-1", children: _jsx(Button, { onClick: handleUpdateProfile, disabled: updating || !formChanged, variant: "contained", fullWidth: true, startIcon: saveSuccess ? null : _jsx(SaveIcon, {}), sx: {
                                                            py: 1.5,
                                                            flex: 1,
                                                            background: "linear-gradient(to right, #f97316, #ef4444)",
                                                            boxShadow: "0 4px 12px rgba(239, 68, 68, 0.2)",
                                                            "&:hover": {
                                                                background: "linear-gradient(to right, #ea580c, #dc2626)",
                                                                boxShadow: "0 6px 16px rgba(239, 68, 68, 0.3)",
                                                            },
                                                            "&.Mui-disabled": {
                                                                background: "#e5e7eb",
                                                                color: "#9ca3af",
                                                            },
                                                            fontWeight: "bold",
                                                            borderRadius: "8px",
                                                            textTransform: "none",
                                                            fontSize: "1rem",
                                                        }, children: updating
                                                            ? "Đang cập nhật..."
                                                            : saveSuccess
                                                                ? "Đã lưu thành công ✓"
                                                                : "Lưu thay đổi" }) }) })] })] })] }), _jsx("div", { className: "text-center mb-8", children: _jsx(Button, { onClick: () => navigate(-1), startIcon: _jsx(ArrowBackIcon, {}), sx: {
                                color: "#4b5563",
                                "&:hover": {
                                    backgroundColor: "rgba(249, 115, 22, 0.08)",
                                    color: "#f97316",
                                },
                                textTransform: "none",
                            }, children: "Quay l\u1EA1i" }) })] }), _jsxs(Dialog, { open: passwordDialogOpen, onClose: () => !updating && handlePasswordDialogClose(), maxWidth: "xs", fullWidth: true, PaperProps: {
                    sx: {
                        borderRadius: 0,
                        boxShadow: "0 2px 10px rgba(0, 0, 0, 0.2)",
                        overflow: "hidden",
                    },
                }, children: [_jsx(DialogTitle, { sx: {
                            bgcolor: "#ff6b12",
                            color: "white",
                            fontWeight: "bold",
                            fontSize: "1.1rem",
                            py: 2,
                            px: 2,
                        }, children: "\u0110\u1ED5i m\u1EADt kh\u1EA9u" }), _jsx(DialogContent, { sx: { py: 2, px: 2 }, children: _jsxs("div", { className: "space-y-2 pt-2", children: [_jsx(TextField, { label: "M\u1EADt kh\u1EA9u hi\u1EC7n t\u1EA1i", type: showCurrentPassword ? "text" : "password", fullWidth: true, variant: "outlined", size: "small", value: currentPassword, onChange: (e) => setCurrentPassword(e.target.value), disabled: updating, InputProps: {
                                        endAdornment: (_jsx(IconButton, { edge: "end", onClick: () => setShowCurrentPassword(!showCurrentPassword), children: showCurrentPassword ? (_jsx(VisibilityOffIcon, { sx: { color: "#999" } })) : (_jsx(VisibilityIcon, { sx: { color: "#999" } })) })),
                                    }, sx: {
                                        mb: 1,
                                        "& .MuiOutlinedInput-root": {
                                            "& fieldset": {
                                                borderColor: "#ddd",
                                            },
                                        },
                                    } }), _jsx(TextField, { label: "M\u1EADt kh\u1EA9u m\u1EDBi", type: showNewPassword ? "text" : "password", fullWidth: true, variant: "outlined", size: "small", value: newPassword, onChange: (e) => setNewPassword(e.target.value), disabled: updating, InputProps: {
                                        endAdornment: (_jsx(IconButton, { edge: "end", onClick: () => setShowNewPassword(!showNewPassword), children: showNewPassword ? (_jsx(VisibilityOffIcon, { sx: { color: "#999" } })) : (_jsx(VisibilityIcon, { sx: { color: "#999" } })) })),
                                    }, sx: {
                                        mb: 1,
                                        "& .MuiOutlinedInput-root": {
                                            "& fieldset": {
                                                borderColor: "#ddd",
                                            },
                                        },
                                    } }), _jsx(TextField, { label: "Nh\u1EADp l\u1EA1i m\u1EADt kh\u1EA9u m\u1EDBi", type: showConfirmPassword ? "text" : "password", fullWidth: true, variant: "outlined", size: "small", value: confirmPassword, onChange: (e) => setConfirmPassword(e.target.value), disabled: updating, error: !!passwordError, helperText: passwordError, InputProps: {
                                        endAdornment: (_jsx(IconButton, { edge: "end", onClick: () => setShowConfirmPassword(!showConfirmPassword), children: showConfirmPassword ? (_jsx(VisibilityOffIcon, { sx: { color: "#999" } })) : (_jsx(VisibilityIcon, { sx: { color: "#999" } })) })),
                                    }, sx: {
                                        "& .MuiOutlinedInput-root": {
                                            "& fieldset": {
                                                borderColor: "#ddd",
                                            },
                                        },
                                        "& .MuiFormHelperText-root": {
                                            fontSize: "0.75rem",
                                        },
                                    } })] }) }), _jsxs(DialogActions, { sx: { px: 2, pb: 2, pt: 0 }, children: [_jsx(Button, { onClick: handlePasswordDialogClose, disabled: updating, sx: {
                                    color: "#777",
                                    textTransform: "none",
                                    fontWeight: "normal",
                                    "&:hover": {
                                        backgroundColor: "transparent",
                                        color: "#555",
                                    },
                                }, children: "H\u1EE7y" }), _jsx(Button, { onClick: handleChangePassword, variant: "contained", disabled: updating || !currentPassword || !newPassword || !confirmPassword, sx: {
                                    background: "#e6e6e6",
                                    color: "#333",
                                    textTransform: "none",
                                    fontWeight: "medium",
                                    boxShadow: "none",
                                    borderRadius: 0.5,
                                    px: 4,
                                    "&:hover": {
                                        background: "#d9d9d9",
                                        boxShadow: "none",
                                    },
                                }, children: "X\u00E1c nh\u1EADn" })] })] })] }));
}
