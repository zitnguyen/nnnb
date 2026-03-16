import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from "react";
import { Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Table, TableHead, TableRow, TableCell, TableBody, IconButton, Checkbox, FormControlLabel, InputAdornment, TablePagination, } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import { useSnackbar } from "notistack";
import { useDebounce } from "use-debounce";
import { useAuth } from "@/contexts/AuthProvider";
import { layDanhSachMonPhu, taoMonPhu, capNhatMonPhu, xoaMonPhu, } from "@/api/mon-phu-api";
import { layTatCaMonAnChuan, ganMonPhu } from "@/api/mon-an-api";
import { layMonPhuTheoId } from "@/api/mon-phu-api";
import { layIdDoanhNghiepDauTien } from "@/api/doanh-nghiep-api";
export default function QuanLyMonKem() {
    const { enqueueSnackbar } = useSnackbar();
    const { user } = useAuth();
    const role = Number(user?.id_vai_tro ?? 0);
    const readOnly = !(role === 4 || role === 6); // cho phép 4/6 chỉnh sửa
    const [enterpriseId, setEnterpriseId] = useState(user?.id_doanh_nghiep ?? null);
    // Effective enterprise ID used everywhere (either selected enterpriseId or user's bound DN)
    const effectiveEnterprise = enterpriseId ?? user?.id_doanh_nghiep ?? null;
    // ====== State danh sách + tìm kiếm + phân trang ======
    const [loading, setLoading] = useState(false);
    const [monKemList, setMonKemList] = useState([]);
    const [q, setQ] = useState("");
    const [qDebounced] = useDebounce(q.trim().toLowerCase(), 300);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalItems, setTotalItems] = useState(0);
    // ====== Dialog thêm/sửa ======
    const [open, setOpen] = useState(false);
    const [editId, setEditId] = useState(null);
    const [ten, setTen] = useState("");
    const [phuThu, setPhuThu] = useState(""); // giữ string để dễ nhập
    const [hienThi, setHienThi] = useState(true);
    const [] = useState(null); // giữ placeholder để tránh lỗi tham chiếu cũ
    // ====== Khối chọn món chính áp dụng ======
    const [openDishPicker, setOpenDishPicker] = useState(false);
    const [loadingDishes, setLoadingDishes] = useState(false);
    const [dishOptions, setDishOptions] = useState([]);
    const [selectedDishIds, setSelectedDishIds] = useState([]);
    const [dishSearch, setDishSearch] = useState("");
    const [dishSearchDebounced] = useDebounce(dishSearch.trim(), 300);
    // ====== Dialog xác nhận xoá ======
    const [openConfirm, setOpenConfirm] = useState(false);
    const [deleteId, setDeleteId] = useState(null);
    // (Bỏ phần "Đang áp dụng cho" ngoài trang chính)
    // Lấy enterpriseId nếu user không có sẵn
    useEffect(() => {
        const ensureEnterprise = async () => {
            if (enterpriseId)
                return;
            try {
                const id = await layIdDoanhNghiepDauTien();
                if (id)
                    setEnterpriseId(id);
            }
            catch { }
        };
        ensureEnterprise();
    }, [enterpriseId]);
    // ====== Load dữ liệu (server-side) ======
    useEffect(() => {
        (async () => {
            // Nếu chưa xác định doanh nghiệp, chờ để tránh 403/flicker.
            if (!effectiveEnterprise)
                return;
            setLoading(true);
            try {
                const res = await layDanhSachMonPhu({
                    page: page + 1,
                    perPage: rowsPerPage,
                    search: qDebounced || undefined,
                    id_doanh_nghiep: effectiveEnterprise ?? undefined,
                    active: 1,
                });
                const items = res?.data?.data || [];
                const mapped = items.map((it) => ({
                    id: Number(it.id_mon_phu),
                    ten: String(it.ten_tuy_chon || ""),
                    phu_thu: Number(it.gia_tuy_chon || 0),
                    hien_thi: !!it.active,
                }));
                setMonKemList(mapped);
                setTotalItems(Number(res?.data?.total ?? mapped.length));
            }
            catch (e) {
                console.error("Lỗi tải danh sách món kèm:", e);
                setMonKemList([]);
                setTotalItems(0);
            }
            finally {
                setLoading(false);
            }
        })();
    }, [page, rowsPerPage, qDebounced, enterpriseId, effectiveEnterprise]);
    // (Đã bỏ chức năng gắn vào món ăn)
    // ====== Lọc & sắp xếp (tên ASC) ======
    // Server-side paging; view == list hiện tại, paged == monKemList
    const view = useMemo(() => monKemList, [monKemList]);
    const paged = useMemo(() => monKemList, [monKemList]);
    // Nạp danh sách món chính khi mở popup chọn hoặc khi tìm kiếm đổi
    useEffect(() => {
        if (!openDishPicker)
            return;
        (async () => {
            setLoadingDishes(true);
            try {
                const { items } = await layTatCaMonAnChuan(dishSearchDebounced || undefined, undefined, 1, 200);
                const mapped = (items || [])
                    .map((m) => ({
                    id: Number(m.id_mon_an || m.id),
                    ten: String(m.ten_mon_an || m.ten || ""),
                }))
                    .filter((x) => x.id && x.ten);
                setDishOptions(mapped);
            }
            catch (e) {
                setDishOptions([]);
            }
            finally {
                setLoadingDishes(false);
            }
        })();
    }, [openDishPicker, dishSearchDebounced]);
    // ====== Dialog hành vi ======
    const handleOpen = (id) => {
        if (readOnly)
            return;
        setOpen(true);
        if (id) {
            const found = monKemList.find((m) => m.id === id);
            setEditId(id);
            setTen(found.ten);
            setPhuThu(String(found.phu_thu ?? 0));
            setHienThi(found.hien_thi ?? true);
            setSelectedDishIds([]);
            // Tải ngược danh sách món đang dùng để hiện sẵn khi sửa
            (async () => {
                try {
                    const res = await layMonPhuTheoId(id);
                    const data = (res?.data || res);
                    const monAns = (data?.mon_ans || []);
                    const ids = monAns
                        .map((m) => Number(m.id_mon_an || m.id))
                        .filter((x) => !!x);
                    setSelectedDishIds(ids);
                    // Bảo đảm dishOptions có tên các món đã gán để hiển thị đẹp
                    if (monAns.length) {
                        setDishOptions((prev) => {
                            const map = new Map(prev.map((d) => [d.id, d]));
                            monAns.forEach((m) => {
                                const idv = Number(m.id_mon_an || m.id);
                                const tenv = String(m.ten_mon_an || m.ten || "");
                                if (idv && tenv && !map.has(idv)) {
                                    map.set(idv, { id: idv, ten: tenv });
                                }
                            });
                            return Array.from(map.values());
                        });
                    }
                }
                catch { }
            })();
        }
        else {
            setEditId(null);
            setTen("");
            setPhuThu("");
            setHienThi(true);
            setSelectedDishIds([]);
        }
    };
    const handleClose = () => {
        setOpen(false);
        setEditId(null);
        setTen("");
        setPhuThu("");
        setHienThi(true);
        setSelectedDishIds([]);
    };
    const handleSave = async () => {
        const tenTrim = ten.trim();
        const phu = Number(phuThu || 0);
        if (!tenTrim) {
            enqueueSnackbar("Vui lòng nhập tên món kèm", { variant: "warning" });
            return;
        }
        if (Number.isNaN(phu) || phu < 0) {
            enqueueSnackbar("Phụ thu không hợp lệ", { variant: "warning" });
            return;
        }
        // chặn trùng tên (không phân biệt hoa/thường, trim)
        const exists = monKemList.some((m) => m.ten.trim().toLowerCase() === tenTrim.toLowerCase() && m.id !== editId);
        if (exists) {
            enqueueSnackbar("Tên món kèm đã tồn tại", { variant: "error" });
            return;
        }
        try {
            // Backend sẽ tự gắn doanh nghiệp theo user đăng nhập; không cần gửi id_doanh_nghiep
            if (editId) {
                await capNhatMonPhu(editId, {
                    ten_tuy_chon: tenTrim,
                    gia_tuy_chon: phu,
                    active: hienThi ? 1 : 0,
                });
                enqueueSnackbar("Đã cập nhật món kèm", { variant: "success" });
                // Gán món kèm này vào các món chính đã chọn (dùng pivot), KHÔNG tạo bản ghi trùng
                if (selectedDishIds.length) {
                    for (const dishId of selectedDishIds) {
                        try {
                            await ganMonPhu(dishId, [editId]);
                        }
                        catch { }
                    }
                }
            }
            else {
                // Bắt buộc chọn ít nhất 1 món chính để áp dụng
                if (selectedDishIds.length === 0) {
                    enqueueSnackbar("Vui lòng chọn ít nhất 1 món chính áp dụng", {
                        variant: "warning",
                    });
                    return;
                }
                // Tạo duy nhất 1 món kèm đại diện; ưu tiên không gắn trực tiếp, fallback gắn vào món đầu nếu BE yêu cầu
                let res;
                try {
                    res = await taoMonPhu({
                        ten_tuy_chon: tenTrim,
                        gia_tuy_chon: phu,
                        active: hienThi ? 1 : 0,
                    });
                }
                catch (err) {
                    // Fallback nếu BE yêu cầu id_mon_an không được null
                    const primary = selectedDishIds[0];
                    res = await taoMonPhu({
                        ten_tuy_chon: tenTrim,
                        gia_tuy_chon: phu,
                        active: hienThi ? 1 : 0,
                        id_mon_an: primary,
                    });
                }
                enqueueSnackbar("Đã thêm món kèm", { variant: "success" });
                // Lấy id món kèm vừa tạo và gán vào N món chính qua pivot
                try {
                    const created = (res?.data || res);
                    const newAddonId = created?.id_mon_phu || created?.data?.id_mon_phu || created?.id;
                    if (newAddonId) {
                        for (const dishId of selectedDishIds) {
                            try {
                                await ganMonPhu(dishId, [Number(newAddonId)]);
                            }
                            catch { }
                        }
                    }
                }
                catch { }
            }
            // reload list (stay on current page)
            const res = await layDanhSachMonPhu({
                page: page + 1,
                perPage: rowsPerPage,
                search: qDebounced || undefined,
                id_doanh_nghiep: effectiveEnterprise ?? undefined,
                active: 1,
            });
            const items = res?.data?.data || [];
            const mapped = items.map((it) => ({
                id: Number(it.id_mon_phu),
                ten: String(it.ten_tuy_chon || ""),
                phu_thu: Number(it.gia_tuy_chon || 0),
                hien_thi: !!it.active,
            }));
            setMonKemList(mapped);
            setTotalItems(Number(res?.data?.total ?? mapped.length));
            handleClose();
        }
        catch (e) {
            const details = e?.response?.data?.details;
            const detailVals = details && typeof details === "object"
                ? Object.values(details)
                : undefined;
            const firstDetail = Array.isArray(detailVals) && detailVals.length > 0
                ? detailVals[0]?.[0]
                : undefined;
            const msg = firstDetail || e?.response?.data?.message || "Không thể lưu món kèm";
            enqueueSnackbar(String(msg), { variant: "error" });
        }
    };
    const askDelete = (id) => {
        if (readOnly)
            return;
        setDeleteId(id);
        setOpenConfirm(true);
    };
    const confirmDelete = async () => {
        if (!deleteId)
            return;
        try {
            const detail = (await xoaMonPhu(deleteId, { force: 1 }));
            // reload list current page (if empty reduce page)
            const nextPage = page;
            const res = await layDanhSachMonPhu({
                page: nextPage + 1,
                perPage: rowsPerPage,
                search: qDebounced || undefined,
                id_doanh_nghiep: enterpriseId ?? undefined,
                active: 1,
            });
            const items = res?.data?.data || [];
            const mapped = items.map((it) => ({
                id: Number(it.id_mon_phu),
                ten: String(it.ten_tuy_chon || ""),
                phu_thu: Number(it.gia_tuy_chon || 0),
                hien_thi: !!it.active,
            }));
            setMonKemList(mapped);
            setTotalItems(Number(res?.data?.total ?? mapped.length));
            const count = detail?.data?.so_mon_an_da_go ?? detail?.so_mon_an_da_go;
            if (typeof count === "number") {
                enqueueSnackbar(`Đã xoá món kèm và gỡ khỏi ${count} món ăn`, {
                    variant: "success",
                });
            }
            else {
                enqueueSnackbar("Đã xoá món kèm", { variant: "success" });
            }
        }
        catch (e) {
            const msg = e?.response?.data?.message || "Không thể xoá món kèm";
            enqueueSnackbar(msg, { variant: "error" });
        }
        finally {
            setOpenConfirm(false);
            setDeleteId(null);
        }
    };
    // ====== UI ======
    return (_jsxs("div", { className: "p-6", children: [_jsxs("div", { className: "flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4", children: [_jsx("h2", { className: "text-xl font-bold", children: "Qu\u1EA3n l\u00FD m\u00F3n k\u00E8m" }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx(TextField, { size: "small", placeholder: "T\u00ECm theo t\u00EAn\u2026", value: q, onChange: (e) => {
                                    setQ(e.target.value);
                                    setPage(0);
                                }, InputProps: {
                                    startAdornment: (_jsx(InputAdornment, { position: "start", children: _jsx(SearchIcon, { fontSize: "small" }) })),
                                } }), _jsx(Button, { variant: "contained", startIcon: _jsx(AddIcon, {}), onClick: () => handleOpen(), disabled: readOnly, children: "Th\u00EAm m\u00F3n k\u00E8m" })] })] }), _jsxs("div", { className: "border rounded-xl overflow-hidden", children: [_jsxs(Table, { size: "small", children: [_jsx(TableHead, { children: _jsxs(TableRow, { children: [_jsx(TableCell, { width: 80, children: "STT" }), _jsx(TableCell, { children: "T\u00EAn m\u00F3n k\u00E8m" }), _jsx(TableCell, { width: 160, align: "right", children: "Ph\u1EE5 thu" }), _jsx(TableCell, { width: 140, align: "center", children: "Hi\u1EC3n th\u1ECB" }), _jsx(TableCell, { width: 140, align: "right", children: "H\u00E0nh \u0111\u1ED9ng" })] }) }), _jsxs(TableBody, { children: [!loading &&
                                        paged.map((mon, idx) => (_jsxs(TableRow, { hover: true, children: [_jsx(TableCell, { children: page * rowsPerPage + idx + 1 }), _jsx(TableCell, { children: mon.ten }), _jsxs(TableCell, { align: "right", children: [(mon.phu_thu ?? 0).toLocaleString("vi-VN"), " \u0111"] }), _jsx(TableCell, { align: "center", children: _jsx(Checkbox, { checked: !!mon.hien_thi, disabled: true }) }), _jsxs(TableCell, { align: "right", children: [_jsx(IconButton, { color: "primary", onClick: () => handleOpen(mon.id), disabled: readOnly, children: _jsx(EditIcon, {}) }), _jsx(IconButton, { color: "error", onClick: () => askDelete(mon.id), disabled: readOnly, children: _jsx(DeleteIcon, {}) })] })] }, mon.id))), !loading && paged.length === 0 && (_jsx(TableRow, { children: _jsx(TableCell, { colSpan: 5, align: "center", style: { padding: "24px" }, children: "Kh\u00F4ng c\u00F3 d\u1EEF li\u1EC7u" }) }))] })] }), _jsx("div", { className: "flex justify-end", children: _jsx(TablePagination, { component: "div", count: totalItems, page: page, onPageChange: (_, p) => setPage(p), rowsPerPage: rowsPerPage, onRowsPerPageChange: (e) => {
                                setRowsPerPage(parseInt(e.target.value, 10));
                                setPage(0);
                            }, rowsPerPageOptions: [5, 10, 25], labelRowsPerPage: "S\u1ED1 d\u00F2ng m\u1ED7i trang" }) })] }), _jsxs(Dialog, { open: open, onClose: handleClose, fullWidth: true, maxWidth: "sm", children: [_jsx(DialogTitle, { children: editId ? "Sửa món kèm" : "Thêm món kèm" }), _jsx(DialogContent, { dividers: true, children: _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-3", children: [_jsx(TextField, { label: "T\u00EAn m\u00F3n k\u00E8m", value: ten, onChange: (e) => setTen(e.target.value), autoFocus: true, fullWidth: true }), _jsx(TextField, { label: "Ph\u1EE5 thu (VND)", type: "number", inputProps: { min: 0, step: 1000 }, value: phuThu, onChange: (e) => setPhuThu(e.target.value), fullWidth: true }), _jsxs("div", { className: "md:col-span-2", children: [_jsxs("div", { className: "flex items-center justify-between mb-2", children: [_jsx("span", { className: "font-medium", children: "M\u00F3n ch\u00EDnh \u00E1p d\u1EE5ng" }), _jsx(Button, { size: "small", onClick: async () => {
                                                        setOpenDishPicker(true);
                                                        // dữ liệu sẽ được nạp theo dishSearchDebounced bên dưới
                                                    }, children: "Ch\u1ECDn m\u00F3n ch\u00EDnh" })] }), selectedDishIds.length > 0 ? (_jsxs("div", { className: "text-sm text-gray-600", children: ["\u0110\u00E3 ch\u1ECDn ", selectedDishIds.length, " m\u00F3n"] })) : (_jsx("div", { className: "text-sm text-gray-500", children: "Ch\u01B0a ch\u1ECDn m\u00F3n n\u00E0o" }))] }), _jsx("div", { className: "md:col-span-2", children: _jsx(FormControlLabel, { control: _jsx(Checkbox, { checked: hienThi, onChange: (e) => setHienThi(e.target.checked) }), label: "Hi\u1EC3n th\u1ECB cho kh\u00E1ch" }) })] }) }), _jsxs(DialogActions, { children: [_jsx(Button, { onClick: handleClose, children: "H\u1EE7y" }), _jsx(Button, { onClick: handleSave, variant: "contained", children: editId ? "Lưu" : "Thêm" })] })] }), _jsxs(Dialog, { open: openDishPicker, onClose: () => setOpenDishPicker(false), fullWidth: true, maxWidth: "sm", children: [_jsx(DialogTitle, { children: "Ch\u1ECDn m\u00F3n ch\u00EDnh" }), _jsxs(DialogContent, { dividers: true, children: [_jsx("div", { className: "mb-3", children: _jsx(TextField, { size: "small", fullWidth: true, placeholder: "T\u00ECm m\u00F3n theo t\u00EAn\u2026", value: dishSearch, onChange: (e) => setDishSearch(e.target.value), InputProps: {
                                        startAdornment: (_jsx(InputAdornment, { position: "start", children: _jsx(SearchIcon, { fontSize: "small" }) })),
                                    } }) }), _jsx("div", { className: "max-h-[60vh] overflow-auto", children: _jsxs(Table, { size: "small", children: [_jsx(TableHead, { children: _jsxs(TableRow, { children: [_jsx(TableCell, { width: 40 }), _jsx(TableCell, { children: "T\u00EAn m\u00F3n" })] }) }), _jsxs(TableBody, { children: [loadingDishes && (_jsx(TableRow, { children: _jsx(TableCell, { colSpan: 2, children: "\u0110ang t\u1EA3i\u2026" }) })), !loadingDishes &&
                                                    dishOptions.map((d) => (_jsxs(TableRow, { hover: true, children: [_jsx(TableCell, { children: _jsx(Checkbox, { checked: selectedDishIds.includes(d.id), onChange: () => setSelectedDishIds((s) => s.includes(d.id)
                                                                        ? s.filter((x) => x !== d.id)
                                                                        : [...s, d.id]) }) }), _jsx(TableCell, { children: d.ten })] }, d.id))), !loadingDishes && dishOptions.length === 0 && (_jsx(TableRow, { children: _jsx(TableCell, { colSpan: 2, children: "Kh\u00F4ng c\u00F3 m\u00F3n" }) }))] })] }) })] }), _jsxs(DialogActions, { children: [_jsx(Button, { onClick: () => setOpenDishPicker(false), children: "\u0110\u00F3ng" }), _jsx(Button, { onClick: () => setOpenDishPicker(false), variant: "contained", children: "Ch\u1ECDn" })] })] }), _jsxs(Dialog, { open: openConfirm, onClose: () => setOpenConfirm(false), maxWidth: "xs", fullWidth: true, children: [_jsx(DialogTitle, { children: "Xo\u00E1 m\u00F3n k\u00E8m?" }), _jsx(DialogContent, { dividers: true, children: "H\u00E0nh \u0111\u1ED9ng n\u00E0y kh\u00F4ng th\u1EC3 ho\u00E0n t\u00E1c." }), _jsxs(DialogActions, { children: [_jsx(Button, { onClick: () => setOpenConfirm(false), children: "H\u1EE7y" }), _jsx(Button, { onClick: confirmDelete, color: "error", variant: "contained", children: "Xo\u00E1" })] })] })] }));
}
