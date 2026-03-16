import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import AddButton from "../../components/admin/nut-them";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import orderApi from "../../api/don-hang-api";
import banApi from "../../api/ban-api";
import { toast } from "react-toastify";
import { useAuth } from "../../contexts/AuthProvider";
import SearchIcon from "@mui/icons-material/Search";
import DateRangeIcon from "@mui/icons-material/DateRange";
import AssessmentIcon from "@mui/icons-material/Assessment";
import PaymentIcon from "@mui/icons-material/Payment";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import NavigateBeforeIcon from "@mui/icons-material/NavigateBefore";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import CancelIcon from "@mui/icons-material/Cancel";
import { Button, Card, CardContent, Chip, InputAdornment, TextField, IconButton, Box, Paper, MenuItem, Select, FormControl, InputLabel, Dialog, DialogTitle, DialogContent, DialogActions, Stack, } from "@mui/material";
export default function QuanLyDonHang() {
    const { user } = useAuth();
    // ===== Tables state =====
    const [tables, setTables] = useState([]);
    const [loadingTables, setLoadingTables] = useState(true);
    const [tablePage, setTablePage] = useState(1);
    const [tablePerPage, setTablePerPage] = useState(50);
    const [tableTotal, setTableTotal] = useState(0);
    // Get user's store ID
    const id_cua_hang = user?.id_cua_hang ?? 1;
    // ===== Orders state =====
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [totalOrdersCount, setTotalOrdersCount] = useState(0);
    // ===== Fetch tables (đồng bộ BE: /get-ban-an-lay-danh-sach?page=&per_page=) =====
    const fetchTables = async (p = tablePage, pp = tablePerPage) => {
        try {
            setLoadingTables(true);
            const res = await banApi.layTatCaBan(p, pp);
            const payload = res.data;
            const root = payload?.data?.data ? payload.data : payload;
            const list = root?.data ?? [];
            const total = root?.total ?? list.length ?? 0;
            const per_page = root?.per_page ?? pp;
            setTables(list);
            setTableTotal(total);
            setTablePerPage(per_page);
        }
        catch (err) {
            console.error("Error fetching tables:", err);
            toast.error("Không thể tải danh sách bàn");
        }
        finally {
            setLoadingTables(false);
        }
    };
    // ===== Fetch orders =====
    const fetchOrders = async () => {
        try {
            setLoading(true);
            const idCuaHang = id_cua_hang ?? 1;
            const response = await orderApi.layDonTheoCuaHang(idCuaHang);
            if (response.data &&
                response.data.message === "Successfully" &&
                response.data.donhang) {
                const transformedOrders = response.data.donhang.map((order) => {
                    const baseAmount = typeof order.tong_tien === "string"
                        ? parseFloat(order.tong_tien)
                        : order.tong_tien || 0;
                    const vat = typeof order.vat === "string"
                        ? parseFloat(order.vat)
                        : order.vat || 0;
                    const phiDichVu = typeof order.phi_dich_vu === "string"
                        ? parseFloat(order.phi_dich_vu)
                        : order.phi_dich_vu || 0;
                    let paymentStatus = 0;
                    if (typeof order.trang_thai_thanh_toan === "number") {
                        paymentStatus = order.trang_thai_thanh_toan > 0 ? 1 : 0;
                    }
                    else if (typeof order.trang_thai_thanh_toan === "string") {
                        paymentStatus =
                            order.trang_thai_thanh_toan === "paid" ||
                                order.trang_thai_thanh_toan === "Đã thanh toán"
                                ? 1
                                : 0;
                    }
                    return {
                        id_don_hang: order.id_don_hang,
                        id_ban_an: order.id_ban_an,
                        id_cua_hang: order.id_cua_hang,
                        tong_tien: baseAmount,
                        phi_dich_vu: phiDichVu,
                        vat: vat,
                        trang_thai_thanh_toan: paymentStatus,
                        trang_thai_don_hang: order.trang_thai_don_hang,
                        ngay_tao: order.ngay_tao || order.created_at || "",
                    };
                });
                transformedOrders.sort((a, b) => new Date(b.ngay_tao).getTime() - new Date(a.ngay_tao).getTime());
                setOrders(transformedOrders);
                setTotalOrdersCount(transformedOrders.length);
            }
            else {
                console.error("Invalid API response format");
                setError("Không thể tải danh sách đơn hàng");
            }
        }
        catch (err) {
            console.error("Error fetching orders:", err);
            setError("Không thể tải danh sách đơn hàng");
            toast.error("Không thể tải danh sách đơn hàng");
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchTables();
    }, []);
    useEffect(() => {
        fetchOrders();
    }, []);
    // ===== Helpers: bàn =====
    const getTableName = (id_ban_an) => {
        const table = tables.find((table) => table.id_ban_an === id_ban_an);
        return table ? table.ten_ban : `Bàn ${id_ban_an}`;
    };
    const layTrangThaiBan = (id_ban_an) => {
        const t = tables.find((x) => x.id_ban_an === id_ban_an);
        const raw = (t?.trang_thai ?? "Không xác định").toString().trim();
        const lower = raw.normalize("NFC").toLowerCase();
        if (["trống", "trong", "empty", "available"].includes(lower))
            return "trống";
        if (["đang dùng", "dang dung", "occupied", "busy"].includes(lower))
            return "đang dùng";
        return "Không xác định";
    };
    // ===== Helpers: tiền/TT thanh toán/TT đơn =====
    const formatCurrency = (amount) => new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
    }).format(amount);
    const getPaymentStatus = (id_thanh_toan) => {
        if (id_thanh_toan === 0) {
            return {
                text: "Chưa thanh toán",
                className: "bg-red-100 text-red-800",
                color: "error",
            };
        }
        return {
            text: "Đã thanh toán",
            className: "bg-green-100 text-green-800",
            color: "success",
        };
    };
    const getOrderStatusCode = (displayStatus) => {
        switch (displayStatus) {
            case "Chờ chế biến":
                return 1;
            case "Đang chế biến":
                return 3;
            case "Đã phục vụ":
                return 4;
            case "Đã huỷ món":
                return 5;
            default:
                return 0;
        }
    };
    const normalizeDisplayStatus = (raw) => {
        if (raw === null || raw === undefined)
            return "Chờ chế biến";
        const str = raw.toString().trim();
        if (["1", "Chờ chế biến", "Cho", "Wait", "Waiting"].includes(str))
            return "Chờ chế biến";
        if (["3", "Đang chế biến", "Dang che bien", "Cooking"].includes(str))
            return "Đang chế biến";
        if (["4", "completed", "Đã phục vụ", "Da phuc vu", "Served"].includes(str))
            return "Đã phục vụ";
        if (["5", "Đã huỷ món", "Da huy", "Canceled", "Cancelled"].includes(str) ||
            str.toLowerCase().includes("hu"))
            return "Đã huỷ món";
        return "Chờ chế biến";
    };
    const canTransition = (currentDisplay, targetDisplay) => {
        if (currentDisplay === targetDisplay)
            return true;
        const cur = getOrderStatusCode(currentDisplay);
        const next = getOrderStatusCode(targetDisplay);
        if (currentDisplay === "Đã phục vụ" || currentDisplay === "Đã huỷ món")
            return false;
        if (targetDisplay === "Đã huỷ món")
            return currentDisplay === "Chờ chế biến";
        if (next < cur)
            return false;
        return true;
    };
    const getOrderStatusDisplay = (dbStatus) => {
        const statusCode = typeof dbStatus === "string" ? parseInt(dbStatus) : dbStatus;
        if (isNaN(statusCode)) {
            if (typeof dbStatus === "string") {
                if (dbStatus === "W" || dbStatus === "waiting")
                    return "Chờ chế biến";
                if (dbStatus === "C" || dbStatus === "cooking")
                    return "Đang chế biến";
                if (dbStatus === "S" || dbStatus === "served" || dbStatus === "completed")
                    return "Đã phục vụ";
                if (dbStatus === "X" || dbStatus === "canceled")
                    return "Đã huỷ món";
            }
            return "Chờ chế biến";
        }
        switch (statusCode) {
            case 1:
                return "Chờ chế biến";
            case 3:
                return "Đang chế biến";
            case 4:
                return "Đã phục vụ";
            case 5:
                return "Đã huỷ món";
            default:
                return "Chờ chế biến";
        }
    };
    // ===== UI state =====
    const [searchTerm, setSearchTerm] = useState("");
    const [paymentFilter, setPaymentFilter] = useState("all");
    const [orderFilter, setOrderFilter] = useState("all");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;
    const navigate = useNavigate();
    // ===== Stats =====
    const totalOrders = orders.length;
    const completedOrders = orders.filter((o) => o.trang_thai_thanh_toan > 0).length;
    const pendingOrders = totalOrders - completedOrders;
    const totalRevenue = orders.reduce((sum, order) => sum + order.tong_tien, 0);
    const canceledOrders = orders.filter((o) => {
        const st = (o.trang_thai_don_hang || "").toString().toLowerCase();
        if (st === "5" || st === "05")
            return true;
        return st.includes("hủy") || st.includes("huỷ");
    }).length;
    // ===== Filter + pagination (orders) =====
    const normalizeOrderStatus = (raw) => {
        if (raw === undefined || raw === null)
            return "wait";
        const num = typeof raw === "string" ? parseInt(raw) : raw;
        if (!isNaN(num)) {
            if (num === 1)
                return "wait";
            if (num === 3)
                return "cook";
            if (num === 4)
                return "served";
            if (num === 5)
                return "canceled";
        }
        const s = raw.toString().toLowerCase();
        if (s.includes("đang") || s.includes("dang"))
            return "cook";
        if (s.includes("phục vụ") || s.includes("phuc vu") || s.includes("served"))
            return "served";
        if (s.includes("huỷ") || s.includes("hủy") || s.includes("huy"))
            return "canceled";
        return "wait";
    };
    const filteredOrders = orders.filter((order) => {
        const orderIdMatch = `ĐH${order.id_don_hang.toString().padStart(3, "0")}`
            .toLowerCase()
            .includes(searchTerm.toLowerCase());
        const tableNameMatch = getTableName(order.id_ban_an)
            .toLowerCase()
            .includes(searchTerm.toLowerCase());
        const paymentMatch = paymentFilter === "all" ||
            (paymentFilter === "paid" && order.trang_thai_thanh_toan > 0) ||
            (paymentFilter === "unpaid" && order.trang_thai_thanh_toan === 0);
        const ordStatus = normalizeOrderStatus(order.trang_thai_don_hang);
        const orderStatusMatch = orderFilter === "all" || orderFilter === ordStatus;
        return (orderIdMatch || tableNameMatch) && paymentMatch && orderStatusMatch;
    });
    const paginatedOrders = filteredOrders.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
    const pageCount = Math.ceil(filteredOrders.length / itemsPerPage);
    // ===== Events =====
    const handleRowClick = (id) => navigate(`/admin/don-hang/${id}`);
    useEffect(() => {
        setCurrentPage(1);
    }, [paymentFilter, orderFilter, searchTerm]);
    const handleStatusChange = async (orderId, newStatus) => {
        try {
            const statusValue = newStatus === 1 ? "paid" : "unpaid";
            const response = await orderApi.capNhatTrangThaiThanhToan(orderId, statusValue, {
                updateCurrentOrderOnly: true,
            });
            if (response.data &&
                (response.data.status === "success" || response.data.error === false)) {
                const updatedOrders = orders.map((order) => order.id_don_hang === orderId
                    ? {
                        ...order,
                        trang_thai_thanh_toan: newStatus,
                        ...(newStatus === 1 && { table_status: "trống" }),
                    }
                    : order);
                setOrders(updatedOrders);
                toast.success("Cập nhật trạng thái thanh toán thành công!");
                if (statusValue === "paid") {
                    // Refresh tables theo trang hiện tại
                    fetchTables(tablePage, tablePerPage);
                }
            }
            else {
                const errorMsg = response.data?.message || "Cập nhật trạng thái thanh toán thất bại!";
                toast.error(errorMsg);
            }
        }
        catch (error) {
            console.error("Error updating payment status:", error);
            const errorMsg = error.response?.data?.message ||
                "Cập nhật trạng thái thanh toán thất bại!";
            toast.error(errorMsg);
        }
    };
    const handleOrderStatusChange = async (orderId, newDisplayStatus) => {
        const currentOrder = orders.find((o) => o.id_don_hang === orderId);
        const currentDisplay = normalizeDisplayStatus(currentOrder?.trang_thai_don_hang);
        if (!canTransition(currentDisplay, newDisplayStatus)) {
            if (newDisplayStatus === "Đã huỷ món" &&
                currentDisplay !== "Chờ chế biến") {
                toast.warning("Chỉ có thể huỷ khi đơn đang 'Chờ chế biến'.");
            }
            else if (currentDisplay === "Đã phục vụ" ||
                currentDisplay === "Đã huỷ món") {
                toast.info("Trạng thái hiện tại là cuối cùng, không thể thay đổi.");
            }
            else {
                toast.warning("Không thể hạ trạng thái đơn.");
            }
            return;
        }
        try {
            const statusCode = getOrderStatusCode(newDisplayStatus);
            console.log(`Updating order ${orderId} display status: ${newDisplayStatus}, status code: ${statusCode}`);
            toast.info("Đang cập nhật trạng thái...", { autoClose: 1000 });
            const response = await orderApi.capNhatTrangThaiDon(orderId, newDisplayStatus);
            if (response.data && response.data.status === "success") {
                const updatedOrders = orders.map((order) => order.id_don_hang === orderId
                    ? { ...order, trang_thai_don_hang: newDisplayStatus }
                    : order);
                setOrders(updatedOrders);
                toast.success("Cập nhật trạng thái đơn hàng thành công!");
                setTimeout(() => {
                    fetchOrders();
                }, 500);
            }
            else {
                toast.error(response.data?.message || "Cập nhật trạng thái thất bại!");
            }
        }
        catch (error) {
            console.error("Error details:", error);
            let errorMessage = "Không thể cập nhật trạng thái đơn hàng";
            if (error.response?.data?.message)
                errorMessage = error.response.data.message;
            toast.error(errorMessage);
        }
    };
    const handleEdit = (orderId, event) => {
        event.stopPropagation();
        navigate(`/admin/don-hang/${orderId}`);
    };
    // ===== Edit dialog state =====
    const [editOpen, setEditOpen] = useState(false);
    const [editOrder, setEditOrder] = useState(null);
    const [editOrderStatus, setEditOrderStatus] = useState("");
    const [editPaymentStatus, setEditPaymentStatus] = useState(0);
    const [savingEdit, setSavingEdit] = useState(false);
    const [editItems, setEditItems] = useState([]);
    const recalcTotals = (items) => {
        const tong = items.reduce((s, it) => s + (Number(it.gia) || 0) * it.so_luong, 0);
        setEditOrder((prev) => (prev ? { ...prev, tong_tien: tong } : prev));
    };
    const openEditDialog = async (order) => {
        try {
            const detailRes = await orderApi.layChiTietDon(order.id_don_hang);
            const full = detailRes.data?.data || detailRes.data?.du_lieu;
            setEditOrder({ ...order, chi_tiet_don_hang: full?.chi_tiet_don_hang });
            setEditItems(full?.chi_tiet_don_hang
                ? full.chi_tiet_don_hang.map((it) => ({ ...it }))
                : []);
            // Chuẩn hoá trạng thái đơn sang text hiển thị hợp lệ cho Select
            setEditOrderStatus(order.trang_thai_don_hang
                ? normalizeDisplayStatus(order.trang_thai_don_hang)
                : "Chờ chế biến");
            setEditPaymentStatus(order.trang_thai_thanh_toan || 0);
            setEditOpen(true);
        }
        catch (e) {
            toast.error("Không tải được chi tiết đơn");
        }
    };
    const handleSaveEdit = async () => {
        if (!editOrder)
            return;
        try {
            setSavingEdit(true);
            const promises = [];
            if (editOrder.trang_thai_don_hang !== editOrderStatus) {
                promises.push(handleOrderStatusChange(editOrder.id_don_hang, editOrderStatus));
            }
            if (editOrder.trang_thai_thanh_toan !== editPaymentStatus) {
                promises.push(handleStatusChange(editOrder.id_don_hang, editPaymentStatus));
            }
            const changedItems = editItems.filter((it) => {
                const original = editOrder.chi_tiet_don_hang?.find((o) => (o.id_chi_tiet || o.id_chi_tiet_don) ===
                    (it.id_chi_tiet || it.id_chi_tiet_don));
                if (!original)
                    return true;
                return (original.so_luong !== it.so_luong ||
                    (original.ghi_chu || "") !== (it.ghi_chu || ""));
            });
            if (changedItems.length) {
                await orderApi.capNhatDon(editOrder.id_don_hang, {
                    tong_tien: editOrder.tong_tien,
                });
            }
            if (promises.length)
                await Promise.all(promises);
            setOrders((prev) => prev.map((o) => o.id_don_hang === editOrder.id_don_hang
                ? {
                    ...o,
                    trang_thai_don_hang: editOrderStatus,
                    trang_thai_thanh_toan: editPaymentStatus,
                    tong_tien: editOrder.tong_tien,
                }
                : o));
            toast.success("Đã lưu thay đổi đơn hàng");
            setEditOpen(false);
            setEditOrder(null);
            setEditItems([]);
        }
        finally {
            setSavingEdit(false);
        }
    };
    const handleCloseEdit = () => {
        if (savingEdit)
            return;
        setEditOpen(false);
        setEditOrder(null);
        setEditItems([]);
    };
    // ===== Add order dialog state =====
    const [addOpen, setAddOpen] = useState(false);
    const [newOrder, setNewOrder] = useState({
        id_ban_an: 0,
        id_cua_hang: id_cua_hang,
        phi_dich_vu: 0,
        vat: 0,
        tong_tien: 0,
    });
    const [savingAdd, setSavingAdd] = useState(false);
    // ===== Delete confirmation state =====
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [deleteOrderId, setDeleteOrderId] = useState(null);
    const [deleteReason, setDeleteReason] = useState("");
    const [deletingOrder, setDeletingOrder] = useState(false);
    // ===== Add order handler =====
    const handleAddOrder = async () => {
        if (newOrder.id_ban_an === 0) {
            toast.warning("Vui lòng chọn bàn");
            return;
        }
        try {
            setSavingAdd(true);
            const response = await orderApi.datDon({
                id_ban_an: newOrder.id_ban_an,
                id_cua_hang: newOrder.id_cua_hang,
                items: [],
                phi_dich_vu: newOrder.phi_dich_vu,
                vat: newOrder.vat,
                tong_tien: newOrder.tong_tien,
            });
            if (response.trang_thai === "success") {
                toast.success("Tạo đơn hàng thành công!");
                setAddOpen(false);
                setNewOrder({
                    id_ban_an: 0,
                    id_cua_hang: id_cua_hang,
                    phi_dich_vu: 0,
                    vat: 0,
                    tong_tien: 0,
                });
                fetchOrders();
            }
            else {
                toast.error(response.thong_bao || "Tạo đơn hàng thất bại!");
            }
        }
        catch (error) {
            console.error("Error creating order:", error);
            toast.error("Lỗi khi tạo đơn hàng!");
        }
        finally {
            setSavingAdd(false);
        }
    };
    // ===== Delete order handler =====
    const openDeleteConfirm = (orderId, event) => {
        event.stopPropagation();
        setDeleteOrderId(orderId);
        setDeleteReason("");
        setDeleteConfirmOpen(true);
    };
    const handleDeleteOrder = async () => {
        if (!deleteOrderId)
            return;
        try {
            setDeletingOrder(true);
            const response = await orderApi.huyDon(deleteOrderId, deleteReason || "Huỷ bởi admin");
            if (response.data?.trang_thai === "success" ||
                response.data?.status === "success") {
                toast.success("Đã xóa đơn hàng thành công!");
                setDeleteConfirmOpen(false);
                setDeleteOrderId(null);
                setDeleteReason("");
                setOrders((prev) => prev.filter((o) => o.id_don_hang !== deleteOrderId));
            }
            else {
                toast.error(response.data?.thong_bao ||
                    response.data?.message ||
                    "Xóa đơn hàng thất bại!");
            }
        }
        catch (error) {
            console.error("Error deleting order:", error);
            toast.error("Lỗi khi xóa đơn hàng!");
        }
        finally {
            setDeletingOrder(false);
        }
    };
    const handleCloseDeleteConfirm = () => {
        if (deletingOrder)
            return;
        setDeleteConfirmOpen(false);
        setDeleteOrderId(null);
        setDeleteReason("");
    };
    if (loading || loadingTables) {
        return (_jsx("div", { className: "flex min-h-screen bg-white", children: _jsx("div", { className: "flex-1 flex flex-col", children: _jsx("main", { className: "flex-1 p-6 bg-gray-50", children: _jsx("div", { className: "flex justify-center items-center h-full", children: _jsx("div", { className: "animate-pulse text-lg font-medium text-gray-500", children: "\u0110ang t\u1EA3i d\u1EEF li\u1EC7u..." }) }) }) }) }));
    }
    if (error) {
        return (_jsx("div", { className: "flex min-h-screen bg-white", children: _jsx("div", { className: "flex-1 flex flex-col", children: _jsx("main", { className: "flex-1 p-6 bg-gray-50", children: _jsx("div", { className: "flex justify-center items-center h-full", children: _jsxs("div", { className: "text-center", children: [_jsx("div", { className: "text-red-500 text-lg font-medium mb-4", children: error }), _jsx("button", { onClick: () => window.location.reload(), className: "px-4 py-2 bg-[#DE6604] text-white rounded-lg hover:bg-[#c25603]", children: "Th\u1EED l\u1EA1i" })] }) }) }) }) }));
    }
    // ===== Render =====
    return (_jsxs(_Fragment, { children: [_jsx("div", { className: "flex min-h-screen bg-white", children: _jsx("div", { className: "flex-1 flex flex-col", children: _jsxs("main", { className: "flex-1 p-6 bg-gray-50", children: [_jsx("h1", { className: "text-xl font-bold text-gray-800 w-full md:w-auto", children: "Qu\u1EA3n l\u00FD \u0111\u01A1n h\u00E0ng" }), _jsx("div", { className: "mb-6 bg-white rounded-xl shadow-sm p-4 border border-gray-200", children: _jsxs("div", { className: "flex flex-col md:flex-row gap-4 items-center", children: [_jsx("div", { className: "flex-1 min-w-[220px] relative", children: _jsx(TextField, { placeholder: "T\u00ECm ki\u1EBFm \u0111\u01A1n h\u00E0ng ho\u1EB7c b\u00E0n...", variant: "outlined", size: "small", value: searchTerm, onChange: (e) => setSearchTerm(e.target.value), fullWidth: true, InputProps: {
                                                    startAdornment: (_jsx(InputAdornment, { position: "start", children: _jsx(SearchIcon, { fontSize: "small" }) })),
                                                } }) }), _jsxs(FormControl, { size: "small", sx: { minWidth: 170 }, children: [_jsx(InputLabel, { id: "order-filter-label", children: "Tr\u1EA1ng th\u00E1i \u0111\u01A1n" }), _jsxs(Select, { labelId: "order-filter-label", label: "Tr\u1EA1ng th\u00E1i \u0111\u01A1n", value: orderFilter, onChange: (e) => setOrderFilter(e.target.value), children: [_jsx(MenuItem, { value: "all", children: "T\u1EA5t c\u1EA3" }), _jsx(MenuItem, { value: "wait", children: "Ch\u1EDD ch\u1EBF bi\u1EBFn" }), _jsx(MenuItem, { value: "cook", children: "\u0110ang ch\u1EBF bi\u1EBFn" }), _jsx(MenuItem, { value: "served", children: "\u0110\u00E3 ph\u1EE5c v\u1EE5" }), _jsx(MenuItem, { value: "canceled", children: "\u0110\u00E3 hu\u1EF7" })] })] }), _jsxs(FormControl, { size: "small", sx: { minWidth: 170 }, children: [_jsx(InputLabel, { id: "payment-filter-label", children: "Thanh to\u00E1n" }), _jsxs(Select, { labelId: "payment-filter-label", label: "Thanh to\u00E1n", value: paymentFilter, onChange: (e) => setPaymentFilter(e.target.value), children: [_jsx(MenuItem, { value: "all", children: "T\u1EA5t c\u1EA3" }), _jsx(MenuItem, { value: "paid", children: "\u0110\u00E3 thanh to\u00E1n" }), _jsx(MenuItem, { value: "unpaid", children: "Ch\u01B0a thanh to\u00E1n" })] })] }), _jsxs("div", { className: "w-full md:w-auto ml-auto flex items-center gap-3", children: [_jsxs("div", { className: "text-sm text-gray-500 whitespace-nowrap", children: ["Hi\u1EC3n th\u1ECB ", filteredOrders.length, " / ", orders.length, " \u0111\u01A1n"] }), _jsx(AddButton, { onClick: () => setAddOpen(true) })] })] }) }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 mb-6", children: [_jsx(Card, { sx: { borderRadius: 2, boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }, children: _jsx(CardContent, { sx: { p: 3 }, children: _jsxs("div", { className: "flex justify-between items-center", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm text-gray-500", children: "T\u1ED5ng \u0111\u01A1n h\u00E0ng" }), _jsx("p", { className: "text-2xl font-bold text-gray-800", children: totalOrdersCount })] }), _jsx("div", { className: "bg-blue-100 p-3 rounded-full", children: _jsx(ReceiptLongIcon, { sx: { color: "#2563eb" } }) })] }) }) }), _jsx(Card, { sx: { borderRadius: 2, boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }, children: _jsx(CardContent, { sx: { p: 3 }, children: _jsxs("div", { className: "flex justify-between items-center", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm text-gray-500", children: "\u0110\u00E3 thanh to\u00E1n" }), _jsx("p", { className: "text-2xl font-bold text-green-600", children: completedOrders })] }), _jsx("div", { className: "bg-green-100 p-3 rounded-full", children: _jsx(PaymentIcon, { sx: { color: "#16a34a" } }) })] }) }) }), _jsx(Card, { sx: { borderRadius: 2, boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }, children: _jsx(CardContent, { sx: { p: 3 }, children: _jsxs("div", { className: "flex justify-between items-center", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm text-gray-500", children: "Ch\u01B0a thanh to\u00E1n" }), _jsx("p", { className: "text-2xl font-bold text-red-600", children: pendingOrders })] }), _jsx("div", { className: "bg-red-100 p-3 rounded-full", children: _jsx(DateRangeIcon, { sx: { color: "#dc2626" } }) })] }) }) }), _jsx(Card, { sx: { borderRadius: 2, boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }, children: _jsx(CardContent, { sx: { p: 3 }, children: _jsxs("div", { className: "flex justify-between items-center", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm text-gray-500", children: "B\u00E0n c\u00F3 \u0111\u01A1n" }), _jsx("p", { className: "text-2xl font-bold text-[#DE6604]", children: tables.filter((t) => t.has_order).length })] }), _jsx("div", { className: "bg-orange-100 p-3 rounded-full", children: _jsx(AssessmentIcon, { sx: { color: "#DE6604" } }) })] }) }) }), _jsx(Card, { sx: { borderRadius: 2, boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }, children: _jsx(CardContent, { sx: { p: 3 }, children: _jsxs("div", { className: "flex justify-between items-center", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm text-gray-500", children: "\u0110\u01A1n \u0111\u00E3 hu\u1EF7" }), _jsx("p", { className: "text-2xl font-bold text-red-600", children: canceledOrders })] }), _jsx("div", { className: "bg-red-100 p-3 rounded-full", children: _jsx(CancelIcon, { sx: { color: "#dc2626" } }) })] }) }) }), _jsx(Card, { sx: { borderRadius: 2, boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }, children: _jsx(CardContent, { sx: { p: 3 }, children: _jsxs("div", { className: "flex justify-between items-center", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm text-gray-500", children: "T\u1ED5ng doanh thu" }), _jsx("p", { className: "text-2xl font-bold text-purple-600", children: formatCurrency(totalRevenue) })] }), _jsx("div", { className: "bg-purple-100 p-3 rounded-full", children: _jsx(AssessmentIcon, { sx: { color: "#9333ea" } }) })] }) }) })] }), _jsx(Paper, { elevation: 0, sx: {
                                    borderRadius: 2,
                                    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                                    overflow: "hidden",
                                    mb: 3,
                                }, children: filteredOrders.length === 0 ? (_jsx("div", { className: "p-8 text-center", children: _jsxs(Box, { sx: { maxWidth: "300px", mx: "auto", py: 6 }, children: [_jsx("div", { className: "text-gray-400 mb-4", children: _jsx(ReceiptLongIcon, { style: { fontSize: 60 } }) }), _jsx("h3", { className: "text-lg font-medium mb-2", children: "Kh\u00F4ng t\u00ECm th\u1EA5y \u0111\u01A1n h\u00E0ng" }), _jsx("p", { className: "text-gray-500", children: "Kh\u00F4ng c\u00F3 \u0111\u01A1n h\u00E0ng n\u00E0o ph\u00F9 h\u1EE3p v\u1EDBi ti\u00EAu ch\u00ED t\u00ECm ki\u1EBFm. Vui l\u00F2ng thay \u0111\u1ED5i b\u1ED9 l\u1ECDc v\u00E0 th\u1EED l\u1EA1i." })] }) })) : (_jsx("div", { className: "rounded-md overflow-hidden shadow-sm", children: _jsxs("table", { className: "min-w-full text-left bg-white rounded-lg overflow-hidden", children: [_jsx("thead", { className: "bg-gray-50 border-b border-gray-200", children: _jsxs("tr", { children: [_jsx("th", { className: "px-4 py-3 text-left font-semibold text-gray-600 uppercase tracking-wider", children: "STT" }), _jsx("th", { className: "px-4 py-3 text-left font-semibold text-gray-600 uppercase tracking-wider", children: "M\u00E3 \u0111\u01A1n h\u00E0ng" }), _jsx("th", { className: "px-4 py-3 text-left font-semibold text-gray-600 uppercase tracking-wider", children: "B\u00E0n" }), _jsx("th", { className: "px-4 py-3 text-center font-semibold text-gray-600 uppercase tracking-wider", children: "Tr\u1EA1ng th\u00E1i b\u00E0n" }), _jsx("th", { className: "px-4 py-3 text-right font-semibold text-gray-600 uppercase tracking-wider", children: "VAT" }), _jsx("th", { className: "px-4 py-3 text-right font-semibold text-gray-600 uppercase tracking-wider", children: "Ph\u00ED d\u1ECBch v\u1EE5" }), _jsx("th", { className: "px-4 py-3 text-right font-semibold text-gray-600 uppercase tracking-wider", children: "T\u1ED5ng ti\u1EC1n" }), _jsx("th", { className: "px-4 py-3 text-left font-semibold text-gray-600 uppercase tracking-wider", children: "Th\u1EDDi gian" }), _jsx("th", { className: "px-4 py-3 text-center font-semibold text-gray-600 uppercase tracking-wider", children: "Tr\u1EA1ng th\u00E1i \u0111\u01A1n" }), _jsx("th", { className: "px-4 py-3 text-center font-semibold text-gray-600 uppercase tracking-wider", children: "Tr\u1EA1ng th\u00E1i thanh to\u00E1n" }), _jsx("th", { className: "px-4 py-3 text-center font-semibold text-gray-600 uppercase tracking-wider", children: "H\u00E0nh \u0111\u1ED9ng" })] }) }), _jsx("tbody", { children: paginatedOrders.map((order, index) => {
                                                    const paymentStatus = getPaymentStatus(order.trang_thai_thanh_toan);
                                                    const actualIndex = (currentPage - 1) * itemsPerPage + index + 1;
                                                    const tableStatus = layTrangThaiBan(order.id_ban_an);
                                                    return (_jsxs("tr", { className: "hover:bg-gray-50 border-b border-gray-200 transition-colors cursor-pointer", onClick: () => handleRowClick(order.id_don_hang), children: [_jsx("td", { className: "px-4 py-4 text-gray-600", children: actualIndex }), _jsx("td", { className: "px-4 py-4", children: _jsxs("span", { className: "font-semibold text-gray-800", children: ["DH", order.id_don_hang.toString().padStart(2, "0")] }) }), _jsx("td", { className: "px-4 py-4 text-gray-800", children: getTableName(order.id_ban_an) }), _jsx("td", { className: "px-4 py-4 text-center", children: _jsx(Chip, { label: tableStatus, color: tableStatus === "trống"
                                                                        ? "success"
                                                                        : tableStatus === "Không xác định"
                                                                            ? "default"
                                                                            : "warning", size: "small", sx: {
                                                                        fontWeight: 500,
                                                                        minWidth: "100px",
                                                                        ...(tableStatus === "Không xác định"
                                                                            ? { bgcolor: "#e0e0e0" }
                                                                            : {}),
                                                                    } }) }), _jsx("td", { className: "px-4 py-4 text-right text-gray-800", children: formatCurrency(order.vat) }), _jsx("td", { className: "px-4 py-4 text-right text-gray-800", children: formatCurrency(order.phi_dich_vu) }), _jsx("td", { className: "px-4 py-4 text-right font-medium", children: formatCurrency(order.tong_tien) }), _jsx("td", { className: "px-4 py-4 text-gray-800", children: new Date(order.ngay_tao).toLocaleString("vi-VN", {
                                                                    day: "2-digit",
                                                                    month: "2-digit",
                                                                    year: "numeric",
                                                                    hour: "2-digit",
                                                                    minute: "2-digit",
                                                                }) }), _jsx("td", { className: "px-4 py-4 text-center", children: (() => {
                                                                    let v = (order.trang_thai_don_hang || "").toString();
                                                                    if (["1", "3", "4", "5"].includes(v)) {
                                                                        v =
                                                                            v === "1"
                                                                                ? "Chờ chế biến"
                                                                                : v === "3"
                                                                                    ? "Đang chế biến"
                                                                                    : v === "4"
                                                                                        ? "Đã phục vụ"
                                                                                        : v === "5"
                                                                                            ? "Đã huỷ món"
                                                                                            : v;
                                                                    }
                                                                    const lower = v.toLowerCase();
                                                                    const isCanceled = lower.includes("huỷ") ||
                                                                        lower.includes("hủy") ||
                                                                        lower.includes("huy");
                                                                    const isWaiting = v === "Chờ chế biến";
                                                                    const display = isCanceled ? "Đã huỷ món" : v;
                                                                    return (_jsx(Chip, { label: display, color: display === "Đã phục vụ"
                                                                            ? "success"
                                                                            : display === "Đang chế biến"
                                                                                ? "warning"
                                                                                : isCanceled
                                                                                    ? "error"
                                                                                    : "info", sx: {
                                                                            fontWeight: 500,
                                                                            minWidth: "120px",
                                                                            bgcolor: isWaiting
                                                                                ? "#3b82f6"
                                                                                : isCanceled
                                                                                    ? "#dc2626"
                                                                                    : undefined,
                                                                            color: isWaiting || isCanceled
                                                                                ? "white"
                                                                                : undefined,
                                                                        }, size: "small" }));
                                                                })() }), _jsx("td", { className: "px-4 py-4 text-center", children: _jsx(Chip, { label: order.trang_thai_thanh_toan === 1
                                                                        ? "Đã thanh toán"
                                                                        : "Chưa thanh toán", color: order.trang_thai_thanh_toan === 1
                                                                        ? "success"
                                                                        : "error", sx: { fontWeight: 500, minWidth: "120px" }, size: "small" }) }), _jsx("td", { className: "px-4 py-4 text-center", onClick: (e) => e.stopPropagation(), children: _jsxs("div", { className: "flex items-center justify-center gap-2", children: [_jsx("button", { onClick: (e) => {
                                                                                e.stopPropagation();
                                                                                openEditDialog(order);
                                                                            }, title: "Ch\u1EC9nh s\u1EEDa nhanh", className: "w-8 h-8 flex items-center justify-center bg-blue-100 rounded-md hover:bg-blue-200 transition-colors", children: _jsx("svg", { width: "16", height: "16", viewBox: "0 0 16 16", fill: "none", children: _jsx("path", { d: "M11.013 1.427a1.75 1.75 0 012.474 0l1.086 1.086a1.75 1.75 0 010 2.474l-8.61 8.61c-.21.21-.47.364-.756.445l-3.251.93a.75.75 0 01-.927-.928l.929-3.25a1.75 1.75 0 01.445-.758l8.61-8.61z", fill: "#1d4ed8" }) }) }), _jsx("button", { onClick: (e) => openDeleteConfirm(order.id_don_hang, e), title: "X\u00F3a \u0111\u01A1n", className: "w-8 h-8 flex items-center justify-center bg-red-100 rounded-md hover:bg-red-200 transition-colors", children: _jsx("svg", { width: "16", height: "16", viewBox: "0 0 16 16", fill: "none", children: _jsx("path", { d: "M3.5 2a.5.5 0 0 1 .5-.5h8a.5.5 0 0 1 .5.5v.5H3V2zm0 2h10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4zm2-1v10a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1V3H5.5z", fill: "#dc2626" }) }) })] }) })] }, order.id_don_hang));
                                                }) })] }) })) }), filteredOrders.length > 0 && (_jsxs("div", { className: "flex justify-between items-center", children: [_jsxs("p", { className: "text-sm text-gray-500", children: ["Hi\u1EC3n th\u1ECB ", (currentPage - 1) * itemsPerPage + 1, " \u0111\u1EBFn", " ", Math.min(currentPage * itemsPerPage, filteredOrders.length), " ", "c\u1EE7a ", filteredOrders.length, " \u0111\u01A1n h\u00E0ng"] }), _jsxs("div", { className: "flex gap-2 items-center", children: [_jsx(IconButton, { disabled: currentPage === 1, onClick: () => setCurrentPage((prev) => Math.max(prev - 1, 1)), size: "small", sx: { border: "1px solid #e2e8f0" }, children: _jsx(NavigateBeforeIcon, { fontSize: "small" }) }), Array.from({ length: pageCount }, (_, i) => i + 1).map((page) => (_jsx(Button, { variant: currentPage === page ? "contained" : "outlined", size: "small", onClick: () => setCurrentPage(page), sx: {
                                                    minWidth: "36px",
                                                    height: "36px",
                                                    p: 0,
                                                    backgroundColor: currentPage === page ? "#DE6604" : "white",
                                                    borderColor: currentPage === page ? "#DE6604" : "#e2e8f0",
                                                    color: currentPage === page ? "white" : "#64748b",
                                                    "&:hover": {
                                                        backgroundColor: currentPage === page
                                                            ? "#c25603"
                                                            : "rgba(222, 102, 4, 0.04)",
                                                        borderColor: currentPage === page ? "#c25603" : "#DE6604",
                                                    },
                                                }, children: page }, page))), _jsx(IconButton, { disabled: currentPage === pageCount, onClick: () => setCurrentPage((prev) => Math.min(prev + 1, pageCount)), size: "small", sx: { border: "1px solid #e2e8f0" }, children: _jsx(NavigateNextIcon, { fontSize: "small" }) })] })] }))] }) }) }), _jsxs(Dialog, { open: editOpen, onClose: handleCloseEdit, fullWidth: true, maxWidth: "md", children: [_jsx(DialogTitle, { children: "Ch\u1EC9nh s\u1EEDa \u0111\u01A1n h\u00E0ng" }), _jsx(DialogContent, { dividers: true, children: editOrder ? (_jsxs(Stack, { spacing: 3, mt: 1, children: [_jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsx(TextField, { label: "M\u00E3 \u0111\u01A1n", value: `DH${(editOrder?.id_don_hang ?? 0)
                                                .toString()
                                                .padStart(2, "0")}`, size: "small", disabled: true, fullWidth: true }), _jsx(TextField, { label: "B\u00E0n", value: editOrder ? getTableName(editOrder.id_ban_an) : "", size: "small", disabled: true, fullWidth: true })] }), _jsxs(FormControl, { size: "small", fullWidth: true, children: [_jsx(InputLabel, { id: "edit-order-status-label", children: "Tr\u1EA1ng th\u00E1i \u0111\u01A1n" }), _jsxs(Select, { labelId: "edit-order-status-label", label: "Tr\u1EA1ng th\u00E1i \u0111\u01A1n", value: editOrderStatus, onChange: (e) => {
                                                const target = e.target.value;
                                                const currentDisplay = normalizeDisplayStatus(editOrder?.trang_thai_don_hang);
                                                if (!canTransition(currentDisplay, target)) {
                                                    if (target === "Đã huỷ món" &&
                                                        currentDisplay !== "Chờ chế biến") {
                                                        toast.warning("Chỉ có thể huỷ khi đơn đang 'Chờ chế biến'.");
                                                    }
                                                    else if (currentDisplay === "Đã phục vụ" ||
                                                        currentDisplay === "Đã huỷ món") {
                                                        toast.info("Trạng thái hiện tại là cuối cùng, không thể thay đổi.");
                                                    }
                                                    else {
                                                        toast.warning("Không thể hạ trạng thái đơn.");
                                                    }
                                                    return;
                                                }
                                                setEditOrderStatus(target);
                                            }, children: [_jsx(MenuItem, { value: "Ch\u1EDD ch\u1EBF bi\u1EBFn", disabled: ["Đã phục vụ", "Đã huỷ món"].includes(normalizeDisplayStatus(editOrder?.trang_thai_don_hang)), children: "Ch\u1EDD ch\u1EBF bi\u1EBFn" }), _jsx(MenuItem, { value: "\u0110ang ch\u1EBF bi\u1EBFn", disabled: ["Đã phục vụ", "Đã huỷ món"].includes(normalizeDisplayStatus(editOrder?.trang_thai_don_hang)), children: "\u0110ang ch\u1EBF bi\u1EBFn" }), _jsx(MenuItem, { value: "\u0110\u00E3 ph\u1EE5c v\u1EE5", disabled: ["Đã phục vụ", "Đã huỷ món"].includes(normalizeDisplayStatus(editOrder?.trang_thai_don_hang)), children: "\u0110\u00E3 ph\u1EE5c v\u1EE5" }), _jsx(MenuItem, { value: "\u0110\u00E3 hu\u1EF7 m\u00F3n", disabled: normalizeDisplayStatus(editOrder?.trang_thai_don_hang) !==
                                                        "Chờ chế biến", children: "\u0110\u00E3 hu\u1EF7 m\u00F3n" })] })] }), _jsxs(FormControl, { size: "small", fullWidth: true, children: [_jsx(InputLabel, { id: "edit-payment-status-label", children: "Tr\u1EA1ng th\u00E1i thanh to\u00E1n" }), _jsxs(Select, { labelId: "edit-payment-status-label", label: "Tr\u1EA1ng th\u00E1i thanh to\u00E1n", value: editPaymentStatus, onChange: (e) => setEditPaymentStatus(Number(e.target.value)), children: [_jsx(MenuItem, { value: 1, children: "\u0110\u00E3 thanh to\u00E1n" }), _jsx(MenuItem, { value: 0, children: "Ch\u01B0a thanh to\u00E1n" })] })] }), _jsxs("div", { children: [_jsx("h4", { className: "font-semibold text-sm mb-2", children: "M\u00F3n trong \u0111\u01A1n" }), _jsxs("div", { className: "space-y-3 max-h-72 overflow-y-auto pr-1", children: [editItems.map((item, idx) => (_jsxs("div", { className: "grid grid-cols-12 gap-2 items-start border rounded-md p-2", children: [_jsx("div", { className: "col-span-4 text-sm font-medium", children: item.ten_mon_an || item.mon_an?.ten_mon_an }), _jsx("div", { className: "col-span-2", children: _jsx(TextField, { label: "SL", type: "number", size: "small", value: item.so_luong, onChange: (e) => {
                                                                    const val = Math.max(1, Number(e.target.value));
                                                                    setEditItems((prev) => {
                                                                        const copy = [...prev];
                                                                        copy[idx] = { ...copy[idx], so_luong: val };
                                                                        recalcTotals(copy);
                                                                        return copy;
                                                                    });
                                                                }, inputProps: { min: 1 } }) }), _jsx("div", { className: "col-span-2 text-right text-sm font-semibold pt-2", children: new Intl.NumberFormat("vi-VN").format(Number(item.gia) * item.so_luong) }), _jsx("div", { className: "col-span-4", children: _jsx(TextField, { label: "Ghi ch\u00FA", size: "small", value: item.ghi_chu || "", onChange: (e) => {
                                                                    const val = e.target.value;
                                                                    setEditItems((prev) => {
                                                                        const copy = [...prev];
                                                                        copy[idx] = { ...copy[idx], ghi_chu: val };
                                                                        return copy;
                                                                    });
                                                                }, fullWidth: true }) })] }, idx))), editItems.length === 0 && (_jsx("div", { className: "text-xs text-gray-500", children: "Kh\u00F4ng c\u00F3 m\u00F3n." }))] }), _jsxs("div", { className: "flex justify-between items-center mt-3 text-sm font-medium", children: [_jsx("span", { children: "T\u1ED5ng t\u1EA1m t\u00EDnh:" }), _jsxs("span", { children: [new Intl.NumberFormat("vi-VN").format(editOrder.tong_tien), " ", "\u0111"] })] })] })] })) : (_jsx("div", { className: "py-6 text-gray-500 text-sm", children: "Kh\u00F4ng c\u00F3 d\u1EEF li\u1EC7u." })) }), _jsxs(DialogActions, { children: [_jsx(Button, { onClick: handleCloseEdit, disabled: savingEdit, children: "H\u1EE7y" }), _jsx(Button, { onClick: handleSaveEdit, variant: "contained", disabled: savingEdit || !editOrder, sx: { bgcolor: "#DE6604", "&:hover": { bgcolor: "#c25603" } }, children: savingEdit ? "Đang lưu..." : "Lưu" })] })] }), _jsxs(Dialog, { open: addOpen, onClose: () => !savingAdd && setAddOpen(false), fullWidth: true, maxWidth: "sm", children: [_jsx(DialogTitle, { children: "T\u1EA1o \u0111\u01A1n h\u00E0ng m\u1EDBi" }), _jsx(DialogContent, { dividers: true, children: _jsxs(Stack, { spacing: 3, mt: 1, children: [_jsxs(FormControl, { size: "small", fullWidth: true, children: [_jsx(InputLabel, { id: "add-table-label", children: "Ch\u1ECDn b\u00E0n" }), _jsxs(Select, { labelId: "add-table-label", label: "Ch\u1ECDn b\u00E0n", value: newOrder.id_ban_an, onChange: (e) => setNewOrder((prev) => ({
                                                ...prev,
                                                id_ban_an: Number(e.target.value),
                                            })), children: [_jsx(MenuItem, { value: 0, children: "-- Ch\u1ECDn b\u00E0n --" }), tables.map((table) => (_jsx(MenuItem, { value: table.id_ban_an, children: table.ten_ban }, table.id_ban_an)))] })] }), _jsx(TextField, { label: "Ph\u00ED d\u1ECBch v\u1EE5", type: "number", size: "small", value: newOrder.phi_dich_vu, onChange: (e) => setNewOrder((prev) => ({
                                        ...prev,
                                        phi_dich_vu: Number(e.target.value),
                                    })), inputProps: { min: 0 } }), _jsx(TextField, { label: "VAT", type: "number", size: "small", value: newOrder.vat, onChange: (e) => setNewOrder((prev) => ({
                                        ...prev,
                                        vat: Number(e.target.value),
                                    })), inputProps: { min: 0 } }), _jsx(TextField, { label: "T\u1ED5ng ti\u1EC1n", type: "number", size: "small", value: newOrder.tong_tien, onChange: (e) => setNewOrder((prev) => ({
                                        ...prev,
                                        tong_tien: Number(e.target.value),
                                    })), inputProps: { min: 0 } }), _jsx(Box, { sx: { p: 2, bgcolor: "#f3f4f6", borderRadius: 1 }, children: _jsx("p", { className: "text-xs text-gray-600 mb-2", children: "Sau khi t\u1EA1o \u0111\u01A1n, b\u1EA1n c\u00F3 th\u1EC3 th\u00EAm c\u00E1c m\u00F3n \u0103n th\u00F4ng qua trang chi ti\u1EBFt" }) })] }) }), _jsxs(DialogActions, { children: [_jsx(Button, { onClick: () => setAddOpen(false), disabled: savingAdd, children: "H\u1EE7y" }), _jsx(Button, { onClick: handleAddOrder, variant: "contained", disabled: savingAdd, sx: { bgcolor: "#0000FF", "&:hover": { bgcolor: "#0000CC" } }, children: savingAdd ? "Đang tạo..." : "Tạo đơn" })] })] }), _jsxs(Dialog, { open: deleteConfirmOpen, onClose: handleCloseDeleteConfirm, children: [_jsx(DialogTitle, { className: "text-red-600", children: "X\u00E1c nh\u1EADn x\u00F3a \u0111\u01A1n h\u00E0ng" }), _jsx(DialogContent, { dividers: true, children: _jsxs(Stack, { spacing: 2, mt: 1, children: [_jsxs(Box, { sx: {
                                        p: 2,
                                        bgcolor: "#fee2e2",
                                        borderRadius: 1,
                                        border: "1px solid #fecaca",
                                    }, children: [_jsx("p", { className: "text-sm font-medium text-red-800", children: "B\u1EA1n c\u00F3 ch\u1EAFc ch\u1EAFn mu\u1ED1n x\u00F3a \u0111\u01A1n h\u00E0ng n\u00E0y?" }), _jsx("p", { className: "text-xs text-red-600 mt-1", children: "H\u00E0nh \u0111\u1ED9ng n\u00E0y kh\u00F4ng th\u1EC3 ho\u00E0n t\u00E1c." })] }), _jsx(TextField, { label: "L\u00FD do hu\u1EF7 (t\u00F9y ch\u1ECDn)", multiline: true, rows: 3, size: "small", value: deleteReason, onChange: (e) => setDeleteReason(e.target.value), placeholder: "Nh\u1EADp l\u00FD do hu\u1EF7 \u0111\u01A1n...", fullWidth: true })] }) }), _jsxs(DialogActions, { children: [_jsx(Button, { onClick: handleCloseDeleteConfirm, disabled: deletingOrder, children: "H\u1EE7y" }), _jsx(Button, { onClick: handleDeleteOrder, variant: "contained", disabled: deletingOrder, sx: { bgcolor: "#dc2626", "&:hover": { bgcolor: "#b91c1c" } }, children: deletingOrder ? "Đang xóa..." : "Xóa đơn" })] })] })] }));
}
