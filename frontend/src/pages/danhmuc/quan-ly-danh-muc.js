import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useAuth } from "../../contexts/AuthProvider";
import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { xoaDanhMuc } from "../../api/danh-muc-api";
import { enqueueSnackbar } from "notistack";
import { TablePagination, IconButton, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Button } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { layTatCaDanhMuc } from "../../api/danh-muc-api";
import { useSearch } from "../../contexts/SearchContext";
import { useDebounce } from "use-debounce";
import AddButton from "../../components/admin/nut-them";
export default function QuanLyDanhMuc() {
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [openConfirm, setOpenConfirm] = useState(false);
    const [selectedId, setSelectedId] = useState(null);
    const [selectedName, setSelectedName] = useState("");
    const location = useLocation();
    const { user } = useAuth();
    const id_cua_hang1 = user?.id_cua_hang ?? 1;
    const isDoanhNghiep = user?.id_vai_tro === 4;
    // Thêm xác định role và store
    const role = Number(user?.id_vai_tro ?? 0);
    const storeId = Number(user?.id_cua_hang ?? 0);
    const isStoreManager = role === 2;
    const navigate = useNavigate();
    const { searchQuery } = useSearch();
    const [debouncedSearch] = useDebounce(searchQuery.trim(), 300);
    // Kiểm tra role doanh nghiệp (id_vai_tro === 4)
    // Đã khai báo ở trên
    // Sau khi thêm/sửa danh mục, refetch từ API để hiển thị đúng theo DB
    useEffect(() => {
        if (location.state?.newCategory) {
            loadFilteredCategories();
            navigate(location.pathname, { replace: true }); // Xoá state để tránh refetch lại khi F5
        }
    }, [location.state?.newCategory]);
    // tách hàm load để có thể gọi lại khi menu thay đổi
    const loadFilteredCategories = useCallback(async () => {
        try {
            setLoading(true);
            let list = [];
            if (debouncedSearch) {
                const { list: result } = await layTatCaDanhMuc({
                    keyword: debouncedSearch,
                    q: debouncedSearch,
                });
                list = result;
            }
            else {
                const { list: result } = await layTatCaDanhMuc();
                list = result;
            }
            // Hiển thị tất cả danh mục từ API (không lọc theo danh mục đang dùng),
            // để danh mục mới tạo (chưa có món) vẫn hiện trong list.
            const sorted = list.sort((a, b) => {
                const da = new Date(a.updated_at || a.ngay_cap_nhat || a.created_at || a.ngay_tao || "1970-01-01").getTime();
                const db = new Date(b.updated_at || b.ngay_cap_nhat || b.created_at || b.ngay_tao || "1970-01-01").getTime();
                return db - da;
            });
            setCategories(sorted);
        }
        catch (err) {
            console.error("Lỗi khi tải danh mục:", err);
            setCategories([]);
        }
        finally {
            setLoading(false);
        }
    }, [debouncedSearch, isStoreManager, storeId]);
    // reset trang khi đổi search
    useEffect(() => {
        setPage(0);
    }, [debouncedSearch]);
    // load lần đầu và khi thay đổi điều kiện
    useEffect(() => {
        loadFilteredCategories();
    }, [loadFilteredCategories]);
    // lắng nghe khi menu (món ăn) thay đổi để reload danh mục
    useEffect(() => {
        const handler = () => loadFilteredCategories();
        const storageHandler = (e) => {
            if (e.key === "menuChanged")
                handler();
        };
        window.addEventListener("menu:changed", handler);
        window.addEventListener("storage", storageHandler);
        return () => {
            window.removeEventListener("menu:changed", handler);
            window.removeEventListener("storage", storageHandler);
        };
    }, [loadFilteredCategories]);
    // Lọc client-side theo từ khoá (nếu có)
    const filteredCategories = useMemo(() => {
        const q = debouncedSearch.toLowerCase();
        if (!q)
            return categories;
        return categories.filter((c) => c.ten_danh_muc?.toLowerCase().includes(q) ||
            c.mo_ta?.toLowerCase().includes(q));
    }, [categories, debouncedSearch]);
    const paginatedCategories = useMemo(() => {
        const start = page * rowsPerPage;
        const end = start + rowsPerPage;
        return filteredCategories.slice(start, end);
    }, [filteredCategories, page, rowsPerPage]);
    const handleDeleteClick = (id, ten) => {
        setSelectedId(id);
        setSelectedName(ten);
        setOpenConfirm(true);
    };
    // Hàm xác nhận xoá danh mục, sử dụng API xoaDanhMuc
    const handleConfirmDelete = async () => {
        if (!selectedId)
            return;
        try {
            await xoaDanhMuc(selectedId);
            enqueueSnackbar("Xoá danh mục thành công!", { variant: "success" });
            setCategories((prev) => prev.filter((item) => item.id_danh_muc !== selectedId));
        }
        catch (error) {
            const axiosError = error;
            console.error("❌ Đã xảy ra lỗi khi xoá danh mục:", axiosError.response?.data || axiosError.message);
            enqueueSnackbar("Không thể xoá danh mục. Vui lòng thử lại!", {
                variant: "error",
            });
        }
        setOpenConfirm(false);
        setSelectedId(null);
        setSelectedName("");
    };
    return (_jsx("div", { className: "flex min-h-screen bg-white", children: _jsx("div", { className: "flex-1 flex flex-col", children: _jsxs("main", { className: "flex-1 p-6 w-full max-w-[1200px] mx-auto", children: [_jsxs("div", { className: "flex justify-between items-center mb-6", children: [_jsx("h2", { className: "text-xl font-bold", children: "Qu\u1EA3n l\u00FD danh m\u1EE5c" }), _jsx(AddButton, { onClick: () => navigate("/admin/quanlydanhmuc/themDanhMuc") })] }), _jsx("div", { className: "border border-gray-200 rounded-xl overflow-hidden shadow-md", children: _jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full table-fixed text-gray-800 text-[15px] md:text-base", children: [_jsx("thead", { className: "bg-gray-100 sticky top-0 z-10", children: _jsxs("tr", { children: [_jsx("th", { className: "w-16 px-5 py-3 font-semibold text-gray-700 text-center", children: "STT" }), _jsx("th", { className: "w-36 px-5 py-3 font-semibold text-gray-700 text-left", children: "M\u00E3 Danh M\u1EE5c" }), _jsx("th", { className: "w-[28%] px-5 py-3 font-semibold text-gray-700 text-left", children: "T\u00EAn Danh M\u1EE5c" }), _jsx("th", { className: "w-[48%] px-5 py-3 font-semibold text-gray-700 text-left", children: "M\u00F4 t\u1EA3" }), _jsx("th", { className: "w-28 px-5 py-3 font-semibold text-gray-700 text-center", children: "Thao t\u00E1c" })] }) }), _jsx("tbody", { children: loading ? (_jsx("tr", { children: _jsx("td", { colSpan: 5, className: "px-5 py-6 text-center text-gray-500", children: "\u0110ang t\u1EA3i d\u1EEF li\u1EC7u..." }) })) : paginatedCategories.length === 0 ? (_jsx("tr", { children: _jsx("td", { colSpan: 5, className: "px-5 py-6 text-center text-gray-500", children: "Kh\u00F4ng c\u00F3 danh m\u1EE5c ph\u00F9 h\u1EE3p" }) })) : (paginatedCategories.map((item, index) => (_jsxs("tr", { className: "even:bg-gray-50 hover:bg-gray-100 transition-colors border-t border-gray-200", children: [_jsx("td", { className: "px-5 py-3 text-center align-top", children: page * rowsPerPage + index + 1 }), _jsx("td", { className: "px-5 py-3 font-semibold align-top", children: item.id_danh_muc }), _jsx("td", { className: "px-5 py-3 align-top", children: item.ten_danh_muc }), _jsx("td", { className: "px-5 py-3 align-top whitespace-normal break-words", children: item.mo_ta }), _jsxs("td", { className: "px-5 py-3 align-top text-center", children: [_jsx(IconButton, { size: "small", color: "primary", title: "S\u1EEDa", onClick: () => navigate("/admin/quanlydanhmuc/suaDanhMuc", {
                                                                state: { category: item },
                                                            }), children: _jsx(EditIcon, { fontSize: "small" }) }), _jsx(IconButton, { size: "small", color: "error", title: "X\u00F3a", onClick: () => handleDeleteClick(item.id_danh_muc, item.ten_danh_muc ?? ""), children: _jsx(DeleteIcon, { fontSize: "small" }) })] })] }, item.id_danh_muc)))) })] }) }) }), _jsxs(Dialog, { open: openConfirm, onClose: () => setOpenConfirm(false), children: [_jsx(DialogTitle, { children: "X\u00E1c nh\u1EADn x\u00F3a" }), _jsx(DialogContent, { children: _jsxs(DialogContentText, { children: ["B\u1EA1n c\u00F3 ch\u1EAFc mu\u1ED1n x\u00F3a danh m\u1EE5c \"", selectedName, "\"? H\u00E0nh \u0111\u1ED9ng n\u00E0y kh\u00F4ng th\u1EC3 ho\u00E0n t\u00E1c."] }) }), _jsxs(DialogActions, { children: [_jsx(Button, { onClick: () => setOpenConfirm(false), children: "H\u1EE7y" }), _jsx(Button, { onClick: handleConfirmDelete, color: "error", variant: "contained", children: "X\u00F3a" })] })] }), _jsx("div", { className: "flex justify-end mt-4", children: _jsx(TablePagination, { component: "div", count: filteredCategories.length, page: page, onPageChange: (_, newPage) => setPage(newPage), rowsPerPage: rowsPerPage, onRowsPerPageChange: (event) => {
                                setRowsPerPage(parseInt(event.target.value, 10));
                                setPage(0);
                            }, rowsPerPageOptions: [5, 10, 20, 50], labelRowsPerPage: "S\u1ED1 d\u00F2ng m\u1ED7i trang", showFirstButton: true, showLastButton: true, sx: {
                                ".MuiTablePagination-toolbar": {
                                    minHeight: 56,
                                    gap: 1,
                                },
                                ".MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows": { fontSize: 14 },
                            } }) })] }) }) }));
}
