import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useAuth } from "@/contexts/AuthProvider";
import { layIdDoanhNghiepDauTien } from "@/api/doanh-nghiep-api";
import { useEffect, useMemo, useState } from "react";
import { useDebounce } from "use-debounce";
import { enqueueSnackbar } from "notistack";
import { layTatCaDanhMuc, timKiemDanhMuc, taoDanhMuc, capNhatDanhMuc, xoaDanhMuc, } from "@/api/danh-muc-api";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, TablePagination, } from "@mui/material";
import AddButton from "@/components/admin/nut-them";
import EditButton from "@/components/admin/nut-cap-nhat";
import DeleteButton from "@/components/admin/nut-xoa";
import ConfirmDeleteDialog from "@/components/admin/hop-thoai-xac-nhan-xoa";
export default function QuanLyDanhMucDoanhNghiep() {
    const { user } = useAuth();
    const isDoanhNghiep = user?.id_vai_tro === 4 || user?.id_vai_tro === 6;
    const [q, setQ] = useState("");
    const [debouncedQ] = useDebounce(q.trim(), 300);
    const [data, setData] = useState([]);
    const [page, setPage] = useState(0);
    const [rpp, setRpp] = useState(10);
    const [enterpriseId, setEnterpriseId] = useState(user?.id_doanh_nghiep ?? null);
    const [open, setOpen] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [editId, setEditId] = useState(null);
    const [ten, setTen] = useState("");
    const [moTa, setMoTa] = useState("");
    const [busy, setBusy] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [toDelete, setToDelete] = useState(null);
    useEffect(() => {
        const load = async () => {
            const filter = enterpriseId
                ? { id_doanh_nghiep: enterpriseId }
                : undefined;
            const list = debouncedQ
                ? (await timKiemDanhMuc(debouncedQ, filter)).list
                : (await layTatCaDanhMuc(filter)).list;
            list.sort((a, b) => new Date(b.updated_at || b.created_at || "1970").getTime() -
                new Date(a.updated_at || a.created_at || "1970").getTime());
            setData(list);
            setPage(0);
        };
        load();
    }, [debouncedQ, enterpriseId]);
    useEffect(() => {
        const ensure = async () => {
            if (enterpriseId)
                return;
            try {
                const id = await layIdDoanhNghiepDauTien();
                if (id)
                    setEnterpriseId(id);
            }
            catch { }
        };
        ensure();
    }, [enterpriseId]);
    const view = useMemo(() => {
        const start = page * rpp;
        return data.slice(start, start + rpp);
    }, [data, page, rpp]);
    const openAdd = () => {
        setIsEdit(false);
        setEditId(null);
        setTen("");
        setMoTa("");
        setOpen(true);
    };
    const openEdit = (row) => {
        setIsEdit(true);
        setEditId(row.id_danh_muc);
        setTen(row.ten_danh_muc);
        setMoTa(row.mo_ta ?? "");
        setOpen(true);
    };
    const save = async () => {
        if (!isDoanhNghiep) {
            enqueueSnackbar("Bạn không có quyền thực hiện thao tác này.", {
                variant: "warning",
            });
            return;
        }
        if (!ten.trim())
            return;
        setBusy(true);
        try {
            let id_dn = enterpriseId ?? user?.id_doanh_nghiep ?? null;
            if (!id_dn) {
                try {
                    const id = await layIdDoanhNghiepDauTien();
                    if (id) {
                        id_dn = id;
                        setEnterpriseId(id_dn);
                    }
                }
                catch { }
            }
            if (!id_dn)
                throw new Error("Không xác định được doanh nghiệp để lưu danh mục");
            if (isEdit && editId) {
                // Không gửi id_doanh_nghiep khi cập nhật để tránh 403 do kiểm tra chuyển DN
                await capNhatDanhMuc(editId, {
                    ten_danh_muc: ten.trim(),
                    mo_ta: moTa.trim(),
                });
                enqueueSnackbar("Cập nhật danh mục thành công!", {
                    variant: "success",
                });
            }
            else {
                await taoDanhMuc({
                    ten_danh_muc: ten.trim(),
                    mo_ta: moTa.trim(),
                    id_doanh_nghiep: id_dn,
                });
                enqueueSnackbar("Thêm danh mục thành công!", { variant: "success" });
            }
            const s = (await layTatCaDanhMuc({ id_doanh_nghiep: id_dn })).list;
            setData(s);
            setOpen(false);
        }
        catch (e) {
            enqueueSnackbar(e?.response?.data?.message || "Lỗi", {
                variant: "error",
            });
        }
        finally {
            setBusy(false);
        }
    };
    const openDelete = (row) => {
        setToDelete(row);
        setConfirmOpen(true);
    };
    const confirmDelete = async () => {
        if (!toDelete)
            return;
        try {
            await xoaDanhMuc(toDelete.id_danh_muc);
            setData((prev) => prev.filter((x) => x.id_danh_muc !== toDelete.id_danh_muc));
            enqueueSnackbar("Xoá danh mục thành công!", { variant: "success" });
        }
        catch (e) {
            enqueueSnackbar(e?.response?.data?.message || "Xoá thất bại", {
                variant: "error",
            });
        }
        finally {
            setConfirmOpen(false);
            setToDelete(null);
        }
    };
    return (_jsxs("div", { className: "w-full px-6 py-4", children: [_jsxs("div", { className: "flex items-end justify-between gap-4 mb-4", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-bold tracking-tight", children: "Qu\u1EA3n l\u00FD danh m\u1EE5c" }), _jsxs("p", { className: "text-sm text-gray-500 mt-1", children: ["T\u1ED5ng: ", data.length, " danh m\u1EE5c"] })] }), isDoanhNghiep && _jsx(AddButton, { onClick: openAdd })] }), _jsxs("form", { className: "flex items-center gap-2 bg-white p-2 rounded-xl border shadow-sm", onSubmit: (e) => e.preventDefault(), children: [_jsx("div", { className: "flex items-center gap-2 flex-1", children: _jsx("input", { value: q, onChange: (e) => setQ(e.target.value), placeholder: "T\u00ECm danh m\u1EE5c...", className: "flex-1 bg-transparent outline-none text-sm placeholder:text-gray-400 px-2", "aria-label": "T\u00ECm danh m\u1EE5c" }) }), _jsx("button", { type: "submit", className: "px-4 py-2 rounded-lg text-white font-semibold bg-[#DE6604] hover:bg-[#c45500] focus:outline-none focus:ring-2 focus:ring-[#DE6604]/30 transition", children: "T\u00ECm ki\u1EBFm" })] }), _jsx("div", { className: "mt-4 border rounded-xl overflow-hidden bg-white shadow-sm", children: _jsxs("table", { className: "w-full text-sm", children: [_jsx("thead", { className: "bg-gray-50", children: _jsxs("tr", { className: "text-left", children: [_jsx("th", { className: "px-4 py-3", children: "STT" }), _jsx("th", { className: "px-4 py-3", children: "M\u00E3 danh m\u1EE5c" }), _jsx("th", { className: "px-4 py-3", children: "T\u00EAn danh m\u1EE5c" }), _jsx("th", { className: "px-4 py-3", children: "M\u00F4 t\u1EA3" }), _jsx("th", { className: "px-4 py-3 text-center", children: "H\u00E0nh \u0111\u1ED9ng" })] }) }), _jsxs("tbody", { children: [view.map((r, idx) => (_jsxs("tr", { className: "border-t odd:bg-white even:bg-gray-50 hover:bg-orange-50/40 transition-colors", children: [_jsx("td", { className: "px-4 py-3", children: page * rpp + idx + 1 }), _jsx("td", { className: "px-4 py-3 font-semibold", children: r.id_danh_muc }), _jsx("td", { className: "px-4 py-3", children: r.ten_danh_muc }), _jsx("td", { className: "px-4 py-3", children: r.mo_ta }), _jsx("td", { className: "px-4 py-3", children: isDoanhNghiep ? (_jsxs("div", { className: "flex justify-center gap-3", children: [_jsx("div", { className: "cursor-pointer", onClick: () => openEdit(r), children: _jsx(EditButton, {}) }), _jsx("div", { className: "cursor-pointer", onClick: () => openDelete(r), children: _jsx(DeleteButton, {}) })] })) : (_jsx("div", { className: "text-center text-gray-400", children: "-" })) })] }, r.id_danh_muc))), view.length === 0 && (_jsx("tr", { children: _jsx("td", { colSpan: 5, className: "px-4 py-8 text-center text-gray-500", children: "Kh\u00F4ng t\u00ECm th\u1EA5y danh m\u1EE5c ph\u00F9 h\u1EE3p" }) }))] })] }) }), _jsx("div", { className: "flex justify-end mt-4", children: _jsx(TablePagination, { component: "div", count: data.length, page: page, onPageChange: (_, p) => setPage(p), rowsPerPage: rpp, onRowsPerPageChange: (e) => {
                        setRpp(parseInt(e.target.value, 10));
                        setPage(0);
                    }, rowsPerPageOptions: [5, 10, 20, 50], labelRowsPerPage: "S\u1ED1 d\u00F2ng m\u1ED7i trang" }) }), _jsxs(Dialog, { open: open, onClose: () => setOpen(false), fullWidth: true, maxWidth: "sm", children: [_jsx(DialogTitle, { children: isEdit ? "Sửa danh mục" : "Thêm danh mục" }), _jsxs(DialogContent, { children: [_jsx(TextField, { label: "T\u00EAn danh m\u1EE5c", fullWidth: true, value: ten, onChange: (e) => setTen(e.target.value), margin: "normal", required: true }), _jsx(TextField, { label: "M\u00F4 t\u1EA3", fullWidth: true, value: moTa, onChange: (e) => setMoTa(e.target.value), margin: "normal" })] }), _jsxs(DialogActions, { sx: { px: 3, pb: 2 }, children: [_jsx(Button, { onClick: () => setOpen(false), disabled: busy, variant: "text", children: "H\u1EE7y" }), _jsx(Button, { variant: "contained", onClick: save, disabled: busy || !ten.trim(), sx: {
                                    backgroundColor: "#DE6604",
                                    fontWeight: "bold",
                                    textTransform: "none",
                                    "&:hover": { backgroundColor: "#c45500" },
                                }, children: busy ? "Đang lưu..." : "Lưu" })] })] }), _jsx(ConfirmDeleteDialog, { open: confirmOpen, onClose: () => setConfirmOpen(false), onConfirm: confirmDelete, ten: toDelete?.ten_danh_muc || "", loai: "danh m\u1EE5c" })] }));
}
