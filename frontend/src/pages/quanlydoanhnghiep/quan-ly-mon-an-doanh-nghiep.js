import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import AddButton from "@/components/admin/nut-them";
import ConfirmDeleteDialog from "@/components/admin/hop-thoai-xac-nhan-xoa";
import ImageDialog from "@/components/admin/hop-thoai-hinh-anh";
import ThongTinDialog from "@/components/admin/hop-thoai-thong-tin";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { IconButton, Menu as MuiMenu, MenuItem, TablePagination, Dialog, DialogTitle, DialogContent, DialogActions, Button, Chip, Tooltip, Switch, } from "@mui/material";
import PhotoIcon from "@mui/icons-material/Photo";
import EditIcon from "@mui/icons-material/Edit";
import SettingsIcon from "@mui/icons-material/Settings";
import DeleteIcon from "@mui/icons-material/Delete";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { enqueueSnackbar } from "notistack";
import { useDebounce } from "use-debounce";
import { useAuth } from "@/contexts/AuthProvider";
import { layIdDoanhNghiepDauTien } from "@/api/doanh-nghiep-api";
import { layTatCaMonAnChuan, capNhatTrangThaiMonAn, xoaMonAn, layMonAnTheoId, } from "@/api/mon-an-api";
export default function QuanLyMonAnDoanhNghiep() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const isDoanhNghiep = user?.id_vai_tro === 4 || user?.id_vai_tro === 6;
    const [enterpriseId, setEnterpriseId] = useState(user?.id_doanh_nghiep ?? null);
    const [q, setQ] = useState("");
    const [debouncedQ] = useDebounce(q.trim(), 300);
    const [menus, setMenus] = useState([]);
    // View-only add-ons for the selected dish (no local mocks)
    const [viewAddons, setViewAddons] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage] = useState(10);
    const [totalItems, setTotalItems] = useState(0);
    const [anchorEl, setAnchorEl] = useState(null);
    const [menuId, setMenuId] = useState(null);
    const [openImageDialog, setOpenImageDialog] = useState(false);
    const [selectedImage, setSelectedImage] = useState({ id_mon_an: 0, ten: "", url: "" });
    const [openInfoDialog, setOpenInfoDialog] = useState(false);
    const [selectedInfo, setSelectedInfo] = useState(null);
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [selectedMonAn, setSelectedMonAn] = useState(null);
    const [openAddonView, setOpenAddonView] = useState(false);
    const [viewDishId, setViewDishId] = useState(null);
    const [viewLoading, setViewLoading] = useState(false);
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
    const loadMenus = async () => {
        try {
            // Lọc theo doanh nghiệp chưa được BE hỗ trợ trực tiếp -> bỏ enterpriseId ở API layer.
            // Nếu cần lọc thêm theo danh mục, có thể truyền id_danh_muc làm tham số thứ 2.
            const { items, total } = await layTatCaMonAnChuan(debouncedQ || undefined, undefined, currentPage, rowsPerPage);
            // Chuẩn hoá field kha_dung từ 'active' của BE
            const list = (items || []).map((it) => ({
                ...it,
                kha_dung: typeof it.kha_dung !== "undefined" ? it.kha_dung : it.active,
            }));
            setMenus(list);
            setTotalItems(total || list.length);
        }
        catch (err) {
            console.error("Lỗi khi tải món DN:", err);
            setMenus([]);
            setTotalItems(0);
        }
    };
    useEffect(() => {
        setCurrentPage(1);
    }, [debouncedQ, enterpriseId]);
    useEffect(() => {
        if (!isDoanhNghiep)
            return;
        loadMenus(); // eslint-disable-line
    }, [currentPage, debouncedQ, enterpriseId, isDoanhNghiep]);
    const handleInfoSaved = (u) => setMenus((prev) => prev.map((m) => (m.id_mon_an === u.id_mon_an ? { ...m, ...u } : m)));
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
            setMenus((prev) => prev.filter((m) => m.id_mon_an !== id));
            setTotalItems((t) => Math.max(0, t - 1));
        }
        catch {
            enqueueSnackbar("Xóa món ăn thất bại", { variant: "error" });
        }
    };
    const openViewAddons = async (dish) => {
        setViewDishId(dish.id_mon_an);
        setViewLoading(true);
        setOpenAddonView(true);
        // Prefer data from list; if missing, fetch detail
        if (dish.mon_phus && dish.mon_phus.length) {
            const mapped = dish.mon_phus.map((a) => ({
                id: a.id_mon_phu,
                ten: a.ten_tuy_chon,
                phu_thu: a.gia_tuy_chon || 0,
            }));
            setViewAddons(mapped);
            setViewLoading(false);
            return;
        }
        try {
            const detail = await layMonAnTheoId(dish.id_mon_an);
            const data = detail?.data || detail;
            const mapped = (data?.mon_phus || []).map((a) => ({
                id: Number(a.id_mon_phu),
                ten: String(a.ten_tuy_chon || ""),
                phu_thu: Number(a.gia_tuy_chon || 0),
            }));
            setViewAddons(mapped);
        }
        catch (e) {
            console.error("Lỗi tải món kèm chi tiết:", e);
            setViewAddons([]);
        }
        finally {
            setViewLoading(false);
        }
    };
    if (!isDoanhNghiep) {
        return (_jsx("div", { className: "p-6", children: _jsx("h2", { className: "text-lg font-semibold", children: "B\u1EA1n kh\u00F4ng c\u00F3 quy\u1EC1n truy c\u1EADp trang n\u00E0y." }) }));
    }
    return (_jsxs("div", { className: "flex min-h-screen bg-white", children: [_jsx("div", { className: "flex-1 flex flex-col", children: _jsxs("main", { className: "flex-1 p-6", children: [_jsxs("div", { className: "flex items-end justify-between gap-4 mb-4", children: [_jsxs("div", { children: [_jsx("h2", { className: "text-2xl font-bold tracking-tight", children: "Qu\u1EA3n l\u00FD m\u00F3n \u0103n" }), _jsxs("p", { className: "text-sm text-gray-500 mt-1", children: ["T\u1ED5ng: ", totalItems, " m\u00F3n"] })] }), _jsx(AddButton, { onClick: () => navigate("/admin/mon-an/them") })] }), _jsxs("form", { className: "flex items-center gap-2 bg-white p-2 rounded-xl border shadow-sm mb-4", onSubmit: (e) => e.preventDefault(), children: [_jsx("input", { value: q, onChange: (e) => setQ(e.target.value), placeholder: "T\u00ECm m\u00F3n \u0103n, m\u00F4 t\u1EA3\u2026", className: "flex-1 bg-transparent outline-none text-sm placeholder:text-gray-400 px-2", "aria-label": "T\u00ECm m\u00F3n \u0103n" }), _jsx("button", { type: "submit", className: "px-4 py-2 rounded-lg text-white font-semibold bg-[#DE6604] hover:bg-[#c45500] focus:outline-none focus:ring-2 focus:ring-[#DE6604]/30 transition", children: "T\u00ECm ki\u1EBFm" })] }), _jsx("div", { className: "border rounded-xl overflow-hidden bg-white shadow-sm", children: _jsxs("table", { className: "w-full text-sm", children: [_jsx("thead", { className: "bg-gray-50", children: _jsxs("tr", { className: "text-left", children: [_jsx("th", { className: "px-4 py-3", children: "STT" }), _jsx("th", { className: "px-4 py-3", children: "M\u00E3 m\u00F3n" }), _jsx("th", { className: "px-4 py-3", children: "M\u00E3 danh m\u1EE5c" }), _jsx("th", { className: "px-4 py-3", children: "H\u00ECnh \u1EA3nh" }), _jsx("th", { className: "px-4 py-3", children: "T\u00EAn m\u00F3n" }), _jsx("th", { className: "px-4 py-3", children: "M\u00F4 t\u1EA3" }), _jsx("th", { className: "px-4 py-3", children: "Gi\u00E1" }), _jsx("th", { className: "px-4 py-3", children: "M\u00F3n k\u00E8m" }), _jsx("th", { className: "px-4 py-3", children: "Tr\u1EA1ng th\u00E1i" }), _jsx("th", { className: "px-4 py-3 text-center", children: "H\u00E0nh \u0111\u1ED9ng" })] }) }), _jsxs("tbody", { children: [menus.map((item, idx) => {
                                                const stt = (currentPage - 1) * rowsPerPage + idx + 1;
                                                const addons = (item.mon_phus || []).map((a) => ({
                                                    id: Number(a.id_mon_phu),
                                                    ten: String(a.ten_tuy_chon || ""),
                                                    phu_thu: Number(a.gia_tuy_chon || 0),
                                                }));
                                                const top3 = addons.slice(0, 3);
                                                const remain = Math.max(0, addons.length - 3);
                                                return (_jsxs("tr", { className: "border-t odd:bg-white even:bg-gray-50 hover:bg-orange-50/40 transition-colors", children: [_jsx("td", { className: "px-4 py-3", children: stt }), _jsx("td", { className: "px-4 py-3 font-semibold", children: item.id_mon_an }), _jsx("td", { className: "px-4 py-3", children: item.id_danh_muc ?? item.danh_muc?.id_danh_muc ?? "-" }), _jsx("td", { className: "px-4 py-3", children: item.url_hinh ? (_jsx("img", { src: item.url_hinh, alt: item.ten_mon_an, className: "w-12 h-12 object-cover rounded-md border" })) : (_jsx("span", { className: "text-gray-500", children: "\u2014" })) }), _jsx("td", { className: "px-4 py-3", children: item.ten_mon_an }), _jsx("td", { className: "px-4 py-3", children: item.mo_ta }), _jsxs("td", { className: "px-4 py-3", children: [Number(item.gia).toLocaleString(), "\u0111"] }), _jsx("td", { className: "px-4 py-3", children: addons.length === 0 ? (_jsx("span", { className: "text-gray-700", children: "\u2014" })) : (_jsxs("div", { className: "flex items-center gap-1 flex-wrap", children: [top3.map((a) => (_jsx(Chip, { label: a.ten, size: "small", sx: { bgcolor: "#f3f4f6", color: "#111827" } }, a.id))), remain > 0 && (_jsx(Chip, { label: `+${remain}`, size: "small", sx: { bgcolor: "#e5e7eb", color: "#111827" } })), _jsx(Tooltip, { title: "Xem t\u1EA5t c\u1EA3 m\u00F3n k\u00E8m", arrow: true, children: _jsx(IconButton, { size: "small", onClick: () => openViewAddons(item), "aria-label": "Xem m\u00F3n k\u00E8m", children: _jsx(VisibilityIcon, { fontSize: "small" }) }) })] })) }), _jsx("td", { className: "px-4 py-3", children: _jsx(Switch, { checked: !!item.kha_dung, onChange: () => handleToggle(item.id_mon_an), sx: {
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
                                                                        color: "#2ABC2A",
                                                                    },
                                                                    "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { backgroundColor: "#C8FACC", opacity: 1 },
                                                                } }) }), _jsx("td", { className: "px-4 py-3", children: _jsxs("div", { className: "flex justify-center", children: [_jsx(IconButton, { onClick: (e) => handleMenuOpen(e, item.id_mon_an), children: _jsx(MoreVertIcon, {}) }), _jsxs(MuiMenu, { anchorEl: anchorEl, open: menuId === item.id_mon_an, onClose: handleMenuClose, anchorOrigin: {
                                                                            vertical: "bottom",
                                                                            horizontal: "right",
                                                                        }, transformOrigin: {
                                                                            vertical: "top",
                                                                            horizontal: "right",
                                                                        }, children: [_jsxs(MenuItem, { onClick: () => {
                                                                                    navigate("/admin/mon-an/them", {
                                                                                        state: { dish: item },
                                                                                    });
                                                                                    handleMenuClose();
                                                                                }, children: [_jsx(EditIcon, { sx: { fontSize: 20, mr: 1 } }), "S\u1EEDa"] }), _jsxs(MenuItem, { onClick: () => handleImageOpen(item.ten_mon_an, item.url_hinh), children: [_jsx(PhotoIcon, { sx: { fontSize: 20, mr: 1 } }), "H\u00ECnh \u1EA2nh"] }), _jsxs(MenuItem, { onClick: () => {
                                                                                    setSelectedInfo(item);
                                                                                    setOpenInfoDialog(true);
                                                                                    handleMenuClose();
                                                                                }, children: [_jsx(SettingsIcon, { sx: { fontSize: 20, mr: 1 } }), "Th\u00F4ng Tin"] }), _jsxs(MenuItem, { onClick: () => {
                                                                                    setSelectedMonAn(item);
                                                                                    setOpenDeleteDialog(true);
                                                                                    handleMenuClose();
                                                                                }, children: [_jsx(DeleteIcon, { sx: { fontSize: 20, mr: 1 } }), "X\u00F3a"] })] })] }) })] }, item.id_mon_an));
                                            }), menus.length === 0 && (_jsx("tr", { children: _jsx("td", { colSpan: 10, className: "px-4 py-8 text-center text-gray-500", children: "Kh\u00F4ng c\u00F3 d\u1EEF li\u1EC7u" }) }))] })] }) }), _jsx("div", { className: "flex justify-end mt-4", children: _jsx(TablePagination, { component: "div", count: totalItems, page: currentPage - 1, onPageChange: (_, newPage) => setCurrentPage(newPage + 1), rowsPerPage: rowsPerPage, rowsPerPageOptions: [10], labelRowsPerPage: "S\u1ED1 d\u00F2ng m\u1ED7i trang" }) }), _jsx(ImageDialog, { open: openImageDialog, onClose: () => setOpenImageDialog(false), tenMon: selectedImage.ten, urlHinh: selectedImage.url, idMonAn: selectedImage.id_mon_an, onImageUpdated: (newUrl) => {
                                if (!newUrl)
                                    return;
                                setMenus((prev) => prev.map((it) => it.id_mon_an === selectedImage.id_mon_an
                                    ? { ...it, url_hinh: newUrl }
                                    : it));
                                setSelectedImage((si) => ({ ...si, url: newUrl }));
                            } }), _jsx(ThongTinDialog, { open: openInfoDialog, onClose: () => setOpenInfoDialog(false), monAn: selectedInfo, onSaved: handleInfoSaved }), _jsx(ConfirmDeleteDialog, { open: openDeleteDialog, onClose: () => setOpenDeleteDialog(false), onConfirm: () => {
                                if (selectedMonAn) {
                                    handleDeleteMonAn(selectedMonAn.id_mon_an);
                                    setOpenDeleteDialog(false);
                                }
                            }, ten: selectedMonAn?.ten_mon_an, loai: "m\u00F3n \u0103n" })] }) }), _jsxs(Dialog, { open: openAddonView, onClose: () => setOpenAddonView(false), maxWidth: "sm", fullWidth: true, children: [_jsx(DialogTitle, { children: "M\u00F3n k\u00E8m" }), _jsx(DialogContent, { dividers: true, children: viewLoading ? (_jsx("div", { className: "text-gray-600 text-center py-6", children: "\u0110ang t\u1EA3i\u2026" })) : viewAddons.length === 0 ? (_jsx("div", { className: "text-gray-600 text-center py-6", children: "Kh\u00F4ng c\u00F3 m\u00F3n k\u00E8m" })) : (_jsxs("table", { className: "min-w-full", children: [_jsx("thead", { className: "bg-gray-50", children: _jsxs("tr", { children: [_jsx("th", { className: "px-3 py-2 text-left", children: "T\u00EAn" }), _jsx("th", { className: "px-3 py-2 text-left", children: "Ph\u1EE5 thu" })] }) }), _jsx("tbody", { children: viewAddons.map((a) => (_jsxs("tr", { className: "border-t", children: [_jsx("td", { className: "px-3 py-2", children: a.ten }), _jsxs("td", { className: "px-3 py-2", children: [(a.phu_thu || 0).toLocaleString(), "\u0111"] })] }, a.id))) })] })) }), _jsx(DialogActions, { children: _jsx(Button, { onClick: () => setOpenAddonView(false), children: "\u0110\u00F3ng" }) })] })] }));
}
