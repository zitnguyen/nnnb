import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import orderApi from "../../../api/don-hang-api";
import { toast } from "react-toastify";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ReceiptIcon from "@mui/icons-material/Receipt";
import TableRestaurantIcon from "@mui/icons-material/TableRestaurant";
import StoreIcon from "@mui/icons-material/Store";
import EventIcon from "@mui/icons-material/Event";
import PaymentIcon from "@mui/icons-material/Payment";
import RefreshIcon from "@mui/icons-material/Refresh";
import { Button, Paper, Card, CardContent, Chip } from "@mui/material";
import InHopThoai from "../../../components/thungan/hopthoai/in-hop-thoai";
import ThanhToanHopThoai from "../../../components/thungan/hopthoai/thanh-toan-hop-thoai";
export default function ChiTietDonHang() {
    const { id } = useParams();
    const [order, setOrder] = useState(null);
    const [orderItems, setOrderItems] = useState([]);
    const [table, setTable] = useState(null);
    const [store, setStore] = useState(null); // cửa hàng
    const [loading, setLoading] = useState(true);
    const [paymentLoading, setPaymentLoading] = useState(false);
    // Edit state (admin detail page)
    const [editMode, setEditMode] = useState(false);
    const [editableItems, setEditableItems] = useState([]);
    const [originalItems, setOriginalItems] = useState([]);
    const [orderDisplayStatus, setOrderDisplayStatus] = useState("");
    const [saving, setSaving] = useState(false);
    const [showInHopThoai, setShowInHopThoai] = useState(false);
    const [showThanhToanHopThoai, setShowThanhToanHopThoai] = useState(false);
    const deriveDisplayDate = useCallback((raw, ctx) => {
        if (!raw)
            return "";
        if (typeof raw === "string" && /\d{1,2}\/\d{1,2}\//.test(raw))
            return raw;
        const candidates = [];
        if (raw)
            candidates.push(raw);
        const context = ctx || {};
        [
            context.created_at,
            context.ngay_tao,
            context.ngay_tao_goc,
            context.updated_at,
        ].forEach((v) => v && candidates.push(v));
        for (const val of candidates) {
            const d = new Date(val);
            if (!isNaN(d.getTime())) {
                return d.toLocaleString("vi-VN", {
                    hour: "2-digit",
                    minute: "2-digit",
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                });
            }
        }
        return "";
    }, []);
    const fetchOrderDetail = useCallback(async () => {
        if (!id)
            return;
        try {
            setLoading(true);
            // Dùng hàm đã chuẩn hoá để luôn lấy ra object đơn hàng
            const orderData = await orderApi.layChiTietDonNormalized(parseInt(id));
            if (orderData) {
                const od = orderData;
                od.ngay_tao_goc = od.ngay_tao || od.created_at;
                od.ngay_tao = deriveDisplayDate(od.ngay_tao_goc, od);
                setOrder(od);
                // Đồng bộ key chi tiết món từ nhiều dạng khác nhau của BE
                const items = (Array.isArray(od?.chi_tiet_don_hangs) && od.chi_tiet_don_hangs) ||
                    (Array.isArray(od?.chi_tiet_don_hang) && od.chi_tiet_don_hang) ||
                    (Array.isArray(od?.chiTietDonHangs) && od.chiTietDonHangs) ||
                    (Array.isArray(od?.chi_tiet_mons) && od.chi_tiet_mons) ||
                    (Array.isArray(od?.items) && od.items) ||
                    [];
                setOrderItems(items);
                setEditableItems(items.map((i) => ({ ...i })));
                setOriginalItems(items.map((i) => ({ ...i })));
                setOrderDisplayStatus(od.trang_thai_don_hang || "Chờ chế biến");
                setTable({
                    id_ban_an: od.id_ban_an,
                    ten_ban: od.ban_an?.ten_ban || `Bàn ${od.id_ban_an}`,
                    suc_chua: od.ban_an?.suc_chua || 4,
                });
                const storeId = od.cua_hang?.id_cua_hang ||
                    od.id_cua_hang ||
                    od.ban_an?.cua_hang?.id_cua_hang ||
                    od.ban_an?.id_cua_hang;
                const storeName = od.cua_hang?.ten_cua_hang ||
                    od.ten_cua_hang ||
                    od.ban_an?.cua_hang?.ten_cua_hang ||
                    od.ban_an?.ten_cua_hang ||
                    "Cửa hàng";
                setStore({ id_cua_hang: storeId, ten_cua_hang: storeName });
            }
            else {
                toast.error("Không tìm thấy đơn hàng hoặc định dạng dữ liệu không đúng");
            }
        }
        catch (error) {
            console.error("Error fetching order detail:", error);
            toast.error("Không thể tải chi tiết đơn hàng");
        }
        finally {
            setLoading(false);
        }
    }, [id, deriveDisplayDate]);
    useEffect(() => {
        fetchOrderDetail();
    }, [fetchOrderDetail]);
    useEffect(() => {
        if (orderItems.length > 0) {
            const calculatedTotal = orderItems.reduce((sum, item) => {
                return sum + (item.mon_an?.gia || 0) * item.so_luong;
            }, 0);
            if (order) {
                setOrder((prevOrder) => {
                    if (prevOrder.tong_tien !== calculatedTotal) {
                        return {
                            ...prevOrder,
                            tong_tien: calculatedTotal,
                        };
                    }
                    return prevOrder;
                });
            }
        }
    }, [orderItems, order]);
    useEffect(() => {
        if (!order)
            return;
        const code = typeof order.trang_thai_don_hang === "string"
            ? parseInt(order.trang_thai_don_hang)
            : order.trang_thai_don_hang;
        const rawStatus = (order.trang_thai_don_hang || "")
            .toString()
            .toLowerCase()
            .trim();
        const canceled = code === 5 || rawStatus.includes("hủy") || rawStatus.includes("huỷ");
        if (canceled) {
            setOrderItems((prev) => prev.map((it) => ({ ...it, trang_thai_che_bien: "Đã huỷ món" })));
        }
    }, [order]);
    // Format currency
    const formatCurrency = (amount) => {
        if (isNaN(amount))
            amount = 0;
        return new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND",
        }).format(amount);
    };
    // Get order status
    const getOrderStatus = () => {
        if (!order)
            return "";
        if (typeof order.trang_thai_thanh_toan === "number") {
            return order.trang_thai_thanh_toan > 0
                ? "Đã thanh toán"
                : "Chưa thanh toán";
        }
        const s = (order.trang_thai_thanh_toan || "").toString().toLowerCase();
        return s === "paid" ||
            s === "đã thanh toán" ||
            s === "da_thanh_toan" ||
            s === "da thanh toan"
            ? "Đã thanh toán"
            : "Chưa thanh toán";
    };
    const getOrderProcessingStatus = () => {
        if (!order)
            return { text: "Chờ chế biến", color: "info" };
        const statusCode = typeof order.trang_thai_don_hang === "string"
            ? parseInt(order.trang_thai_don_hang)
            : order.trang_thai_don_hang;
        switch (statusCode) {
            case 1:
                return { text: "Chờ chế biến", color: "info" };
            case 3:
                return { text: "Đang chế biến", color: "warning" };
            case 4:
                return { text: "Đã phục vụ", color: "success" };
            case 5:
                return { text: "Đã huỷ món", color: "error" };
            default:
                if (typeof order.trang_thai_don_hang === "string") {
                    if (order.trang_thai_don_hang === "Chờ chế biến")
                        return { text: "Chờ chế biến", color: "info" };
                    if (order.trang_thai_don_hang === "Đang chế biến")
                        return { text: "Đang chế biến", color: "warning" };
                    if (order.trang_thai_don_hang === "Đã phục vụ" || order.trang_thai_don_hang === "completed")
                        return { text: "Đã phục vụ", color: "success" };
                    const lowered = order.trang_thai_don_hang.toLowerCase();
                    if (lowered.includes("hủy") || lowered.includes("huỷ"))
                        return { text: "Đã huỷ món", color: "error" };
                }
                return { text: "Chờ chế biến", color: "info" };
        }
    };
    const getItemProcessingStatus = (status) => {
        const orderStatusRaw = (typeof order?.trang_thai_don_hang === "string"
            ? order.trang_thai_don_hang
            : getOrderProcessingStatus().text)
            .toString()
            .toLowerCase();
        if (orderStatusRaw.includes("hủy") || orderStatusRaw.includes("huỷ")) {
            return { text: "Đã huỷ món", color: "error" };
        }
        // Ưu tiên trạng thái thực tế của từng món để tránh override (fix: tất cả hiện "Đang chế biến")
        if (!status)
            return { text: "Chờ chế biến", color: "info" };
        const normalized = status.toLowerCase().trim();
        if (normalized === "pending") {
            return { text: "Chờ chế biến", color: "info" };
        }
        if (normalized.includes("hủy") ||
            normalized.includes("huỷ") ||
            normalized.includes("huy")) {
            return { text: "Đã huỷ món", color: "error" };
        }
        if (normalized.includes("phục vụ") ||
            normalized.includes("phuc vu") ||
            normalized.includes("phucvu")) {
            return { text: "Đã phục vụ", color: "success" };
        }
        if (normalized.includes("đang") || normalized.includes("dang")) {
            return { text: "Đang chế biến", color: "warning" };
        }
        if (normalized.includes("chờ") || normalized.includes("cho")) {
            return { text: "Chờ chế biến", color: "info" };
        }
        return { text: status, color: "info" };
    };
    const normalizeDisplayStatus = (raw) => {
        if (!raw)
            return "Chờ chế biến";
        const v = raw.toString().trim();
        if (["1", "Chờ chế biến", "Cho", "cho", "wait"].includes(v))
            return "Chờ chế biến";
        if (["3", "Đang chế biến", "Dang che bien", "dang"].includes(v))
            return "Đang chế biến";
        if (["4", "completed", "Đã phục vụ", "Da phuc vu", "phuc vu"].includes(v) ||
            v.toLowerCase().includes("phục vụ"))
            return "Đã phục vụ";
        if (["5"].includes(v) ||
            v.toLowerCase().includes("huỷ") ||
            v.toLowerCase().includes("hủy") ||
            v.toLowerCase().includes("huy"))
            return "Đã huỷ món";
        return v;
    };
    const getStatusCode = (s) => {
        switch (s) {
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
    const canTransition = (current, target) => {
        if (current === target)
            return true;
        if (current === "Đã phục vụ" || current === "Đã huỷ món")
            return false;
        if (target === "Đã huỷ món")
            return current === "Chờ chế biến";
        const cur = getStatusCode(current);
        const next = getStatusCode(target);
        if (next < cur)
            return false;
        return true;
    };
    const statusOptions = [
        "Chờ chế biến",
        "Đang chế biến",
        "Đã phục vụ",
        "Đã huỷ món",
    ];
    const allItemsServed = (items) => items.every((i) => normalizeDisplayStatus(i.trang_thai_che_bien || "") === "Đã phục vụ");
    const handleItemEditChange = (idx, newStatus) => {
        setEditableItems((prev) => {
            const copy = [...prev];
            const cur = copy[idx];
            if (!cur)
                return prev;
            const currentDisplay = normalizeDisplayStatus(cur.trang_thai_che_bien || "");
            if (!canTransition(currentDisplay, newStatus))
                return prev;
            copy[idx] = { ...cur, trang_thai_che_bien: newStatus };
            return copy;
        });
    };
    const handleOrderStatusSelect = (target) => {
        const current = normalizeDisplayStatus(orderDisplayStatus);
        if (target === "Đã phục vụ" && !allItemsServed(editableItems)) {
            toast.warning("Chỉ khi tất cả món 'Đã phục vụ' mới đặt đơn thành 'Đã phục vụ'.");
            return;
        }
        if (!canTransition(current, target)) {
            if (target === "Đã huỷ món" && current !== "Chờ chế biến")
                toast.warning("Chỉ huỷ được khi đơn đang 'Chờ chế biến'.");
            else if (current === "Đã phục vụ" || current === "Đã huỷ món")
                toast.info("Trạng thái cuối cùng, không thể đổi.");
            else
                toast.warning("Không thể hạ trạng thái đơn.");
            return;
        }
        setOrderDisplayStatus(target);
    };
    const hasItemChanges = editableItems.some((it, i) => it.trang_thai_che_bien !== originalItems[i]?.trang_thai_che_bien);
    const orderStatusChanged = normalizeDisplayStatus(order?.trang_thai_don_hang || "") !==
        orderDisplayStatus;
    const handleSave = async () => {
        if (!order)
            return;
        if (!hasItemChanges && !orderStatusChanged) {
            toast.info("Không có thay đổi");
            return;
        }
        setSaving(true);
        try {
            if (orderStatusChanged) {
                await orderApi.capNhatTrangThaiDon(order.id_don_hang, orderDisplayStatus);
            }
            if (hasItemChanges) {
                const mapDisplayToEnum = (s) => {
                    switch (s) {
                        case "Chờ chế biến":
                            return "pending";
                        case "Đang chế biến":
                            return "prepared";
                        case "Đã phục vụ":
                            return "served";
                        case "Đã huỷ món":
                            return "cancelled";
                        default:
                            return s;
                    }
                };
                const itemsPayload = editableItems
                    .filter((it, i) => it.trang_thai_che_bien !== originalItems[i]?.trang_thai_che_bien)
                    .map((it) => ({
                    id_chi_tiet: it.id_chi_tiet_don || it.id_chi_tiet,
                    trang_thai_che_bien: mapDisplayToEnum(it.trang_thai_che_bien),
                }))
                    .filter((x) => x.id_chi_tiet);
                if (itemsPayload.length) {
                    await orderApi.nvCapNhatTrangThaiNhieuMon({
                        id_don_hang: order.id_don_hang,
                        items: itemsPayload,
                    });
                }
            }
            toast.success("Cập nhật thành công");
            await fetchOrderDetail();
            setEditMode(false);
        }
        catch (e) {
            toast.error("Lưu thất bại");
            console.error(e);
        }
        finally {
            setSaving(false);
        }
    };
    const handleCancelEdit = () => {
        setEditMode(false);
        setEditableItems(originalItems.map((i) => ({ ...i })));
        setOrderDisplayStatus(normalizeDisplayStatus(order?.trang_thai_don_hang || "Chờ chế biến"));
    };
    // Calculate total amount
    const calculateTotal = () => {
        if (!order)
            return 0;
        const tongTien = typeof order.tong_tien === "string"
            ? parseFloat(order.tong_tien)
            : order.tong_tien || 0;
        const vat = typeof order.vat === "string" ? parseFloat(order.vat) : order.vat || 0;
        const phiDichVu = typeof order.phi_dich_vu === "string"
            ? parseFloat(order.phi_dich_vu)
            : order.phi_dich_vu || 0;
        return tongTien + vat + phiDichVu;
    };
    const handlePrintInvoice = () => setShowInHopThoai(true);
    if (loading) {
        return (_jsx("div", { className: "flex min-h-screen bg-white", children: _jsx("div", { className: "flex-1 flex flex-col", children: _jsx("main", { className: "flex-1 p-6 bg-gray-50", children: _jsx("div", { className: "flex justify-center items-center h-full", children: _jsx("div", { className: "animate-pulse text-lg font-medium text-gray-500", children: "\u0110ang t\u1EA3i th\u00F4ng tin \u0111\u01A1n h\u00E0ng..." }) }) }) }) }));
    }
    if (!order || !table) {
        return (_jsx("div", { className: "flex min-h-screen bg-white", children: _jsx("div", { className: "flex-1 flex flex-col", children: _jsx("main", { className: "flex-1 p-6 bg-gray-50", children: _jsx("div", { className: "flex justify-center items-center h-full", children: _jsxs("div", { className: "text-center", children: [_jsx("div", { className: "text-gray-500 text-lg font-medium mb-4", children: "Kh\u00F4ng t\u00ECm th\u1EA5y \u0111\u01A1n h\u00E0ng" }), _jsx(Link, { to: "/admin/don-hang", className: "px-4 py-2 bg-[#DE6604] text-white rounded-lg hover:bg-[#c25603]", children: "Quay l\u1EA1i danh s\u00E1ch" })] }) }) }) }) }));
    }
    const isOrderPaid = () => {
        if (!order)
            return false;
        if (typeof order.trang_thai_thanh_toan === "number") {
            return order.trang_thai_thanh_toan > 0;
        }
        return (order.trang_thai_thanh_toan === "paid" ||
            order.trang_thai_thanh_toan === "Đã thanh toán");
    };
    return (_jsxs("div", { className: "flex min-h-screen bg-white", children: [_jsx("div", { className: "flex-1 flex flex-col", children: _jsxs("main", { className: "flex-1 p-6 bg-gray-50", children: [_jsxs("div", { className: "mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsxs("button", { onClick: () => window.history.back(), className: "flex items-center px-4 py-2 border border-[#DE6604] text-[#DE6604] hover:bg-[rgba(222,102,4,0.05)] rounded-lg font-medium shadow-sm", children: [_jsx(ArrowBackIcon, { fontSize: "small", className: "mr-1" }), "Quay l\u1EA1i"] }), _jsxs("div", { className: "flex gap-2 flex-wrap", children: [_jsx(Chip, { label: getOrderProcessingStatus().text, color: getOrderProcessingStatus().color, sx: { fontSize: "0.75rem", fontWeight: 600, py: 1 } }), _jsx(Chip, { label: getOrderStatus(), color: order.trang_thai_thanh_toan === "paid" ||
                                                        order.trang_thai_thanh_toan === "Đã thanh toán"
                                                        ? "success"
                                                        : "error", sx: { fontSize: "0.75rem", fontWeight: 600, py: 1 } })] })] }), _jsxs("div", { className: "flex items-center gap-3 justify-end", children: [_jsxs("button", { onClick: () => fetchOrderDetail(), disabled: loading || saving, "aria-label": "L\u00E0m m\u1EDBi d\u1EEF li\u1EC7u \u0111\u01A1n h\u00E0ng", title: "L\u00E0m m\u1EDBi d\u1EEF li\u1EC7u", className: "flex items-center px-3 py-2 border border-gray-300 text-gray-600 hover:bg-gray-100 rounded-lg text-sm font-medium shadow-sm disabled:opacity-50", children: [_jsx(RefreshIcon, { fontSize: "small", className: "mr-1" }), "L\u00E0m m\u1EDBi"] }), !editMode && (_jsx("button", { onClick: () => setEditMode(true), className: "px-4 py-2 bg-gray-500 text-white rounded-lg text-sm font-semibold hover:bg-gray-400 transition-colors shadow", children: "Ch\u1EC9nh s\u1EEDa tr\u1EA1ng th\u00E1i" })), editMode && (_jsxs(_Fragment, { children: [_jsxs("div", { className: "flex items-center gap-2 text-sm bg-white border border-gray-200 rounded-lg px-3 py-2 shadow-sm", children: [_jsx("span", { className: "text-gray-600 font-medium", children: "\u0110\u01A1n:" }), _jsx("select", { "aria-label": "Tr\u1EA1ng th\u00E1i \u0111\u01A1n", value: normalizeDisplayStatus(orderDisplayStatus), onChange: (e) => handleOrderStatusSelect(e.target.value), className: "bg-transparent font-semibold focus:outline-none cursor-pointer", children: statusOptions.map((opt) => (_jsx("option", { value: opt, disabled: (opt === "Đã phục vụ" &&
                                                                    !allItemsServed(editableItems)) ||
                                                                    !canTransition(normalizeDisplayStatus(orderDisplayStatus), opt), children: opt }, opt))) })] }), _jsx("button", { onClick: handleSave, disabled: saving || (!hasItemChanges && !orderStatusChanged), className: "px-4 py-2 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white rounded-lg text-sm font-semibold shadow", children: saving ? "Đang lưu..." : "Lưu" }), _jsx("button", { onClick: handleCancelEdit, disabled: saving, className: "px-4 py-2 bg-gray-200 hover:bg-gray-300 disabled:opacity-50 text-gray-800 rounded-lg text-sm font-semibold", children: "H\u1EE7y" })] }))] })] }), _jsxs(Paper, { elevation: 0, sx: {
                                p: 3,
                                mb: 4,
                                borderRadius: 2,
                                borderTop: "4px solid #DE6604",
                            }, children: [_jsxs("h1", { className: "text-2xl font-bold text-center mb-6", children: ["Chi Ti\u1EBFt \u0110\u01A1n H\u00E0ng #", order.id_don_hang.toString().padStart(3, "0")] }), _jsxs("div", { className: `grid grid-cols-1 ${!isOrderPaid() || isOrderPaid()
                                        ? "lg:grid-cols-3"
                                        : "lg:grid-cols-2"} gap-8`, children: [_jsx(Card, { variant: "outlined", sx: { borderRadius: 2, boxShadow: "none" }, children: _jsxs(CardContent, { className: "flex flex-col gap-3", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx(ReceiptIcon, { sx: { color: "#DE6604" } }), _jsxs("div", { className: "flex flex-col", children: [_jsx("span", { className: "text-sm text-gray-500", children: "M\u00E3 \u0111\u01A1n h\u00E0ng" }), _jsxs("span", { className: "font-semibold", children: ["\u0110H", order.id_don_hang.toString().padStart(3, "0")] })] })] }), _jsxs("div", { className: "flex items-center gap-3", children: [_jsx(TableRestaurantIcon, { sx: { color: "#DE6604" } }), _jsxs("div", { className: "flex flex-col", children: [_jsx("span", { className: "text-sm text-gray-500", children: "B\u00E0n" }), _jsxs("span", { className: "font-semibold", children: [table.ten_ban, " (S\u1EE9c ch\u1EE9a: ", table.suc_chua, " ng\u01B0\u1EDDi)"] })] })] }), _jsxs("div", { className: "flex items-center gap-3", children: [_jsx(StoreIcon, { sx: { color: "#DE6604" } }), _jsxs("div", { className: "flex flex-col", children: [_jsx("span", { className: "text-sm text-gray-500", children: "T\u00EAn c\u1EEDa h\u00E0ng" }), _jsx("span", { className: "font-semibold", children: store?.ten_cua_hang
                                                                            ? `${store.ten_cua_hang}`
                                                                            : "Cửa hàng" })] })] })] }) }), _jsx(Card, { variant: "outlined", sx: { borderRadius: 2, boxShadow: "none" }, children: _jsxs(CardContent, { className: "flex flex-col gap-3", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx(PaymentIcon, { sx: { color: "#DE6604" } }), _jsxs("div", { className: "flex flex-col", children: [_jsx("span", { className: "text-sm text-gray-500", children: "Tr\u1EA1ng th\u00E1i thanh to\u00E1n" }), _jsx("span", { className: `font-semibold ${order.id_thanh_toan > 0
                                                                            ? "text-green-600"
                                                                            : "text-red-600"}`, children: getOrderStatus() })] })] }), _jsxs("div", { className: "flex items-center gap-3", children: [_jsx(EventIcon, { sx: { color: "#DE6604" } }), _jsxs("div", { className: "flex flex-col", children: [_jsx("span", { className: "text-sm text-gray-500", children: "Th\u1EDDi gian \u0111\u1EB7t" }), _jsx("span", { className: "font-semibold", children: order.ngay_tao ||
                                                                            deriveDisplayDate(order.created_at, order) ||
                                                                            "Không có dữ liệu" })] })] }), _jsxs("div", { className: "flex items-center gap-3", children: [_jsx(PaymentIcon, { sx: { color: "#DE6604" } }), _jsxs("div", { className: "flex flex-col", children: [_jsx("span", { className: "text-sm text-gray-500", children: "Tr\u1EA1ng th\u00E1i \u0111\u01A1n h\u00E0ng" }), _jsx("span", { className: `font-semibold ${getOrderProcessingStatus().color === "success"
                                                                            ? "text-green-600"
                                                                            : getOrderProcessingStatus().color === "warning"
                                                                                ? "text-amber-600"
                                                                                : getOrderProcessingStatus().color === "error"
                                                                                    ? "text-red-600"
                                                                                    : "text-blue-600"}`, children: getOrderProcessingStatus().text })] })] })] }) }), !isOrderPaid() ? (_jsx(Card, { variant: "outlined", sx: { borderRadius: 2, boxShadow: "none" }, children: _jsxs(CardContent, { className: "flex flex-col gap-3", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("h3", { className: "text-base font-bold", children: "T\u00F3m t\u1EAFt thanh to\u00E1n" }), _jsx("span", { className: "text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-semibold", children: "Ch\u01B0a thanh to\u00E1n" })] }), _jsxs("div", { className: "space-y-2 text-sm", children: [_jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-gray-600", children: "T\u1EA1m t\u00EDnh" }), _jsx("span", { className: "font-medium", children: formatCurrency(order.tong_tien) })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-gray-600", children: "VAT" }), _jsx("span", { className: "font-medium", children: formatCurrency(order.vat) })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-gray-600", children: "Ph\u00ED d\u1ECBch v\u1EE5" }), _jsx("span", { className: "font-medium", children: formatCurrency(order.phi_dich_vu) })] }), _jsxs("div", { className: "flex justify-between border-t pt-2", children: [_jsx("span", { className: "font-semibold", children: "T\u1ED5ng" }), _jsx("span", { className: "font-bold text-[#DE6604]", children: formatCurrency(calculateTotal()) })] })] }), _jsx(Button, { variant: "contained", fullWidth: true, onClick: () => setShowThanhToanHopThoai(true), sx: {
                                                            bgcolor: "#DE6604",
                                                            "&:hover": { bgcolor: "#c25603" },
                                                            mt: 1,
                                                        }, children: "Thanh to\u00E1n" })] }) })) : (_jsx(Card, { variant: "outlined", sx: { borderRadius: 2, boxShadow: "none" }, children: _jsxs(CardContent, { className: "flex flex-col gap-4 justify-between h-full", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("h3", { className: "text-base font-bold", children: "Thanh to\u00E1n" }), _jsx(Chip, { label: "\u0110\u00E3 thanh to\u00E1n", color: "success", size: "small" })] }), _jsx("div", { className: "mt-auto", children: _jsx(Button, { variant: "contained", fullWidth: true, onClick: () => setShowInHopThoai(true), startIcon: _jsx(ReceiptIcon, {}), sx: {
                                                                bgcolor: "#4caf50",
                                                                "&:hover": { bgcolor: "#388e3c" },
                                                            }, children: "In h\u00F3a \u0111\u01A1n" }) })] }) }))] })] }), _jsxs(Paper, { elevation: 0, sx: { borderRadius: 2, mb: 4, overflow: "hidden" }, children: [_jsx("div", { className: "bg-[#DE6604] text-white py-3 px-4", children: _jsx("h2", { className: "text-lg font-semibold", children: "Chi ti\u1EBFt c\u00E1c m\u00F3n" }) }), _jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "min-w-full text-left bg-white", children: [_jsx("thead", { className: "bg-gray-50", children: _jsxs("tr", { children: [_jsx("th", { className: "px-4 py-3 font-semibold", children: "STT" }), _jsx("th", { className: "px-4 py-3 font-semibold", children: "H\u00ECnh \u1EA3nh" }), _jsx("th", { className: "px-4 py-3 font-semibold", children: "T\u00EAn m\u00F3n" }), _jsx("th", { className: "px-4 py-3 font-semibold text-center", children: "\u0110\u01A1n gi\u00E1" }), _jsx("th", { className: "px-4 py-3 font-semibold text-center", children: "S\u1ED1 l\u01B0\u1EE3ng" }), _jsx("th", { className: "px-4 py-3 font-semibold text-right", children: "Th\u00E0nh ti\u1EC1n" }), _jsx("th", { className: "px-4 py-3 font-semibold", children: "Ghi ch\u00FA" }), _jsx("th", { className: "px-4 py-3 font-semibold text-center", children: "Tr\u1EA1ng th\u00E1i" })] }) }), _jsx("tbody", { children: (editMode ? editableItems : orderItems).map((item, index) => (_jsxs("tr", { className: `border-t border-gray-200 hover:bg-gray-50 transition-colors ${index % 2 === 0 ? "bg-white" : "bg-gray-50"}`, children: [_jsx("td", { className: "px-4 py-3 font-medium", children: index + 1 }), _jsx("td", { className: "px-4 py-3", children: _jsx("div", { className: "w-16 h-16 overflow-hidden rounded-lg border border-gray-200 shadow-sm", children: _jsx("img", { src: item.mon_an?.url_hinh || "/default-food.jpg", alt: item.mon_an?.ten_mon_an || "Món ăn", className: "w-full h-full object-cover", onError: (e) => {
                                                                        e.currentTarget.src = "/default-food.jpg";
                                                                    } }) }) }), _jsx("td", { className: "px-4 py-3", children: _jsxs("div", { children: [_jsx("div", { className: "font-medium", children: item.mon_an?.ten_mon_an }), _jsx("div", { className: "text-xs text-gray-500", children: item.mon_an?.mo_ta })] }) }), _jsx("td", { className: "px-4 py-3 text-center", children: formatCurrency(item.mon_an?.gia || 0) }), _jsx("td", { className: "px-4 py-3 text-center font-medium", children: item.so_luong }), _jsx("td", { className: "px-4 py-3 text-right font-medium", children: formatCurrency((item.mon_an?.gia || 0) * item.so_luong) }), _jsx("td", { className: "px-4 py-3 align-middle max-w-[200px]", children: item.ghi_chu ? (_jsx("span", { className: "text-sm text-gray-700 block overflow-hidden text-ellipsis whitespace-nowrap", children: item.ghi_chu })) : (_jsx("span", { className: "text-xs italic text-gray-400", children: "(Kh\u00F4ng)" })) }), _jsx("td", { className: "px-4 py-3", children: _jsx("div", { className: "flex justify-center", children: !editMode ? ((() => {
                                                                    const status = getItemProcessingStatus(item.trang_thai_che_bien);
                                                                    return (_jsx(Chip, { label: status.text, color: status.color, size: "small", sx: { fontWeight: 500 } }));
                                                                })()) : (_jsx("select", { value: normalizeDisplayStatus(item.trang_thai_che_bien || ""), onChange: (e) => handleItemEditChange(index, e.target.value), className: "px-2 py-1 border rounded text-sm font-medium", children: statusOptions.map((opt) => (_jsx("option", { value: opt, disabled: !canTransition(normalizeDisplayStatus(item.trang_thai_che_bien || ""), opt), children: opt }, opt))) })) }) })] }, item.id_chi_tiet_don))) })] }) })] })] }) }), showInHopThoai && (_jsx(InHopThoai, { onClose: () => setShowInHopThoai(false), tableName: table?.ten_ban || `Bàn ${table?.id_ban_an || ""}`, orderDetail: order })), showThanhToanHopThoai && (_jsx(ThanhToanHopThoai, { onClose: () => setShowThanhToanHopThoai(false), tableName: table?.ten_ban || `Bàn ${table?.id_ban_an || ""}`, orderDetail: order, onPaySuccess: async () => {
                    setShowThanhToanHopThoai(false);
                    await fetchOrderDetail();
                    setShowInHopThoai(true);
                } }))] }));
}
