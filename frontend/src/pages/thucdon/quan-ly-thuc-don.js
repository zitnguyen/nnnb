import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import AddButton from "../../components/admin/nut-them";
import { useEffect, useMemo, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { IconButton, Switch, Menu as MuiMenu, MenuItem, TablePagination, Tooltip, Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Checkbox, FormControlLabel, Chip, } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import PhotoIcon from "@mui/icons-material/Photo";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import SettingsIcon from "@mui/icons-material/Settings";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { layTatCaMonAnChuan, capNhatTrangThaiMonAn, xoaMonAn, layMonAnCuaHangTheoMapping, nhanMonVeCuaHang, xoaMonKhoiCuaHang, } from "../../api/mon-an-api";
import { useSearch } from "../../contexts/SearchContext";
import { useDebounce } from "use-debounce";
import ImageDialog from "../../components/admin/hop-thoai-hinh-anh";
import ThongTinDialog from "../../components/admin/hop-thoai-thong-tin";
import ConfirmDeleteDialog from "../../components/admin/hop-thoai-xac-nhan-xoa";
import { enqueueSnackbar } from "notistack";
import { useAuth } from "@/contexts/AuthProvider";
export default function QuanLyThucDon() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const role = Number(user?.id_vai_tro ?? 0);
    const storeId = Number(user?.id_cua_hang ?? 0);
    const isStoreManager = role === 2;
    const [menus, setMenus] = useState([]);
    const [addonsByDish, setAddonsByDish] = useState({});
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage] = useState(10);
    const [totalItems, setTotalItems] = useState(0);
    const { searchQuery } = useSearch();
    const [debouncedSearch] = useDebounce(searchQuery.trim(), 400);
    // popup menu
    const [anchorEl, setAnchorEl] = useState(null);
    const [menuId, setMenuId] = useState(null);
    // dialogs
    const [openImageDialog, setOpenImageDialog] = useState(false);
    const [selectedImage, setSelectedImage] = useState({ id_mon_an: 0, ten: "", url: "" });
    const [openInfoDialog, setOpenInfoDialog] = useState(false);
    const [selectedInfo, setSelectedInfo] = useState(null);
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [selectedMonAn, setSelectedMonAn] = useState(null);
    // ===== XEM món kèm: dialog chỉ xem =====
    const [openAddonView, setOpenAddonView] = useState(false);
    const [viewDishId, setViewDishId] = useState(null);
    // Không dùng mock nữa; sẽ hiển thị món kèm thật từ BE theo từng món
    const handleInfoSaved = (u) => setMenus((prev) => {
        const next = prev.map((m) => m.id_mon_an === u.id_mon_an ? { ...m, ...u } : m);
        updateUsedCategoryIds(next);
        return next;
    });
    const loadMenus = async () => {
        try {
            if (isStoreManager && storeId) {
                // Quản lý cửa hàng: lấy danh sách món theo mapping store
                const res = await layMonAnCuaHangTheoMapping(storeId);
                const list = (Array.isArray(res?.data) ? res.data : []);
                // Áp dụng search phía client nếu có
                const filtered = debouncedSearch
                    ? list.filter((it) => (it.ten_mon_an || "")
                        .toLowerCase()
                        .includes(debouncedSearch.toLowerCase()) ||
                        (it.mo_ta || "")
                            .toLowerCase()
                            .includes(debouncedSearch.toLowerCase()))
                    : list;
                setMenus(filtered);
                setTotalItems(filtered.length);
            }
            else {
                // Doanh nghiệp/quản trị: lấy danh sách món của DN
                const { items, total } = await layTatCaMonAnChuan(debouncedSearch || undefined, undefined, currentPage, rowsPerPage);
                setMenus((items || []));
                setTotalItems(total || (items || []).length || 0);
            }
            // Ghép addon thật từ BE nếu có
            setAddonsByDish((prev) => {
                const next = { ...prev };
                const source = (isStoreManager && storeId ? menus : menus) || [];
                (source || []).forEach((it) => {
                    next[it.id_mon_an] = (it.mon_phus || []);
                });
                return next;
            });
        }
        catch (err) {
            console.error("Lỗi khi tải menu:", err);
            setMenus([]);
            setTotalItems(0);
        }
    };
    useEffect(() => {
        setCurrentPage(1);
    }, [debouncedSearch]);
    useEffect(() => {
        loadMenus(); /* eslint-disable-line */
    }, [currentPage, debouncedSearch]);
    const handleToggle = (id_mon_an) => {
        const currentItem = menus.find((i) => i.id_mon_an === id_mon_an);
        if (!currentItem)
            return;
        const newStatus = !!!currentItem.kha_dung;
        capNhatTrangThaiMonAn(id_mon_an, newStatus)
            .then(() => {
            setMenus((prev) => prev.map((it) => it.id_mon_an === id_mon_an ? { ...it, kha_dung: newStatus } : it));
        })
            .catch(() => enqueueSnackbar("Cập nhật trạng thái thất bại", { variant: "error" }));
    };
    const handleMenuOpen = (e, id) => {
        setAnchorEl(e.currentTarget);
        setMenuId(id);
    };
    const handleMenuClose = () => {
        setAnchorEl(null);
        setMenuId(null);
    };
    const handleImageOpen = (ten, url) => {
        setSelectedImage({ ten, url, id_mon_an: menuId || 0 });
        setOpenImageDialog(true);
        handleMenuClose();
    };
    const handleDeleteMonAn = async (id) => {
        try {
            await xoaMonAn(id);
            enqueueSnackbar("Xóa món ăn thành công", { variant: "success" });
            setMenus((prev) => {
                const next = prev.filter((m) => m.id_mon_an !== id);
                updateUsedCategoryIds(next);
                return next;
            });
            notifyMenuChanged();
        }
        catch {
            enqueueSnackbar("Xóa món ăn thất bại", { variant: "error" });
        }
    };
    // Xóa món khỏi cửa hàng (role 2): gỡ mapping
    const handleRemoveFromStore = async (id_mon_an) => {
        if (!isStoreManager || !storeId)
            return;
        try {
            await xoaMonKhoiCuaHang(storeId, id_mon_an);
            enqueueSnackbar("Đã xóa món khỏi cửa hàng", { variant: "success" });
            setMenus((prev) => {
                const next = prev.filter((m) => m.id_mon_an !== id_mon_an);
                updateUsedCategoryIds(next);
                return next;
            });
            notifyMenuChanged();
        }
        catch (e) {
            enqueueSnackbar("Xóa món khỏi cửa hàng thất bại", { variant: "error" });
        }
    };
    // ====== IMPORT MODAL (role 2) ======
    const [openImport, setOpenImport] = useState(false);
    const [enterpriseList, setEnterpriseList] = useState([]);
    const [q, setQ] = useState("");
    const [picked, setPicked] = useState([]); // id_mon_an đã chọn
    const loadEnterpriseMenus = async () => {
        try {
            const { items } = await layTatCaMonAnChuan(undefined, undefined, 1, 500);
            setEnterpriseList((items || []));
        }
        catch (e) {
            console.error("Lỗi nạp món DN:", e);
            setEnterpriseList([]);
        }
    };
    const inStore = new Set(menus.map((m) => m.id_mon_an));
    const filteredEnterprise = useMemo(() => {
        const key = q.trim().toLowerCase();
        return enterpriseList
            .filter((it) => !isStoreManager || Number(it.id_cua_hang) !== storeId)
            .filter((it) => !key
            ? true
            : it.ten_mon_an?.toLowerCase().includes(key) ||
                it.mo_ta?.toLowerCase().includes(key));
    }, [enterpriseList, q, isStoreManager, storeId]);
    const togglePick = (id) => setPicked((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
    const handleImport = async () => {
        if (!picked.length) {
            enqueueSnackbar("Chưa chọn món nào", { variant: "info" });
            return;
        }
        if (!isStoreManager || !storeId) {
            enqueueSnackbar("Chỉ quản lý cửa hàng mới thực hiện thao tác này.", {
                variant: "warning",
            });
            return;
        }
        try {
            await nhanMonVeCuaHang(storeId, picked);
            enqueueSnackbar(`Đã nhận ${picked.length} món về cửa hàng`, {
                variant: "success",
            });
            setPicked([]);
            setOpenImport(false);
            // Reload danh sách từ API store để đảm bảo tồn tại sau reload
            await loadMenus();
        }
        catch (e) {
            enqueueSnackbar("Nhận món thất bại", { variant: "error" });
        }
    };
    // mở dialog xem addon
    const openViewAddons = (dishId) => {
        setViewDishId(dishId);
        setOpenAddonView(true);
    };
    const addonsOfViewDish = useMemo(() => (viewDishId ? addonsByDish[viewDishId] || [] : []), [viewDishId, addonsByDish]);
    // thông báo cho trang danh mục reload khi menu thay đổi
    const notifyMenuChanged = useCallback(() => {
        try {
            localStorage.setItem("menuChanged", String(Date.now()));
        }
        catch { }
        window.dispatchEvent(new Event("menu:changed"));
    }, []);
    const updateUsedCategoryIds = useCallback((list) => {
        const ids = Array.from(new Set(list
            .map((m) => Number(m.id_danh_muc))
            .filter((x) => Number.isFinite(x))));
        try {
            localStorage.setItem("menu:usedCategoryIds", JSON.stringify(ids));
        }
        catch { }
    }, []);
    return (_jsxs("div", { className: "flex min-h-screen bg-white", children: [_jsx("div", { className: "flex-1 flex flex-col", children: _jsxs("main", { className: "flex-1 p-6", children: [_jsxs("div", { className: "flex justify-between items-center mb-6", children: [_jsx("h2", { className: "text-xl font-bold", children: "Qu\u1EA3n l\u00FD m\u00F3n \u0103n" }), role === 4 && (_jsx(AddButton, { onClick: () => navigate("/admin/mon-an/them") })), role === 2 && (_jsx(AddButton, { onClick: () => {
                                        setOpenImport(true);
                                        if (!enterpriseList.length)
                                            loadEnterpriseMenus();
                                    } }))] }), _jsx("div", { className: "border border-e-black-300 rounded-xl overflow-hidden shadow-sm", children: _jsxs("table", { className: "min-w-full text-center bg-white", children: [_jsx("thead", { className: "bg-white-100", children: _jsxs("tr", { children: [_jsx("th", { className: "px-4 py-2", children: "STT" }), _jsx("th", { className: "px-4 py-2", children: "M\u00E3 M\u00F3n" }), _jsx("th", { className: "px-4 py-2", children: "M\u00E3 Danh M\u1EE5c" }), _jsx("th", { className: "px-4 py-2", children: "T\u00EAn M\u00F3n" }), _jsx("th", { className: "px-4 py-2", children: "M\u00F4 t\u1EA3" }), _jsx("th", { className: "px-4 py-2", children: "Gi\u00E1" }), _jsx("th", { className: "px-4 py-2", children: "M\u00F3n k\u00E8m" }), _jsx("th", { className: "px-4 py-2", children: "Tr\u1EA1ng th\u00E1i" }), _jsx("th", { className: "px-4 py-2", children: "H\u00E0nh \u0110\u1ED9ng" })] }) }), _jsx("tbody", { children: menus.map((item, idx) => {
                                            const stt = (currentPage - 1) * rowsPerPage + idx + 1;
                                            const addons = addonsByDish[item.id_mon_an] || [];
                                            const top3 = addons.slice(0, 3);
                                            const remain = Math.max(0, addons.length - 3);
                                            return (_jsxs("tr", { className: "hover:bg-white-50 border-t border-black-200", children: [_jsx("td", { className: "px-4 py-2", children: stt }), _jsx("td", { className: "px-4 py-2", children: item.id_mon_an }), _jsx("td", { className: "px-4 py-2", children: item.id_danh_muc ?? item.danh_muc?.id_danh_muc ?? "-" }), _jsx("td", { className: "px-4 py-2", children: item.ten_mon_an }), _jsx("td", { className: "px-4 py-2", children: item.mo_ta }), _jsxs("td", { className: "px-4 py-2", children: [Number(item.gia).toLocaleString(), "\u0111"] }), _jsx("td", { className: "px-4 py-2", children: addons.length === 0 ? (_jsx("span", { className: "text-gray-700", children: "\u2014" })) : (_jsxs("div", { className: "flex items-center justify-center gap-1 flex-wrap", children: [top3.map((a) => (_jsx(Chip, { label: a.ten_tuy_chon, size: "small", sx: { bgcolor: "#f3f4f6", color: "#111827" } }, a.id_mon_phu))), remain > 0 && (_jsx(Chip, { label: `+${remain}`, size: "small", sx: { bgcolor: "#e5e7eb", color: "#111827" } })), _jsx(Tooltip, { title: "Xem t\u1EA5t c\u1EA3 m\u00F3n k\u00E8m", arrow: true, children: _jsx(IconButton, { size: "small", onClick: () => openViewAddons(item.id_mon_an), "aria-label": "Xem m\u00F3n k\u00E8m", children: _jsx(VisibilityIcon, { fontSize: "small" }) }) })] })) }), _jsx("td", { className: "px-4 py-2", children: _jsx(Switch, { checked: !!item.kha_dung, onChange: () => handleToggle(item.id_mon_an), sx: {
                                                                "& .MuiSwitch-thumb": {
                                                                    backgroundColor: !!item.kha_dung
                                                                        ? "#2ABC2A"
                                                                        : "#F20F0F",
                                                                },
                                                                "& .MuiSwitch-track": {
                                                                    backgroundColor: !!item.kha_dung
                                                                        ? "#C8FACC"
                                                                        : "#FFD6D6",
                                                                    opacity: 1,
                                                                },
                                                                "& .MuiSwitch-switchBase.Mui-checked": {
                                                                    color: !!item.kha_dung ? "#2ABC2A" : "#F20F0F",
                                                                },
                                                                "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                                                                    backgroundColor: !!item.kha_dung
                                                                        ? "#C8FACC"
                                                                        : "#FFD6D6",
                                                                    opacity: 1,
                                                                },
                                                            } }) }), _jsx("td", { className: "px-4 py-2", children: _jsxs("div", { className: "flex justify-center", children: [_jsx(IconButton, { onClick: (e) => handleMenuOpen(e, item.id_mon_an), children: _jsx(MoreVertIcon, {}) }), _jsx(MuiMenu, { anchorEl: anchorEl, open: menuId === item.id_mon_an, onClose: handleMenuClose, anchorOrigin: {
                                                                        vertical: "bottom",
                                                                        horizontal: "right",
                                                                    }, transformOrigin: {
                                                                        vertical: "top",
                                                                        horizontal: "right",
                                                                    }, children: isStoreManager ? (_jsxs(MenuItem, { onClick: () => {
                                                                            setSelectedMonAn(item);
                                                                            setOpenDeleteDialog(true);
                                                                            handleMenuClose();
                                                                        }, children: [_jsx(DeleteIcon, { sx: { fontSize: 20, mr: 1 } }), "X\u00F3a m\u00F3n \u0103n kh\u1ECFi c\u1EEDa h\u00E0ng"] })) : (_jsxs(_Fragment, { children: [_jsxs(MenuItem, { onClick: () => handleImageOpen(item.ten_mon_an, item.url_hinh), children: [_jsx(PhotoIcon, { sx: { fontSize: 20, mr: 1 } }), "H\u00ECnh \u1EA2nh"] }), _jsxs(MenuItem, { onClick: () => {
                                                                                    setSelectedInfo(item);
                                                                                    setOpenInfoDialog(true);
                                                                                    handleMenuClose();
                                                                                }, children: [_jsx(SettingsIcon, { sx: { fontSize: 20, mr: 1 } }), "Th\u00F4ng Tin"] }), _jsxs(MenuItem, { onClick: () => {
                                                                                    setSelectedMonAn(item);
                                                                                    setOpenDeleteDialog(true);
                                                                                    handleMenuClose();
                                                                                }, children: [_jsx(DeleteIcon, { sx: { fontSize: 20, mr: 1 } }), " ", "X\u00F3a"] })] })) })] }) })] }, item.id_mon_an));
                                        }) })] }) }), _jsxs("div", { className: "flex justify-end mt-4", children: [_jsx(TablePagination, { component: "div", count: totalItems, page: currentPage - 1, onPageChange: (_, newPage) => setCurrentPage(newPage + 1), rowsPerPage: rowsPerPage, rowsPerPageOptions: [10], labelRowsPerPage: "S\u1ED1 d\u00F2ng m\u1ED7i trang" }), _jsx(ImageDialog, { open: openImageDialog, onClose: () => setOpenImageDialog(false), tenMon: selectedImage.ten, urlHinh: selectedImage.url, idMonAn: selectedImage.id_mon_an, onImageUpdated: (newUrl) => {
                                        if (!newUrl)
                                            return;
                                        setMenus((prev) => prev.map((it) => it.id_mon_an === selectedImage.id_mon_an
                                            ? { ...it, url_hinh: newUrl }
                                            : it));
                                        setSelectedImage((si) => ({ ...si, url: newUrl }));
                                    } }), !isStoreManager && (_jsx(ThongTinDialog, { open: openInfoDialog, onClose: () => setOpenInfoDialog(false), monAn: selectedInfo, onSaved: handleInfoSaved })), _jsx(ConfirmDeleteDialog, { open: openDeleteDialog, onClose: () => setOpenDeleteDialog(false), onConfirm: () => {
                                        if (!selectedMonAn)
                                            return;
                                        if (isStoreManager && storeId) {
                                            handleRemoveFromStore(selectedMonAn.id_mon_an);
                                        }
                                        else {
                                            handleDeleteMonAn(selectedMonAn.id_mon_an);
                                        }
                                        setOpenDeleteDialog(false);
                                    }, ten: selectedMonAn?.ten_mon_an, loai: "m\u00F3n \u0103n" })] })] }) }), _jsxs(Dialog, { fullWidth: true, maxWidth: "md", open: openImport && role === 2, onClose: () => setOpenImport(false), children: [_jsx(DialogTitle, { children: "Nh\u1EADn m\u00F3n t\u1EEB Doanh nghi\u1EC7p" }), _jsxs(DialogContent, { dividers: true, children: [_jsx("div", { className: "mb-3", children: _jsx(TextField, { value: q, onChange: (e) => setQ(e.target.value), placeholder: "T\u00ECm theo t\u00EAn m\u00F3n ho\u1EB7c m\u00F4 t\u1EA3\u2026", fullWidth: true, size: "small" }) }), _jsx("div", { className: "border rounded-lg overflow-hidden", children: _jsxs("table", { className: "min-w-full bg-white", children: [_jsx("thead", { className: "bg-gray-50", children: _jsxs("tr", { children: [_jsx("th", { className: "px-3 py-2 w-10" }), _jsx("th", { className: "px-3 py-2", children: "M\u00E3" }), _jsx("th", { className: "px-3 py-2", children: "M\u00E3 Danh M\u1EE5c" }), _jsx("th", { className: "px-3 py-2", children: "T\u00EAn m\u00F3n" }), _jsx("th", { className: "px-3 py-2", children: "M\u00F4 t\u1EA3" }), _jsx("th", { className: "px-3 py-2", children: "M\u00F3n k\u00E8m" }), _jsx("th", { className: "px-3 py-2", children: "Gi\u00E1" })] }) }), _jsxs("tbody", { children: [filteredEnterprise.map((m) => {
                                                    const addons = (m.mon_phus || []);
                                                    const top3 = addons.slice(0, 3);
                                                    const remain = Math.max(0, addons.length - 3);
                                                    return (_jsxs("tr", { className: "border-t", children: [_jsx("td", { className: "px-3 py-2", children: _jsx(FormControlLabel, { control: _jsx(Checkbox, { checked: picked.includes(m.id_mon_an), onChange: () => togglePick(m.id_mon_an), disabled: inStore.has(m.id_mon_an) }), label: "" }) }), _jsx("td", { className: "px-3 py-2", children: m.id_mon_an }), _jsx("td", { className: "px-3 py-2", children: m.id_danh_muc ?? m.danh_muc?.id_danh_muc ?? "-" }), _jsx("td", { className: "px-3 py-2", children: m.ten_mon_an }), _jsx("td", { className: "px-3 py-2", children: m.mo_ta }), _jsx("td", { className: "px-3 py-2", children: addons.length === 0 ? (_jsx("span", { className: "text-gray-500", children: "\u2014" })) : (_jsxs("div", { className: "flex items-center gap-1 flex-wrap", children: [top3.map((a) => (_jsx(Chip, { label: a.ten_tuy_chon, size: "small", sx: { bgcolor: "#f3f4f6", color: "#111827" } }, a.id_mon_phu))), remain > 0 && (_jsx(Chip, { label: `+${remain}`, size: "small", sx: { bgcolor: "#e5e7eb", color: "#111827" } }))] })) }), _jsxs("td", { className: "px-3 py-2", children: [Number(m.gia).toLocaleString(), "\u0111"] })] }, m.id_mon_an));
                                                }), filteredEnterprise.length === 0 && (_jsx("tr", { children: _jsx("td", { className: "px-3 py-6 text-center text-gray-500", colSpan: 7, children: "Kh\u00F4ng c\u00F3 m\u00F3n ph\u00F9 h\u1EE3p" }) }))] })] }) })] }), _jsxs(DialogActions, { children: [_jsx(Button, { onClick: () => setOpenImport(false), children: "H\u1EE7y" }), _jsx(Button, { variant: "contained", onClick: handleImport, children: "Nh\u1EADn v\u1EC1 c\u1EEDa h\u00E0ng" })] })] }), _jsxs(Dialog, { open: openAddonView, onClose: () => setOpenAddonView(false), maxWidth: "sm", fullWidth: true, children: [_jsx(DialogTitle, { children: "M\u00F3n k\u00E8m" }), _jsx(DialogContent, { dividers: true, children: addonsOfViewDish.length === 0 ? (_jsx("div", { className: "text-gray-600 text-center py-6", children: "Kh\u00F4ng c\u00F3 m\u00F3n k\u00E8m" })) : (_jsxs("table", { className: "min-w-full", children: [_jsx("thead", { className: "bg-gray-50", children: _jsxs("tr", { children: [_jsx("th", { className: "px-3 py-2 text-left", children: "T\u00EAn" }), _jsx("th", { className: "px-3 py-2 text-left", children: "Ph\u1EE5 thu" })] }) }), _jsx("tbody", { children: addonsOfViewDish.map((a) => (_jsxs("tr", { className: "border-t", children: [_jsx("td", { className: "px-3 py-2", children: a.ten_tuy_chon }), _jsxs("td", { className: "px-3 py-2", children: [(Number(a.gia_tuy_chon) || 0).toLocaleString(), "\u0111"] })] }, a.id_mon_phu))) })] })) }), _jsx(DialogActions, { children: _jsx(Button, { onClick: () => setOpenAddonView(false), children: "\u0110\u00F3ng" }) })] })] }));
}
