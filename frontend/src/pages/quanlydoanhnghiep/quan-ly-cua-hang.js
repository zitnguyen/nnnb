import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import cuaHangApi from "@/api/cua-hang-api";
import { layIdDoanhNghiepDauTien } from "@/api/doanh-nghiep-api";
// src/pages/quanlydoanhnghiep/quan-ly-cua-hang.tsx
import { useEffect, useMemo, useState, useCallback } from "react";
import SearchIcon from "@mui/icons-material/Search";
import NutThem from "@/components/admin/nut-them";
import { Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Stack, Alert, Snackbar, } from "@mui/material";
export default function QuanLyCuaHang() {
    const emptyForm = {
        hinhAnh: "",
        ten: "",
        diaChi: "",
        moTa: "",
        sdt: "",
    };
    const [snackbar, setSnackbar] = useState({ open: false, message: "" });
    const showSnackbar = (message) => {
        setSnackbar({ open: true, message });
    };
    const handleSnackbarClose = () => {
        setSnackbar((s) => ({ ...s, open: false }));
    };
    const [q, setQ] = useState("");
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [apiError, setApiError] = useState(null);
    const [enterpriseId, setEnterpriseId] = useState(null);
    // Modal Thêm
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState(emptyForm);
    const [errors, setErrors] = useState({});
    // Modal Sửa
    const [editOpen, setEditOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState(emptyForm);
    const [editErrors, setEditErrors] = useState({});
    // Helpers
    const fileToDataURL = (file) => new Promise((resolve, reject) => {
        const fr = new FileReader();
        fr.onload = () => resolve(String(fr.result || ""));
        fr.onerror = reject;
        fr.readAsDataURL(file);
    });
    const pickImage = async (e, mode) => {
        const f = e.target.files?.[0];
        if (!f)
            return;
        const b64 = await fileToDataURL(f);
        if (mode === "add")
            setForm((p) => ({ ...p, hinhAnh: b64 }));
        else
            setEditForm((p) => ({ ...p, hinhAnh: b64 }));
    };
    const validatePhone = (s) => /^0\d{9}$/.test(s.replace(/\s+/g, ""));
    const validate = (f, setE) => {
        const e = {};
        if (!f.ten.trim())
            e.ten = "Vui lòng nhập tên cửa hàng";
        if (!f.diaChi.trim())
            e.diaChi = "Vui lòng nhập địa chỉ";
        if (!f.moTa.trim())
            e.moTa = "Vui lòng nhập mô tả";
        if (!f.sdt.trim())
            e.sdt = "Vui lòng nhập số điện thoại";
        else if (!validatePhone(f.sdt))
            e.sdt = "SĐT không hợp lệ (10 số, bắt đầu bằng 0)";
        setE(e);
        return Object.keys(e).length === 0;
    };
    const handleOpen = () => setOpen(true);
    const handleClose = () => {
        setOpen(false);
        setForm(emptyForm);
        setErrors({});
    };
    const handleEditOpen = (row) => {
        setEditingId(row.id);
        setEditForm({
            hinhAnh: row.hinhAnh || "",
            ten: row.ten,
            diaChi: row.diaChi,
            moTa: row.moTa,
            sdt: row.sdt,
        });
        setEditErrors({});
        setEditOpen(true);
    };
    const handleEditClose = () => {
        setEditOpen(false);
        setEditingId(null);
    };
    const ensureEnterpriseId = useCallback(async () => {
        if (enterpriseId)
            return enterpriseId;
        try {
            // Ưu tiên lấy từ danh sách cửa hàng hiện có
            const listRes = await cuaHangApi.layTatCaCuaHangPhanTrang({ perPage: 1 });
            const items = listRes.data?.data?.data ?? [];
            if (items.length > 0 && items[0].id_doanh_nghiep) {
                setEnterpriseId(items[0].id_doanh_nghiep);
                return items[0].id_doanh_nghiep;
            }
        }
        catch { }
        try {
            // Fallback: dùng doanh-nghiep-api
            const id = await layIdDoanhNghiepDauTien();
            if (id) {
                setEnterpriseId(id);
                return id;
            }
        }
        catch { }
        return null;
    }, [enterpriseId]);
    const handleSubmit = async () => {
        console.log("handleSubmit called", form);
        if (!validate(form, setErrors))
            return;
        setLoading(true);
        setApiError(null);
        try {
            const id_dn = await ensureEnterpriseId();
            if (!id_dn)
                throw new Error("Không xác định được doanh nghiệp để tạo cửa hàng");
            const basePayload = {
                id_doanh_nghiep: id_dn,
                ten_cua_hang: form.ten.trim(),
                dia_chi: form.diaChi.trim(),
                mo_ta: form.moTa.trim(),
                so_dien_thoai: form.sdt.trim(),
                active: true,
            };
            const img = form.hinhAnh || "";
            // Không gửi data URL dài vì BE giới hạn 500 ký tự cho hinh_dai_dien
            const payload = img && img.length <= 500 && !img.startsWith("data:")
                ? { ...basePayload, hinh_dai_dien: img }
                : basePayload;
            await cuaHangApi.taoCuaHang(payload);
            await loadData();
            handleClose();
            showSnackbar("Thêm cửa hàng thành công!");
        }
        catch (e) {
            setApiError(e?.response?.data?.message || e?.message || "Lỗi khi tạo cửa hàng");
        }
        finally {
            setLoading(false);
        }
    };
    // Delete confirmation dialog
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [deleteTargetId, setDeleteTargetId] = useState(null);
    const [deleteTargetName, setDeleteTargetName] = useState(null);
    const handleEditSave = async () => {
        console.log("handleEditSave called", editingId, editForm);
        if (editingId == null)
            return;
        if (!validate(editForm, setEditErrors))
            return;
        setLoading(true);
        setApiError(null);
        try {
            const base = {
                ten_cua_hang: editForm.ten.trim(),
                dia_chi: editForm.diaChi.trim(),
                mo_ta: editForm.moTa.trim(),
                so_dien_thoai: editForm.sdt.trim(),
            };
            const img = editForm.hinhAnh || "";
            const payload = img && img.length <= 500 && !img.startsWith("data:")
                ? { ...base, hinh_dai_dien: img }
                : base;
            await cuaHangApi.capNhatCuaHang(editingId, payload);
            await loadData();
            handleEditClose();
            showSnackbar("Cập nhật cửa hàng thành công!");
        }
        catch (e) {
            setApiError(e?.response?.data?.message || e?.message || "Lỗi khi cập nhật cửa hàng");
        }
        finally {
            setLoading(false);
        }
    };
    // Open the confirmation dialog (called from the delete button)
    const openDeleteDialog = (id, name) => {
        setDeleteTargetId(id);
        setDeleteTargetName(name ?? null);
        setDeleteDialogOpen(true);
    };
    const closeDeleteDialog = () => {
        setDeleteDialogOpen(false);
        setDeleteTargetId(null);
        setDeleteTargetName(null);
    };
    const handleDeleteConfirm = async () => {
        if (deleteTargetId == null)
            return closeDeleteDialog();
        setLoading(true);
        setApiError(null);
        try {
            await cuaHangApi.xoaCuaHang(deleteTargetId);
            await loadData();
            showSnackbar("Xóa cửa hàng thành công!");
            closeDeleteDialog();
        }
        catch (e) {
            setApiError(e?.response?.data?.message || e?.message || "Lỗi khi xóa cửa hàng");
        }
        finally {
            setLoading(false);
        }
    };
    const mapToRow = (x) => ({
        id: x.id_cua_hang,
        hinhAnh: x.hinh_dai_dien || undefined,
        ten: x.ten_cua_hang,
        diaChi: x.dia_chi || "",
        moTa: x.mo_ta || "",
        sdt: x.so_dien_thoai || "",
    });
    const loadData = useCallback(async () => {
        setLoading(true);
        setApiError(null);
        try {
            const res = await cuaHangApi.layTatCaCuaHangPhanTrang({ perPage: 100 });
            const items = res.data?.data?.data ?? [];
            setData(items.map(mapToRow));
            if (items.length > 0)
                setEnterpriseId(items[0].id_doanh_nghiep);
        }
        catch (e) {
            setApiError(e?.response?.data?.message ||
                e?.message ||
                "Không thể tải danh sách cửa hàng");
            setData([]);
        }
        finally {
            setLoading(false);
        }
    }, []);
    useEffect(() => {
        loadData();
    }, [loadData]);
    const filteredRows = useMemo(() => {
        const norm = (s) => s
            .toLowerCase()
            .normalize("NFD")
            .replace(/\p{Diacritic}/gu, "")
            .trim();
        const k = norm(q);
        if (!k)
            return data;
        return data.filter((r) => [r.ten, r.diaChi, r.sdt, r.moTa].some((v) => norm(v).includes(k)));
    }, [q, data]);
    const ImageCell = ({ src }) => (_jsx("div", { className: "w-11 h-11 rounded-md overflow-hidden bg-gray-200 flex items-center justify-center", children: src ? (
        // eslint-disable-next-line @next/next/no-img-element
        _jsx("img", { src: src, alt: "", className: "w-full h-full object-cover" })) : (_jsx("span", { className: "text-xs text-gray-500", children: "No image" })) }));
    const UploadBox = ({ value, onChange, id, }) => (_jsx("div", { className: "border-2 border-dashed rounded-xl p-4 flex items-center justify-center bg-gray-50", children: _jsxs("label", { htmlFor: id, className: "w-full h-40 cursor-pointer flex flex-col items-center justify-center gap-2 text-gray-500", children: [value ? (
                // eslint-disable-next-line @next/next/no-img-element
                _jsx("img", { src: value, alt: "preview", className: "h-36 object-contain rounded-md" })) : (_jsx(_Fragment, { children: _jsx("span", { className: "text-sm font-medium", children: "K\u00E9o & th\u1EA3 / nh\u1EA5n \u0111\u1EC3 ch\u1ECDn h\u00ECnh, ho\u1EB7c d\u00E1n t\u1EEB clipboard" }) })), _jsx("input", { id: id, type: "file", accept: "image/*", className: "hidden", onChange: onChange })] }) }));
    return (_jsxs("div", { className: "w-full px-6 py-4", children: [_jsxs("div", { className: "flex items-end justify-between gap-4 mb-4", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-bold tracking-tight", children: "Qu\u1EA3n l\u00FD c\u1EEDa h\u00E0ng" }), _jsxs("p", { className: "text-sm text-gray-500 mt-1", children: ["T\u1ED5ng: ", filteredRows.length, " c\u1EEDa h\u00E0ng"] })] }), _jsx(NutThem, { onClick: handleOpen })] }), _jsxs("form", { className: "flex items-center gap-2 bg-white p-2 rounded-xl border shadow-sm", onSubmit: (e) => e.preventDefault(), children: [_jsxs("div", { className: "flex items-center gap-2 flex-1", children: [_jsx("div", { className: "flex items-center text-gray-500", children: _jsx(SearchIcon, { fontSize: "small" }) }), _jsx("input", { value: q, onChange: (e) => setQ(e.target.value), placeholder: "T\u00ECm c\u1EEDa h\u00E0ng, \u0111\u1ECBa ch\u1EC9, qu\u1EA3n l\u00FD, S\u0110T...", className: "flex-1 bg-transparent outline-none text-sm placeholder:text-gray-400", "aria-label": "T\u00ECm c\u1EEDa h\u00E0ng" })] }), _jsx("button", { type: "submit", className: "px-4 py-2 rounded-lg text-white font-semibold bg-[#DE6604] hover:bg-[#c45500] focus:outline-none focus:ring-2 focus:ring-[#DE6604]/30 transition", children: "T\u00ECm ki\u1EBFm" })] }), _jsx("div", { className: "mt-4 border rounded-xl overflow-hidden bg-white shadow-sm", children: _jsxs("table", { className: "w-full text-sm", children: [_jsx("thead", { className: "bg-gray-50", children: _jsxs("tr", { className: "text-left", children: [_jsx("th", { className: "px-4 py-3", children: "H\u00ECnh \u1EA3nh" }), _jsx("th", { className: "px-4 py-3", children: "T\u00EAn c\u1EEDa h\u00E0ng" }), _jsx("th", { className: "px-4 py-3", children: "\u0110\u1ECBa ch\u1EC9" }), _jsx("th", { className: "px-4 py-3", children: "M\u00F4 t\u1EA3" }), _jsx("th", { className: "px-4 py-3", children: "S\u1ED1 \u0111i\u1EC7n tho\u1EA1i c\u1EEDa h\u00E0ng" }), _jsx("th", { className: "px-4 py-3 text-center", children: "H\u00E0nh \u0111\u1ED9ng" })] }) }), _jsxs("tbody", { children: [filteredRows.map((r) => (_jsxs("tr", { className: "border-t odd:bg-white even:bg-gray-50 hover:bg-orange-50/40 transition-colors", children: [_jsx("td", { className: "px-4 py-3", children: _jsx(ImageCell, { src: r.hinhAnh }) }), _jsx("td", { className: "px-4 py-4 font-medium", children: r.ten }), _jsx("td", { className: "px-4 py-4", children: r.diaChi }), _jsx("td", { className: "px-4 py-4", children: r.moTa }), _jsx("td", { className: "px-4 py-4", children: r.sdt }), _jsx("td", { className: "px-4 py-4", children: _jsxs("div", { className: "flex justify-center gap-3", children: [_jsx(Button, { variant: "contained", startIcon: _jsx(EditOutlinedIcon, {}), sx: {
                                                            backgroundColor: "#00D5FF",
                                                            borderRadius: "8px",
                                                            textTransform: "none",
                                                            fontWeight: "bold",
                                                            "&:hover": { backgroundColor: "#00B5E0" },
                                                        }, onClick: () => handleEditOpen(r), children: "S\u1EEDa" }), _jsx(Button, { variant: "contained", startIcon: _jsx(DeleteOutlineIcon, {}), sx: {
                                                            backgroundColor: "#FF3B30",
                                                            borderRadius: "8px",
                                                            textTransform: "none",
                                                            fontWeight: "bold",
                                                            "&:hover": { backgroundColor: "#e2342b" },
                                                        }, onClick: () => openDeleteDialog(r.id, r.ten), children: "X\u00F3a" })] }) })] }, r.id))), filteredRows.length === 0 && (_jsx("tr", { children: _jsx("td", { colSpan: 6, className: "px-4 py-8 text-center text-gray-500", children: "Kh\u00F4ng t\u00ECm th\u1EA5y c\u1EEDa h\u00E0ng ph\u00F9 h\u1EE3p" }) }))] })] }) }), _jsxs(Dialog, { open: open, onClose: handleClose, fullWidth: true, maxWidth: "sm", children: [_jsx(DialogTitle, { children: "Th\u00EAm c\u1EEDa h\u00E0ng" }), _jsx(DialogContent, { children: _jsxs(Stack, { spacing: 2, sx: { mt: 1 }, children: [apiError && (_jsx(Alert, { severity: "error", variant: "outlined", children: apiError })), _jsx(UploadBox, { id: "upload-add", value: form.hinhAnh, onChange: (e) => pickImage(e, "add") }), _jsx(TextField, { label: "T\u00EAn c\u1EEDa h\u00E0ng", value: form.ten, onChange: (e) => setForm((p) => ({ ...p, ten: e.target.value })), error: !!errors.ten, helperText: errors.ten, fullWidth: true }), _jsx(TextField, { label: "\u0110\u1ECBa ch\u1EC9", value: form.diaChi, onChange: (e) => setForm((p) => ({ ...p, diaChi: e.target.value })), error: !!errors.diaChi, helperText: errors.diaChi, fullWidth: true }), _jsx(TextField, { label: "M\u00F4 t\u1EA3", value: form.moTa, onChange: (e) => setForm((p) => ({ ...p, moTa: e.target.value })), error: !!errors.moTa, helperText: errors.moTa, fullWidth: true }), _jsx(TextField, { label: "S\u1ED1 \u0111i\u1EC7n tho\u1EA1i c\u1EEDa h\u00E0ng", value: form.sdt, onChange: (e) => setForm((p) => ({ ...p, sdt: e.target.value })), error: !!errors.sdt, helperText: errors.sdt, inputProps: { inputMode: "tel" }, fullWidth: true })] }) }), _jsxs(DialogActions, { sx: { px: 3, pb: 2 }, children: [_jsx(Button, { onClick: handleClose, variant: "text", type: "button", children: "H\u1EE7y" }), _jsx(Button, { type: "button", onClick: handleSubmit, variant: "contained", sx: {
                                    backgroundColor: "#DE6604",
                                    fontWeight: "bold",
                                    textTransform: "none",
                                    "&:hover": { backgroundColor: "#c45500" },
                                }, disabled: loading, children: "L\u01B0u" })] })] }), _jsxs(Dialog, { open: deleteDialogOpen, onClose: closeDeleteDialog, maxWidth: "xs", children: [_jsx(DialogTitle, { children: "X\u00E1c nh\u1EADn xo\u00E1" }), _jsx(DialogContent, { children: _jsxs("div", { className: "py-2", children: ["B\u1EA1n c\u00F3 ch\u1EAFc mu\u1ED1n xo\u00E1 c\u1EEDa h\u00E0ng \"", deleteTargetName, "\"?"] }) }), _jsxs(DialogActions, { sx: { px: 3, pb: 2 }, children: [_jsx(Button, { onClick: closeDeleteDialog, variant: "text", type: "button", children: "H\u1EE7y" }), _jsx(Button, { onClick: handleDeleteConfirm, variant: "contained", color: "error", type: "button", disabled: loading, children: "X\u00F3a" })] })] }), _jsxs(Dialog, { open: editOpen, onClose: handleEditClose, fullWidth: true, maxWidth: "sm", children: [_jsx(DialogTitle, { children: "S\u1EEDa c\u1EEDa h\u00E0ng" }), _jsx(DialogContent, { children: _jsxs(Stack, { spacing: 2, sx: { mt: 1 }, children: [apiError && (_jsx(Alert, { severity: "error", variant: "outlined", children: apiError })), _jsx(UploadBox, { id: "upload-edit", value: editForm.hinhAnh, onChange: (e) => pickImage(e, "edit") }), _jsx(TextField, { label: "T\u00EAn c\u1EEDa h\u00E0ng", value: editForm.ten, onChange: (e) => setEditForm((p) => ({ ...p, ten: e.target.value })), error: !!editErrors.ten, helperText: editErrors.ten, fullWidth: true }), _jsx(TextField, { label: "\u0110\u1ECBa ch\u1EC9", value: editForm.diaChi, onChange: (e) => setEditForm((p) => ({ ...p, diaChi: e.target.value })), error: !!editErrors.diaChi, helperText: editErrors.diaChi, fullWidth: true }), _jsx(TextField, { label: "M\u00F4 t\u1EA3", value: editForm.moTa, onChange: (e) => setEditForm((p) => ({ ...p, moTa: e.target.value })), error: !!editErrors.moTa, helperText: editErrors.moTa, fullWidth: true }), _jsx(TextField, { label: "S\u1ED1 \u0111i\u1EC7n tho\u1EA1i c\u1EEDa h\u00E0ng", value: editForm.sdt, onChange: (e) => setEditForm((p) => ({ ...p, sdt: e.target.value })), error: !!editErrors.sdt, helperText: editErrors.sdt, inputProps: { inputMode: "tel" }, fullWidth: true })] }) }), _jsxs(DialogActions, { sx: { px: 3, pb: 2 }, children: [_jsx(Button, { onClick: handleEditClose, variant: "text", type: "button", children: "H\u1EE7y" }), _jsx(Button, { type: "button", onClick: handleEditSave, variant: "contained", sx: {
                                    backgroundColor: "#DE6604",
                                    fontWeight: "bold",
                                    textTransform: "none",
                                    "&:hover": { backgroundColor: "#c45500" },
                                }, disabled: loading, children: "L\u01B0u thay \u0111\u1ED5i" })] })] }), _jsx(Snackbar, { open: snackbar.open, autoHideDuration: 2500, onClose: handleSnackbarClose, message: snackbar.message, anchorOrigin: { vertical: "top", horizontal: "center" } })] }));
}
