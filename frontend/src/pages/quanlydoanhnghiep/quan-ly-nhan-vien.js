import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import AddButton from "../../components/admin/nut-them";
import { useState, useEffect, useMemo, useCallback } from "react";
import { toast } from "react-toastify";
import nhanVienApi from "../../api/nhan-vien-api";
import HistoryIcon from "@mui/icons-material/History";
import { useSearch } from "../../contexts/SearchContext";
import { useDebounce } from "use-debounce";
import { timKiem } from "../../api/tim-kiem-api";
import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, TextField, MenuItem, FormControl, InputLabel, Select, TablePagination, } from "@mui/material";
import { useNavigate } from "react-router-dom";
import cuaHangApi from "../../api/cua-hang-api";
const ENTERPRISE_ROLE_ID = 4;
const defaultRoles = [
    { id_vai_tro: 1, ten_vai_tro: "Nhân Viên" },
    { id_vai_tro: 2, ten_vai_tro: "Thu Ngân" },
    { id_vai_tro: 3, ten_vai_tro: "Quản Lý" },
];
const defaultStores = [];
export default function QuanLyNhanVien() {
    const [staffList, setStaffList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [roles, setRoles] = useState([]);
    const [cuaHangOptions, setCuaHangOptions] = useState([]);
    const [loadingOptions, setLoadingOptions] = useState(true);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [addDialogOpen, setAddDialogOpen] = useState(false);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [selectedStaff, setSelectedStaff] = useState(null);
    const [staffToDelete, setStaffToDelete] = useState(null);
    const [newStaff, setNewStaff] = useState({
        ho_ten: "",
        sdt: "",
        email: "",
        mat_khau: "",
        id_cua_hang: undefined,
        id_vai_tro: 1,
        hien_thi: true,
    });
    // Tìm kiếm nhân viên theo từ khóa từ AdminHeader
    const { searchQuery } = useSearch();
    const [debouncedSearch] = useDebounce(searchQuery.trim(), 400);
    const userStr = localStorage.getItem("user");
    const user = userStr && userStr !== "undefined" ? JSON.parse(userStr) : null;
    const id_cua_hang1 = user?.id_cua_hang ?? null;
    useEffect(() => {
        const controller = new AbortController();
        const load = async () => {
            if (!debouncedSearch)
                return;
            try {
                const data = await timKiem("staff", id_cua_hang1
                    ? { q: debouncedSearch, id_cua_hang: id_cua_hang1 }
                    : { q: debouncedSearch }, { signal: controller.signal });
                const items = data?.data?.data || [];
                const mapped = items.map((it) => ({
                    id: it.id_tai_khoan ?? it.id ?? 0,
                    ho_ten: it.ho_ten ?? "",
                    sdt: String(it.sdt ?? ""),
                    email: it.email ?? "",
                    id_cua_hang: it.id_cua_hang ?? id_cua_hang1 ?? 0,
                    ten_cua_hang: it.ten_cua_hang ?? "",
                    id_vai_tro: Number(it.id_vai_tro ?? 2),
                    ten_vai_tro: it.ten_vai_tro ?? "",
                    hien_thi: Boolean(typeof it.hien_thi === "boolean"
                        ? it.hien_thi
                        : (it.hien_thi ?? 1) == 1),
                    created_at: it.created_at ?? it.ngay_tao ?? new Date().toISOString(),
                    updated_at: it.updated_at ?? it.created_at ?? new Date().toISOString(),
                }));
                setStaffList(mapped);
            }
            catch (err) {
                if (err?.name === "CanceledError" || err?.code === "ERR_CANCELED")
                    return;
                console.error("Lỗi khi tìm kiếm nhân viên:", err);
                setStaffList([]);
            }
        };
        load();
        return () => controller.abort();
    }, [debouncedSearch, id_cua_hang1]);
    const [editPassword, setEditPassword] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [roleFilter, setRoleFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [storeFilter, setStoreFilter] = useState("all");
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [searchValue, setSearchValue] = useState("");
    // Helpers to identify the enterprise role robustly (by id or name)
    const removeAccents = (str = "") => str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const isEnterpriseRole = (role) => {
        const id = Number(role?.id_vai_tro);
        const name = String(role?.ten_vai_tro || "");
        const nameNoAccents = removeAccents(name).toLowerCase();
        return (id === ENTERPRISE_ROLE_ID ||
            name.toLowerCase().includes("doanh nghi") ||
            nameNoAccents.includes("doanh nghiep"));
    };
    const fetchEmployees = useCallback(async () => {
        try {
            setLoading(true);
            const response = await nhanVienApi.layTatCaNhanVien();
            const sortedStaff = [...response.data].sort((a, b) => {
                const dateA = new Date(b.created_at || b.updated_at || 0).getTime();
                const dateB = new Date(a.created_at || a.updated_at || 0).getTime();
                return dateA - dateB;
            });
            setStaffList(sortedStaff);
        }
        catch (error) {
            console.error("Error fetching employees:", error);
            toast.error("Không thể tải danh sách nhân viên");
        }
        finally {
            setLoading(false);
        }
    }, []);
    useEffect(() => {
        fetchEmployees();
    }, [fetchEmployees]);
    useEffect(() => {
        const timer = setTimeout(() => {
            setSearchTerm(searchValue);
            setPage(0);
        }, 500);
        return () => clearTimeout(timer);
    }, [searchValue]);
    const navigate = useNavigate();
    const handleActivityLogClick = () => {
        navigate("/admin/staff/activityLog");
    };
    // Helper functions
    const getRoleName = (roleId) => {
        const role = roles.find((r) => r.id_vai_tro === roleId);
        return role ? role.ten_vai_tro : "Không xác định";
    };
    const getUserName = (userId) => {
        const user = staffList.find((s) => s.id === userId);
        return user ? user.ho_ten : `Người dùng #${userId}`;
    };
    const handleAddSubmit = async () => {
        try {
            if (!newStaff.ho_ten ||
                !newStaff.email ||
                !newStaff.mat_khau ||
                !newStaff.id_cua_hang ||
                !newStaff.id_vai_tro) {
                toast.error("Vui lòng điền đầy đủ thông tin bắt buộc");
                return;
            }
            const pickedRole = roles.find((r) => Number(r.id_vai_tro) === Number(newStaff.id_vai_tro));
            if (Number(newStaff.id_vai_tro) === ENTERPRISE_ROLE_ID ||
                isEnterpriseRole({
                    id_vai_tro: newStaff.id_vai_tro,
                    ten_vai_tro: pickedRole?.ten_vai_tro,
                })) {
                toast.error("Không thể gán vai trò Doanh nghiệp cho nhân viên tại đây");
                return;
            }
            const staffToAdd = {
                ho_ten: newStaff.ho_ten,
                sdt: newStaff.sdt || "",
                email: newStaff.email,
                mat_khau: newStaff.mat_khau,
                id_cua_hang: Number(newStaff.id_cua_hang),
                id_vai_tro: Number(newStaff.id_vai_tro),
                hien_thi: Boolean(newStaff.hien_thi),
            };
            console.log("staffToAdd", staffToAdd);
            await nhanVienApi.taoNhanVien(staffToAdd);
            const updatedList = await nhanVienApi.layTatCaNhanVien();
            setStaffList(updatedList.data);
            setAddDialogOpen(false);
            setNewStaff({
                ho_ten: "",
                sdt: "",
                email: "",
                mat_khau: "",
                id_cua_hang: cuaHangOptions[0].id_cua_hang,
                id_vai_tro: 2,
                hien_thi: true,
            });
            toast.success("Thêm nhân viên thành công!");
        }
        catch (error) {
            const updatedList = await nhanVienApi.layTatCaNhanVien();
            setStaffList(updatedList.data);
            const found = updatedList.data.some((nv) => nv.email === newStaff.email && nv.ho_ten === newStaff.ho_ten);
            if (found) {
                setAddDialogOpen(false);
                setNewStaff({
                    ho_ten: "",
                    sdt: "",
                    email: "",
                    mat_khau: "",
                    id_cua_hang: cuaHangOptions[0].id_cua_hang,
                    id_vai_tro: 2,
                    hien_thi: true,
                });
                toast.success("Thêm nhân viên thành công");
            }
            else {
                let errorMessage = "Có lỗi xảy ra khi thêm nhân viên";
                if (error.response?.data?.errors) {
                    const errors = error.response.data.errors;
                    errorMessage = Object.values(errors).flat().join(" ");
                }
                else if (error.response?.data?.message) {
                    errorMessage = error.response.data.message;
                }
                toast.error(errorMessage);
            }
        }
    };
    const handleEditSubmit = async () => {
        if (!selectedStaff)
            return;
        try {
            const pickedRole = roles.find((r) => Number(r.id_vai_tro) === Number(selectedStaff.id_vai_tro));
            if (Number(selectedStaff.id_vai_tro) === ENTERPRISE_ROLE_ID ||
                isEnterpriseRole({
                    id_vai_tro: selectedStaff.id_vai_tro,
                    ten_vai_tro: pickedRole?.ten_vai_tro,
                })) {
                toast.error("Không thể đổi sang vai trò Doanh nghiệp tại đây");
                return;
            }
            const updateData = {
                ho_ten: selectedStaff.ho_ten,
                sdt: selectedStaff.sdt,
                email: selectedStaff.email,
                hien_thi: selectedStaff.hien_thi,
                id_cua_hang: selectedStaff.id_cua_hang,
                id_vai_tro: selectedStaff.id_vai_tro,
            };
            if (editPassword.trim() !== "") {
                updateData.mat_khau = editPassword;
            }
            await nhanVienApi.capNhatNhanVien(selectedStaff.id, updateData);
            const updatedList = await nhanVienApi.layTatCaNhanVien();
            setStaffList(updatedList.data);
            setEditDialogOpen(false);
            setSelectedStaff(null);
            setEditPassword("");
            toast.success("Cập nhật nhân viên thành công!");
        }
        catch (error) {
            console.error("Error updating employee:", error);
            const errorMessage = error.response?.data?.message || "Có lỗi xảy ra khi cập nhật nhân viên";
            toast.error(errorMessage);
        }
    };
    const handleDeleteConfirm = async () => {
        if (staffToDelete === null)
            return;
        try {
            await nhanVienApi.xoaNhanVien(staffToDelete);
            const updatedList = await nhanVienApi.layTatCaNhanVien();
            setStaffList(updatedList.data);
            setDeleteDialogOpen(false);
            setStaffToDelete(null);
            toast.success("Xóa nhân viên thành công!");
        }
        catch (error) {
            console.error("Error deleting employee:", error);
            const errorMessage = error.response?.data?.message || "Có lỗi xảy ra khi xóa nhân viên";
            toast.error(errorMessage);
        }
    };
    // Handle toggle visibility (update employee status)
    const [confirmStatusDialogOpen, setConfirmStatusDialogOpen] = useState(false);
    const [staffToToggle, setStaffToToggle] = useState(null);
    const toggleVisibility = async (id) => {
        try {
            const employee = staffList.find((s) => s.id === id);
            if (!employee)
                return;
            const updateData = {
                ...employee,
                hien_thi: !employee.hien_thi,
            };
            await nhanVienApi.capNhatNhanVien(id, updateData);
            setStaffList((prevList) => prevList.map((staff) => staff.id === id ? { ...staff, hien_thi: !staff.hien_thi } : staff));
            toast.success(`${!employee.hien_thi ? "Kích hoạt" : "Tạm khóa"} nhân viên thành công!`);
        }
        catch (error) {
            console.error("Error toggling employee visibility:", error);
            toast.error("Có lỗi xảy ra khi cập nhật trạng thái nhân viên");
        }
    };
    const handleAddClick = () => {
        setAddDialogOpen(true);
    };
    const handleEditClick = (staff) => {
        setSelectedStaff(staff);
        setEditPassword("");
        setEditDialogOpen(true);
    };
    const handleDeleteClick = (id) => {
        setStaffToDelete(id);
        setDeleteDialogOpen(true);
    };
    const handleToggleVisibilityClick = (staff) => {
        setStaffToToggle(staff);
        setConfirmStatusDialogOpen(true);
    };
    const handleConfirmToggleVisibility = async () => {
        if (!staffToToggle)
            return;
        try {
            await nhanVienApi.capNhatTrangThaiNhanVien(staffToToggle.id, {
                hien_thi: !staffToToggle.hien_thi,
            });
            setStaffList((prevList) => prevList.map((staff) => staff.id === staffToToggle.id
                ? { ...staff, hien_thi: !staff.hien_thi }
                : staff));
            toast.success(`${!staffToToggle.hien_thi ? "Kích hoạt" : "Tạm khóa"} nhân viên thành công!`);
        }
        catch (error) {
            console.error("Error toggling employee visibility:", error);
            let errorMessage = "Có lỗi xảy ra khi cập nhật trạng thái nhân viên";
            if (error.response?.data?.errors) {
                const errorDetails = Object.values(error.response.data.errors)
                    .flat()
                    .join(", ");
                errorMessage = `Lỗi: ${errorDetails}`;
            }
            else if (error.response?.data?.message) {
                errorMessage = error.response.data.message;
            }
            toast.error(errorMessage);
        }
        finally {
            setConfirmStatusDialogOpen(false);
            setStaffToToggle(null);
        }
    };
    const filteredStaff = useMemo(() => {
        return staffList.filter((staff) => {
            // Ẩn tài khoản vai trò Doanh nghiệp (theo id hoặc tên)
            if (Number(staff.id_vai_tro) === ENTERPRISE_ROLE_ID ||
                isEnterpriseRole({
                    id_vai_tro: staff.id_vai_tro,
                    ten_vai_tro: staff.ten_vai_tro,
                }))
                return false;
            const matchesSearch = searchTerm.trim() === "" ||
                staff.ho_ten?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                staff.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                `NV${staff.id.toString().padStart(3, "0")}`
                    .toLowerCase()
                    .includes(searchTerm.toLowerCase()) ||
                staff.sdt?.includes(searchTerm);
            const matchesRole = roleFilter === "all" ||
                parseInt(staff.id_vai_tro.toString(), 10) ===
                    (typeof roleFilter === "string"
                        ? parseInt(roleFilter, 10)
                        : roleFilter);
            const matchesStore = storeFilter === "all" ||
                Number(staff.id_cua_hang) ===
                    (typeof storeFilter === "string"
                        ? parseInt(storeFilter, 10)
                        : storeFilter);
            const matchesStatus = statusFilter === "all" ||
                Boolean(staff.hien_thi) === Boolean(statusFilter);
            return matchesSearch && matchesRole && matchesStatus && matchesStore;
        });
    }, [staffList, searchTerm, roleFilter, statusFilter, storeFilter]);
    const paginatedStaff = filteredStaff.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
    const [collapsed, setCollapsed] = useState(false);
    useEffect(() => {
        const fetchOptions = async () => {
            try {
                setLoadingOptions(true);
                // Luôn dùng defaultRoles (Nhân viên, Thu ngân, Quản lý) cho dropdown thêm/sửa NV
                setRoles(defaultRoles);
                setCuaHangOptions(defaultStores);
                try {
                    const storesResponse = await cuaHangApi.layTatCaCuaHang();
                    if (storesResponse.data && storesResponse.data.length > 0) {
                        setCuaHangOptions(storesResponse.data);
                    }
                    else if (id_cua_hang1) {
                        setCuaHangOptions([
                            { id_cua_hang: id_cua_hang1, ten_cua_hang: "Cửa hàng hiện tại" },
                        ]);
                    }
                }
                catch (error) {
                    console.error("Không thể lấy dữ liệu cửa hàng:", error);
                    if (id_cua_hang1) {
                        setCuaHangOptions([
                            { id_cua_hang: id_cua_hang1, ten_cua_hang: "Cửa hàng hiện tại" },
                        ]);
                    }
                }
            }
            catch (error) {
                console.error("Lỗi khi tải dữ liệu:", error);
                toast.error("Không thể tải vai trò hoặc cửa hàng. Đang sử dụng giá trị mặc định.");
            }
            finally {
                setLoadingOptions(false);
            }
        };
        fetchOptions();
    }, []);
    useEffect(() => {
        if (cuaHangOptions.length > 0 && roles.length > 0) {
            const firstNonEnterprise = roles.find((r) => !isEnterpriseRole(r)) || roles[0];
            setNewStaff((prev) => ({
                ...prev,
                id_cua_hang: prev.id_cua_hang ?? cuaHangOptions[0].id_cua_hang,
                id_vai_tro: prev.id_vai_tro ?? firstNonEnterprise.id_vai_tro,
            }));
        }
    }, [cuaHangOptions, roles]);
    if (loading || loadingOptions) {
        return (_jsx("div", { className: "flex min-h-screen bg-white", children: _jsx("div", { className: "flex-1 flex flex-col", children: _jsx("main", { className: "flex-1 p-6", children: _jsx("div", { className: "flex justify-center items-center h-full", children: _jsx("div", { className: "animate-pulse text-lg font-medium text-gray-500", children: "\u0110ang t\u1EA3i d\u1EEF li\u1EC7u..." }) }) }) }) }));
    }
    return (_jsxs("div", { className: "flex min-h-screen bg-white", children: [_jsx("div", { className: "flex-1 flex flex-col", children: _jsxs("main", { className: "flex-1 p-6", children: [_jsxs("div", { className: "flex justify-between items-center mb-6", children: [_jsx("h2", { className: "text-xl font-bold", children: "Qu\u1EA3n l\u00FD nh\u00E2n vi\u00EAn" }), _jsxs("div", { className: "flex gap-2", children: [_jsx(Button, { onClick: handleActivityLogClick, variant: "contained", startIcon: _jsx(HistoryIcon, {}), sx: {
                                                backgroundColor: "#9C27B0",
                                                borderRadius: "8px",
                                                fontWeight: "bold",
                                                textTransform: "none",
                                                px: 3,
                                                py: 1,
                                                "&:hover": { backgroundColor: "#7B1FA2" },
                                            }, children: "Nh\u1EADt k\u00FD ho\u1EA1t \u0111\u1ED9ng" }), _jsx("div", { className: "cursor-pointer", onClick: handleAddClick, children: _jsx(AddButton, {}) })] })] }), _jsx("div", { className: "mb-6 bg-white rounded-xl shadow-sm p-4 border border-gray-200", children: _jsxs("div", { className: "flex flex-col md:flex-row gap-4 items-center", children: [_jsxs("div", { className: "flex-1 min-w-[250px] relative", children: [_jsx("div", { className: "absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none", children: _jsx("svg", { className: "h-5 w-5 text-gray-400", fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" }) }) }), _jsx("input", { type: "text", placeholder: "T\u00ECm ki\u1EBFm theo t\u00EAn, email, s\u1ED1 \u0111i\u1EC7n tho\u1EA1i...", value: searchValue, onChange: (e) => setSearchValue(e.target.value), className: "pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" })] }), _jsx("div", { className: "w-full md:w-auto", children: _jsxs(FormControl, { size: "small", sx: { minWidth: 150 }, children: [_jsx(InputLabel, { id: "role-filter-label", children: "Vai tr\u00F2" }), _jsxs(Select, { labelId: "role-filter-label", value: roleFilter, label: "Vai tr\u00F2", onChange: (e) => {
                                                        setRoleFilter(e.target.value);
                                                        setPage(0);
                                                    }, displayEmpty: true, children: [_jsx(MenuItem, { value: "all", children: "T\u1EA5t c\u1EA3 vai tr\u00F2" }), roles.map((role) => (_jsx(MenuItem, { value: role.id_vai_tro, children: role.ten_vai_tro }, role.id_vai_tro)))] })] }) }), _jsx("div", { className: "w-full md:w-auto", children: _jsxs(FormControl, { size: "small", sx: { minWidth: 180 }, children: [_jsx(InputLabel, { id: "store-filter-label", children: "C\u1EEDa h\u00E0ng" }), _jsxs(Select, { labelId: "store-filter-label", value: storeFilter, label: "C\u1EEDa h\u00E0ng", onChange: (e) => {
                                                        setStoreFilter(e.target.value);
                                                        setPage(0);
                                                    }, displayEmpty: true, children: [_jsx(MenuItem, { value: "all", children: "T\u1EA5t c\u1EA3 c\u1EEDa h\u00E0ng" }), cuaHangOptions.map((ch) => (_jsx(MenuItem, { value: ch.id_cua_hang, children: ch.ten_cua_hang }, ch.id_cua_hang)))] })] }) }), _jsx("div", { className: "w-full md:w-auto", children: _jsxs(FormControl, { size: "small", sx: { minWidth: 150 }, children: [_jsx(InputLabel, { id: "status-filter-label", children: "Tr\u1EA1ng th\u00E1i" }), _jsxs(Select, { labelId: "status-filter-label", value: statusFilter, label: "Tr\u1EA1ng th\u00E1i", onChange: (e) => {
                                                        setStatusFilter(e.target.value);
                                                        setPage(0);
                                                    }, displayEmpty: true, children: [_jsx(MenuItem, { value: "all", children: "T\u1EA5t c\u1EA3 tr\u1EA1ng th\u00E1i" }), _jsx(MenuItem, { value: "true", children: "\u0110ang ho\u1EA1t \u0111\u1ED9ng" }), _jsx(MenuItem, { value: "false", children: "T\u1EA1m kh\u00F3a" })] })] }) }), _jsxs("div", { className: "ml-auto text-sm text-gray-500", children: ["Hi\u1EC3n th\u1ECB ", filteredStaff.length, " / ", staffList.length, " nh\u00E2n vi\u00EAn"] })] }) }), _jsx("div", { className: "rounded-md overflow-hidden shadow-sm", children: _jsxs("table", { className: "min-w-full text-left bg-white rounded-lg overflow-hidden", children: [_jsx("thead", { className: "bg-gray-50 border-b border-gray-200", children: _jsxs("tr", { children: [_jsx("th", { className: "px-4 py-3 text-left font-semibold text-gray-600 uppercase tracking-wider", children: "STT" }), _jsx("th", { className: "px-4 py-3 text-left font-semibold text-gray-600 uppercase tracking-wider", children: "M\u00E3 NV" }), _jsx("th", { className: "px-4 py-3 text-left font-semibold text-gray-600 uppercase tracking-wider", children: "H\u1ECD v\u00E0 t\u00EAn" }), _jsx("th", { className: "px-4 py-3 text-left font-semibold text-gray-600 uppercase tracking-wider", children: "S\u1ED1 \u0111i\u1EC7n tho\u1EA1i" }), _jsx("th", { className: "px-4 py-3 text-left font-semibold text-gray-600 uppercase tracking-wider", children: "Email" }), _jsx("th", { className: "px-4 py-3 text-left font-semibold text-gray-600 uppercase tracking-wider", children: "Vai tr\u00F2" }), _jsx("th", { className: "px-4 py-3 text-left font-semibold text-gray-600 uppercase tracking-wider", children: "Tr\u1EA1ng th\u00E1i" }), _jsx("th", { className: "px-4 py-3 text-center font-semibold text-gray-600 uppercase tracking-wider", children: "H\u00E0nh \u0111\u1ED9ng" })] }) }), _jsx("tbody", { children: paginatedStaff.length > 0 ? (paginatedStaff.map((staff, index) => (_jsxs("tr", { className: "hover:bg-gray-50 border-t border-gray-200 transition-colors duration-150", children: [_jsx("td", { className: "px-4 py-3", children: page * rowsPerPage + index + 1 }), _jsxs("td", { className: "px-4 py-3 font-semibold", children: ["NV", staff.id.toString().padStart(3, "0")] }), _jsx("td", { className: "px-4 py-3", children: staff.ho_ten }), _jsx("td", { className: "px-4 py-3", children: staff.sdt || "—" }), _jsx("td", { className: "px-4 py-3", children: staff.email || "—" }), _jsx("td", { className: "px-4 py-3", children: staff.ten_vai_tro || getRoleName(staff.id_vai_tro) }), _jsx("td", { className: "px-4 py-3", children: _jsx("span", { className: `px-2 py-1 rounded-full text-xs font-medium ${staff.hien_thi
                                                            ? "bg-green-100 text-green-800"
                                                            : "bg-red-100 text-red-800"}`, children: staff.hien_thi ? "Đang hoạt động" : "Tạm khóa" }) }), _jsx("td", { className: "px-4 py-3", children: _jsxs("div", { className: "flex items-center justify-center gap-2", children: [_jsx("button", { onClick: () => handleToggleVisibilityClick(staff), className: `w-8 h-8 rounded-lg p-0 text-white flex items-center justify-center ${staff.hien_thi
                                                                    ? "bg-[#FFD700] hover:bg-[#FFC000]"
                                                                    : "bg-[#FF6347] hover:bg-[#E05040]"} transition-colors`, children: staff.hien_thi ? (_jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", fill: "none", viewBox: "0 0 24 24", strokeWidth: "1.5", stroke: "currentColor", className: "w-5 h-5", children: [_jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" }), _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" })] })) : (_jsx("svg", { xmlns: "http://www.w3.org/2000/svg", fill: "none", viewBox: "0 0 24 24", strokeWidth: "1.5", stroke: "currentColor", className: "w-5 h-5", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" }) })) }), _jsx("button", { onClick: () => handleEditClick(staff), className: "w-8 h-8 flex items-center justify-center bg-blue-100 rounded-md hover:bg-blue-200 transition-colors", children: _jsx("svg", { width: "16", height: "16", viewBox: "0 0 16 16", fill: "none", children: _jsx("path", { d: "M11.013 1.427a1.75 1.75 0 012.474 0l1.086 1.086a1.75 1.75 0 010 2.474l-8.61 8.61c-.21.21-.47.364-.756.445l-3.251.93a.75.75 0 01-.927-.928l.929-3.25a1.75 1.75 0 01.445-.758l8.61-8.61z", fill: "#3b82f6" }) }) }), _jsx("button", { onClick: () => handleDeleteClick(staff.id), className: "w-8 h-8 flex items-center justify-center bg-red-100 rounded-md hover:bg-red-200 transition-colors", children: _jsx("svg", { width: "16", height: "16", viewBox: "0 0 16 16", fill: "none", children: _jsx("path", { fillRule: "evenodd", d: "M6.5 1.75a.25.25 0 01.25-.25h2.5a.25.25 0 01.25.25V3h-3V1.75zm4.5 0V3h2.25a.75.75 0 010 1.5H2.75a.75.75 0 010-1.5H5V1.75C5 .784 5.784 0 6.75 0h2.5C10.216 0 11 .784 11 1.75zM4.496 6.675a.75.75 0 10-1.492.15l.66 6.6A1.75 1.75 0 005.405 15h5.19c.9 0 1.652-.681 1.741-1.575l.66-6.6a.75.75 0 00-1.492-.15l-.66 6.6a.25.25 0 01-.249.225H5.405a.25.25 0 01-.25-.225l-.659-6.6z", fill: "#ef4444" }) }) })] }) })] }, staff.id)))) : (_jsx("tr", { children: _jsx("td", { colSpan: 8, className: "px-4 py-8 text-center text-gray-500", children: searchTerm ||
                                                    roleFilter !== "all" ||
                                                    statusFilter !== "all" ? (_jsxs("div", { className: "flex flex-col items-center", children: [_jsx("svg", { className: "h-12 w-12 text-gray-400 mb-2", fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" }) }), _jsx("p", { className: "text-lg font-medium", children: "Kh\u00F4ng t\u00ECm th\u1EA5y nh\u00E2n vi\u00EAn n\u00E0o ph\u00F9 h\u1EE3p" }), _jsx("button", { onClick: () => {
                                                                setSearchTerm("");
                                                                setRoleFilter("all");
                                                                setStatusFilter("all");
                                                            }, className: "mt-2 text-blue-600 hover:text-blue-800", children: "X\u00F3a b\u1ED9 l\u1ECDc" })] })) : ("Chưa có nhân viên nào") }) })) })] }) }), _jsxs("div", { className: "mt-4 flex justify-between items-center", children: [_jsxs("div", { className: "text-sm text-gray-500", children: ["Hi\u1EC3n th\u1ECB ", page * rowsPerPage + 1, " \u0111\u1EBFn", " ", Math.min((page + 1) * rowsPerPage, filteredStaff.length), " trong s\u1ED1 ", filteredStaff.length, " nh\u00E2n vi\u00EAn"] }), _jsx(TablePagination, { component: "div", count: filteredStaff.length, page: page, onPageChange: (_, newPage) => setPage(newPage), rowsPerPage: rowsPerPage, onRowsPerPageChange: (e) => {
                                        setRowsPerPage(parseInt(e.target.value, 10));
                                        setPage(0);
                                    }, labelRowsPerPage: "Hi\u1EC3n th\u1ECB:", labelDisplayedRows: ({ from, to, count }) => `${from}-${to} trong ${count}`, rowsPerPageOptions: [5, 10, 25, 50], sx: {
                                        "& .MuiTablePagination-select": { paddingY: 1 },
                                    } })] })] }) }), _jsxs(Dialog, { open: addDialogOpen, onClose: () => setAddDialogOpen(false), fullWidth: true, children: [_jsx(DialogTitle, { children: "Th\u00EAm nh\u00E2n vi\u00EAn m\u1EDBi" }), _jsxs(DialogContent, { children: [_jsx(TextField, { margin: "dense", label: "H\u1ECD v\u00E0 t\u00EAn *", fullWidth: true, variant: "outlined", value: newStaff.ho_ten, onChange: (e) => setNewStaff({ ...newStaff, ho_ten: e.target.value }) }), _jsx(TextField, { margin: "dense", label: "S\u1ED1 \u0111i\u1EC7n tho\u1EA1i", fullWidth: true, variant: "outlined", value: newStaff.sdt, onChange: (e) => setNewStaff({ ...newStaff, sdt: e.target.value }) }), _jsx(TextField, { margin: "dense", label: "Email *", type: "email", fullWidth: true, variant: "outlined", value: newStaff.email, onChange: (e) => setNewStaff({ ...newStaff, email: e.target.value }) }), _jsx(TextField, { margin: "dense", label: "M\u1EADt kh\u1EA9u *", type: "password", fullWidth: true, variant: "outlined", value: newStaff.mat_khau, onChange: (e) => setNewStaff({ ...newStaff, mat_khau: e.target.value }) }), _jsxs(FormControl, { fullWidth: true, margin: "dense", children: [_jsx(InputLabel, { children: "C\u1EEDa h\u00E0ng" }), _jsx(Select, { value: newStaff.id_cua_hang ?? "", label: "C\u1EEDa h\u00E0ng", onChange: (e) => setNewStaff({
                                            ...newStaff,
                                            id_cua_hang: Number(e.target.value),
                                        }), children: cuaHangOptions.map((ch) => (_jsx(MenuItem, { value: ch.id_cua_hang, children: ch.ten_cua_hang }, ch.id_cua_hang))) })] }), _jsxs(FormControl, { fullWidth: true, margin: "dense", children: [_jsx(InputLabel, { children: "Vai tr\u00F2" }), _jsx(Select, { value: newStaff.id_vai_tro ?? "", label: "Vai tr\u00F2", onChange: (e) => setNewStaff({
                                            ...newStaff,
                                            id_vai_tro: Number(e.target.value),
                                        }), children: roles.map((role) => (_jsx(MenuItem, { value: role.id_vai_tro, children: role.ten_vai_tro }, role.id_vai_tro))) })] }), _jsxs(FormControl, { fullWidth: true, margin: "dense", children: [_jsx(InputLabel, { children: "Tr\u1EA1ng th\u00E1i" }), _jsxs(Select, { value: newStaff.hien_thi ? "true" : "false", label: "Tr\u1EA1ng th\u00E1i", onChange: (e) => setNewStaff({
                                            ...newStaff,
                                            hien_thi: e.target.value === "true",
                                        }), children: [_jsx(MenuItem, { value: "true", children: "\u0110ang ho\u1EA1t \u0111\u1ED9ng" }), _jsx(MenuItem, { value: "false", children: "T\u1EA1m kh\u00F3a" })] })] })] }), _jsxs(DialogActions, { children: [_jsx(Button, { onClick: () => setAddDialogOpen(false), children: "H\u1EE7y" }), _jsx(Button, { onClick: handleAddSubmit, variant: "contained", color: "primary", children: "Th\u00EAm" })] })] }), _jsxs(Dialog, { open: editDialogOpen, onClose: () => setEditDialogOpen(false), fullWidth: true, children: [_jsx(DialogTitle, { children: "Ch\u1EC9nh s\u1EEDa nh\u00E2n vi\u00EAn" }), _jsx(DialogContent, { children: selectedStaff && (_jsxs(_Fragment, { children: [_jsx(TextField, { margin: "dense", label: "H\u1ECD v\u00E0 t\u00EAn", fullWidth: true, variant: "outlined", value: selectedStaff.ho_ten, onChange: (e) => setSelectedStaff({ ...selectedStaff, ho_ten: e.target.value }) }), _jsx(TextField, { margin: "dense", label: "S\u1ED1 \u0111i\u1EC7n tho\u1EA1i", fullWidth: true, variant: "outlined", value: selectedStaff.sdt, onChange: (e) => setSelectedStaff({ ...selectedStaff, sdt: e.target.value }) }), _jsx(TextField, { margin: "dense", label: "Email", type: "email", fullWidth: true, variant: "outlined", value: selectedStaff.email, onChange: (e) => setSelectedStaff({ ...selectedStaff, email: e.target.value }) }), _jsx(TextField, { margin: "dense", label: "M\u1EADt kh\u1EA9u (\u0111\u1EC3 tr\u1ED1ng n\u1EBFu kh\u00F4ng \u0111\u1ED5i)", type: "password", fullWidth: true, variant: "outlined", value: editPassword, onChange: (e) => setEditPassword(e.target.value), autoComplete: "new-password" }), _jsxs(FormControl, { fullWidth: true, margin: "dense", children: [_jsx(InputLabel, { children: "C\u1EEDa h\u00E0ng" }), _jsx(Select, { value: selectedStaff?.id_cua_hang ?? "", label: "C\u1EEDa h\u00E0ng", onChange: (e) => setSelectedStaff(selectedStaff
                                                ? {
                                                    ...selectedStaff,
                                                    id_cua_hang: Number(e.target.value),
                                                }
                                                : null), children: cuaHangOptions.map((ch) => (_jsx(MenuItem, { value: ch.id_cua_hang, children: ch.ten_cua_hang }, ch.id_cua_hang))) })] }), _jsxs(FormControl, { fullWidth: true, margin: "dense", children: [_jsx(InputLabel, { children: "Vai tr\u00F2" }), _jsx(Select, { value: selectedStaff.id_vai_tro, label: "Vai tr\u00F2", onChange: (e) => setSelectedStaff({
                                                ...selectedStaff,
                                                id_vai_tro: Number(e.target.value),
                                            }), children: roles.map((role) => (_jsx(MenuItem, { value: role.id_vai_tro, children: role.ten_vai_tro }, role.id_vai_tro))) })] }), _jsxs(FormControl, { fullWidth: true, margin: "dense", children: [_jsx(InputLabel, { children: "Tr\u1EA1ng th\u00E1i" }), _jsxs(Select, { value: selectedStaff.hien_thi ? "true" : "false", label: "Tr\u1EA1ng th\u00E1i", onChange: (e) => setSelectedStaff({
                                                ...selectedStaff,
                                                hien_thi: e.target.value === "true",
                                            }), children: [_jsx(MenuItem, { value: "true", children: "\u0110ang ho\u1EA1t \u0111\u1ED9ng" }), _jsx(MenuItem, { value: "false", children: "T\u1EA1m kh\u00F3a" })] })] })] })) }), _jsxs(DialogActions, { children: [_jsx(Button, { onClick: () => setEditDialogOpen(false), children: "H\u1EE7y" }), _jsx(Button, { onClick: handleEditSubmit, variant: "contained", color: "primary", children: "L\u01B0u" })] })] }), _jsxs(Dialog, { open: deleteDialogOpen, onClose: () => setDeleteDialogOpen(false), children: [_jsx(DialogTitle, { children: "X\u00E1c nh\u1EADn x\u00F3a" }), _jsx(DialogContent, { children: _jsx(DialogContentText, { children: "B\u1EA1n c\u00F3 ch\u1EAFc ch\u1EAFn mu\u1ED1n x\u00F3a nh\u00E2n vi\u00EAn n\u00E0y kh\u00F4ng? H\u00E0nh \u0111\u1ED9ng n\u00E0y kh\u00F4ng th\u1EC3 ho\u00E0n t\u00E1c." }) }), _jsxs(DialogActions, { children: [_jsx(Button, { onClick: () => setDeleteDialogOpen(false), children: "H\u1EE7y" }), _jsx(Button, { onClick: handleDeleteConfirm, color: "error", children: "X\u00F3a" })] })] }), _jsxs(Dialog, { open: confirmStatusDialogOpen, onClose: () => setConfirmStatusDialogOpen(false), children: [_jsx(DialogTitle, { children: staffToToggle?.hien_thi
                            ? "Tạm khóa nhân viên"
                            : "Kích hoạt nhân viên" }), _jsx(DialogContent, { children: _jsxs(DialogContentText, { children: ["B\u1EA1n c\u00F3 ch\u1EAFc mu\u1ED1n", " ", staffToToggle?.hien_thi ? "tạm khóa" : "kích hoạt", " nh\u00E2n vi\u00EAn", " ", _jsx("strong", { children: staffToToggle?.ho_ten }), "?", staffToToggle?.hien_thi && (_jsx("span", { className: "block mt-2 text-red-500", children: "Nh\u00E2n vi\u00EAn s\u1EBD kh\u00F4ng th\u1EC3 \u0111\u0103ng nh\u1EADp v\u00E0o h\u1EC7 th\u1ED1ng khi b\u1ECB t\u1EA1m kh\u00F3a." }))] }) }), _jsxs(DialogActions, { children: [_jsx(Button, { onClick: () => setConfirmStatusDialogOpen(false), color: "inherit", children: "H\u1EE7y" }), _jsx(Button, { onClick: handleConfirmToggleVisibility, color: "primary", variant: "contained", children: "X\u00E1c nh\u1EADn" })] })] })] }));
}
