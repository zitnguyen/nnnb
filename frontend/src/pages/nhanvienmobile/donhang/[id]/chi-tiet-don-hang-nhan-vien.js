import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMemo, useCallback, useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import orderApi from "../../../../api/don-hang-api";
import { toast } from "react-toastify";
const statusColors = {
    "Chờ chế biến": {
        bg: "bg-blue-50 text-blue-700",
        dot: "bg-blue-500",
        label: "Chờ chế biến",
    },
    "Đang chế biến": {
        bg: "bg-amber-50 text-amber-700",
        dot: "bg-amber-400",
        label: "Đang chế biến",
    },
    "Đã phục vụ": {
        bg: "bg-emerald-50 text-emerald-700",
        dot: "bg-emerald-400",
        label: "Đã phục vụ",
    },
    "Đã huỷ món": {
        bg: "bg-red-50 text-red-700",
        dot: "bg-red-400",
        label: "Đã huỷ món",
    },
};
function formatCurrency(value) {
    if (value === undefined || value === null || value === "")
        return "0";
    const num = typeof value === "string" ? parseFloat(value) : value;
    if (isNaN(num))
        return "0";
    return new Intl.NumberFormat("vi-VN").format(num);
}
export default function ChiTietDonHangNhanVien() {
    const { id } = useParams();
    const navigate = useNavigate();
    const orderId = Number(id);
    const { data, isLoading, isFetching, error, refetch } = useQuery({
        queryKey: ["order-detail-staff", orderId],
        enabled: !!orderId,
        queryFn: async () => {
            const res = await orderApi.layChiTietDon(orderId);
            return res.data?.data || res.data?.du_lieu;
        },
    });
    const order = data;
    const stripVN = (s) => s
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .toLowerCase();
    const normalizeItemStatus = useCallback((raw) => {
        if (!raw)
            return "";
        const base = String(raw).trim();
        const simple = stripVN(base);
        const lower = base.toLowerCase();
        if (["pending"].includes(lower))
            return "Chờ chế biến";
        if (["prepared", "processing"].includes(lower))
            return "Đang chế biến";
        if (["served", "completed"].includes(lower))
            return "Đã phục vụ";
        if (["cancelled", "canceled"].includes(lower))
            return "Đã huỷ món";
        if (["1", "cho", "chochebien"].includes(base) ||
            (simple.includes("cho") && simple.includes("chebien")))
            return "Chờ chế biến";
        if (["3", "dangchebien"].includes(base) ||
            (simple.includes("dang") && simple.includes("chebien")))
            return "Đang chế biến";
        if (["4", "daphucvu"].includes(base) || simple.includes("phucvu"))
            return "Đã phục vụ";
        if (["5", "huy"].includes(base.toLowerCase()) || simple.includes("huy"))
            return "Đã huỷ món";
        return base;
    }, []);
    const normalizeOrderStatus = normalizeItemStatus;
    const getSelectColorClass = (status) => {
        const info = statusColors[status];
        if (!info)
            return "bg-white text-gray-800";
        return info.bg;
    };
    const [editMode, setEditMode] = useState(false);
    const [editableItems, setEditableItems] = useState([]);
    const [originalItems, setOriginalItems] = useState([]);
    const [orderStatus, setOrderStatus] = useState("");
    const [saving, setSaving] = useState(false);
    useEffect(() => {
        if (order?.chi_tiet_don_hang) {
            const mapped = order.chi_tiet_don_hang.map((it) => ({
                ...it,
                trang_thai_che_bien: normalizeItemStatus(it.trang_thai_che_bien || it.trang_thai_mon || "") || "Chờ chế biến",
            }));
            setEditableItems(mapped);
            setOriginalItems(mapped);
            setOrderStatus(normalizeOrderStatus(order.trang_thai_don_hang || "Chờ chế biến"));
        }
    }, [order, normalizeItemStatus, normalizeOrderStatus]);
    const statusOptions = [
        "Chờ chế biến",
        "Đang chế biến",
        "Đã phục vụ",
        "Đã huỷ món",
    ];
    const allItemsServed = useMemo(() => editableItems.length > 0 &&
        editableItems.every((it) => normalizeItemStatus(it.trang_thai_che_bien || "") === "Đã phục vụ"), [editableItems, normalizeItemStatus]);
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
    const canTransition = (currentDisplay, targetDisplay) => {
        if (currentDisplay === targetDisplay)
            return true;
        const cur = getStatusCode(currentDisplay);
        const next = getStatusCode(targetDisplay);
        if (currentDisplay === "Đã phục vụ" || currentDisplay === "Đã huỷ món")
            return false;
        if (targetDisplay === "Đã huỷ món")
            return currentDisplay === "Chờ chế biến";
        if (next < cur)
            return false;
        return true;
    };
    const handleItemStatusChange = (idx, newStatus) => {
        setEditableItems((prev) => {
            const copy = [...prev];
            const cur = copy[idx];
            if (!cur)
                return prev;
            if (!canTransition(cur.trang_thai_che_bien || "", newStatus)) {
                if (newStatus === "Đã huỷ món" &&
                    cur.trang_thai_che_bien !== "Chờ chế biến") {
                    toast.warning("Chỉ huỷ được khi món đang 'Chờ chế biến'.");
                }
                else if (cur.trang_thai_che_bien === "Đã phục vụ" ||
                    cur.trang_thai_che_bien === "Đã huỷ món") {
                    toast.info("Món đã ở trạng thái cuối cùng.");
                }
                else {
                    toast.warning("Không thể hạ trạng thái món.");
                }
                return prev;
            }
            copy[idx] = { ...cur, trang_thai_che_bien: newStatus };
            return copy;
        });
    };
    const handleOrderStatusSelect = (target) => {
        if (target === "Đã phục vụ" && !allItemsServed) {
            toast.warning("Chỉ khi tất cả món 'Đã phục vụ' mới đặt đơn thành 'Đã phục vụ'.");
            return;
        }
        if (!canTransition(orderStatus, target)) {
            if (target === "Đã huỷ món" && orderStatus !== "Chờ chế biến") {
                toast.warning("Chỉ có thể huỷ khi đơn đang 'Chờ chế biến'.");
            }
            else if (orderStatus === "Đã phục vụ" || orderStatus === "Đã huỷ món") {
                toast.info("Trạng thái đơn đã là cuối cùng.");
            }
            else {
                toast.warning("Không thể hạ trạng thái đơn.");
            }
            return;
        }
        setOrderStatus(target);
    };
    const hasItemChanges = useMemo(() => editableItems.some((it, i) => it.trang_thai_che_bien !== originalItems[i]?.trang_thai_che_bien), [editableItems, originalItems]);
    const orderStatusChanged = useMemo(() => orderStatus !== normalizeOrderStatus(order?.trang_thai_don_hang || ""), [orderStatus, order, normalizeOrderStatus]);
    const handleSave = async () => {
        if (!order)
            return;
        if (!hasItemChanges && !orderStatusChanged) {
            toast.info("Không có thay đổi.");
            return;
        }
        setSaving(true);
        try {
            if (orderStatusChanged) {
                await orderApi.capNhatTrangThaiDon(order.id_don_hang, orderStatus);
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
                    id_chi_tiet: it.id_chi_tiet || it.id_chi_tiet_don || 0,
                    trang_thai_che_bien: mapDisplayToEnum(it.trang_thai_che_bien || ""),
                }))
                    .filter((x) => x.id_chi_tiet !== 0);
                if (itemsPayload.length > 0) {
                    await orderApi.nvCapNhatTrangThaiNhieuMon({
                        id_don_hang: order.id_don_hang,
                        items: itemsPayload,
                    });
                }
            }
            toast.success("Cập nhật thành công.");
            setEditMode(false);
            await refetch();
        }
        catch (e) {
            toast.error("Cập nhật thất bại.");
            console.error(e);
        }
        finally {
            setSaving(false);
        }
    };
    const handleCancelEdit = () => {
        setEditMode(false);
        setEditableItems(originalItems);
        setOrderStatus(normalizeOrderStatus(order?.trang_thai_don_hang || "Chờ chế biến"));
    };
    const displayedItems = useMemo(() => {
        if (!order?.chi_tiet_don_hang)
            return [];
        return order.chi_tiet_don_hang.map((it) => {
            const rawStatus = it.trang_thai_che_bien ?? it.trang_thai_mon ?? it.trang_thai ?? "";
            const normalized = normalizeItemStatus(rawStatus);
            return {
                ...it,
                trang_thai_che_bien: normalized || "Chờ chế biến",
            };
        });
    }, [order, normalizeItemStatus]);
    return (_jsxs("main", { className: "min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-100 relative overflow-hidden", children: [_jsxs("div", { className: "absolute inset-0 overflow-hidden pointer-events-none", children: [_jsx("div", { className: "absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/10 to-purple-600/10 rounded-full blur-3xl animate-pulse" }), _jsx("div", { className: "absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-orange-400/10 to-pink-600/10 rounded-full blur-3xl animate-pulse delay-1000" })] }), _jsxs("div", { className: "relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8", children: [_jsxs("div", { className: "mb-6 flex items-center gap-3", children: [_jsx("button", { onClick: () => navigate(-1), className: "px-4 py-2 rounded-xl bg-white/70 border border-gray-200 hover:bg-white shadow-sm text-sm font-medium backdrop-blur-sm", children: "\u2190 Quay l\u1EA1i" }), _jsxs("h1", { className: "text-xl sm:text-2xl font-black text-gray-900", children: ["Chi ti\u1EBFt \u0111\u01A1n h\u00E0ng #", orderId] })] }), isLoading || isFetching ? (_jsxs("div", { className: "bg-white/70 backdrop-blur-xl rounded-2xl p-8 border border-gray-200 animate-pulse", children: [_jsx("div", { className: "h-6 bg-gray-200 rounded w-1/3 mb-4" }), _jsx("div", { className: "space-y-2", children: Array.from({ length: 6 }).map((_, i) => (_jsx("div", { className: "h-4 bg-gray-200 rounded" }, i))) })] })) : error ? (_jsx("div", { className: "bg-red-50 border border-red-200 text-red-700 p-6 rounded-xl", children: "Kh\u00F4ng t\u1EA3i \u0111\u01B0\u1EE3c d\u1EEF li\u1EC7u \u0111\u01A1n h\u00E0ng." })) : !order ? (_jsx("div", { className: "bg-white/70 border border-gray-200 p-8 rounded-2xl text-center text-gray-600", children: "Kh\u00F4ng t\u00ECm th\u1EA5y \u0111\u01A1n h\u00E0ng." })) : (_jsxs("div", { className: "bg-white/80 backdrop-blur-xl rounded-2xl border border-gray-200/50 overflow-hidden flex flex-col h-[calc(100vh-180px)]", children: [_jsx("div", { className: "px-6 py-5 border-b border-gray-200/60 bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 text-white flex-shrink-0", children: _jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4", children: [_jsxs("div", { className: "flex items-center gap-4", children: [_jsx("div", { className: "w-14 h-14 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/20", children: _jsxs("span", { className: "text-xl font-black", children: ["#", order.id_don_hang] }) }), _jsxs("div", { children: [_jsx("h2", { className: "text-2xl font-black leading-tight", children: "\u0110\u01A1n h\u00E0ng b\u1EBFp" }), _jsxs("div", { className: "flex flex-wrap items-center gap-4 text-white/70 text-sm mt-1", children: [_jsxs("span", { className: "flex items-center gap-2", children: [_jsx("span", { className: "w-2 h-2 bg-blue-400 rounded-full" }), "B\u00E0n ", order.ban_an?.ten_ban || "?"] }), _jsx("span", { children: order.created_at
                                                                        ? new Date(order.created_at).toLocaleString("vi-VN")
                                                                        : "" }), _jsxs("span", { className: "font-semibold", children: [formatCurrency(order.tong_tien), " VN\u0110"] })] })] })] }), order.trang_thai_don_hang && (_jsx("div", { className: "flex items-center gap-3", children: _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("div", { className: "text-xs font-medium text-white/60 uppercase tracking-wider", children: "Tr\u1EA1ng th\u00E1i \u0111\u01A1n" }), (() => {
                                                        const normalized = normalizeOrderStatus(order.trang_thai_don_hang);
                                                        const info = statusColors[normalized] || {
                                                            bg: "bg-gray-100 text-gray-700",
                                                            dot: "bg-gray-400",
                                                            label: normalized || order.trang_thai_don_hang,
                                                        };
                                                        return (_jsxs("span", { className: `inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold ${info.bg}`, children: [_jsx("span", { className: `w-2 h-2 rounded-full ${info.dot}` }), info.label] }));
                                                    })(), editMode && (_jsx("span", { className: "text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/10 border border-white/20 text-white/80", children: "\u0110ang ch\u1EC9nh s\u1EEDa" }))] }) }))] }) }), _jsx("div", { className: "flex-1 overflow-y-auto", children: _jsx("div", { className: "p-4 sm:p-6 space-y-4", children: (editMode ? editableItems : displayedItems).map((item, idx) => {
                                        const statusInfo = statusColors[item.trang_thai_che_bien || ""] || {
                                            bg: "bg-gray-50 text-gray-600",
                                            dot: "bg-gray-400",
                                            label: item.trang_thai_che_bien || "Không xác định",
                                        };
                                        const changed = editMode &&
                                            originalItems[idx] &&
                                            item.trang_thai_che_bien !==
                                                originalItems[idx].trang_thai_che_bien;
                                        return (_jsxs("div", { className: `group bg-white/70 backdrop-blur-sm rounded-2xl p-4 sm:p-5 border transition-all duration-300 hover:shadow-lg hover:shadow-gray-900/5 ${changed
                                                ? "border-amber-400/60 ring-1 ring-amber-300/50"
                                                : "border-gray-200/50"}`, children: [_jsxs("div", { className: "flex flex-col md:hidden gap-3", children: [_jsxs("div", { className: "flex items-start justify-between gap-3", children: [_jsxs("div", { className: "flex-1 min-w-0", children: [_jsxs("div", { className: "text-base font-bold text-gray-900 line-clamp-2 mb-1 flex items-center gap-2", children: [item.mon_an?.ten_mon_an || item.ten_mon_an, changed && (_jsx("span", { className: "text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700", children: "\u0110\u1ED5i" }))] }), _jsxs("div", { className: "flex items-center gap-3 text-sm text-gray-600", children: [_jsxs("span", { children: ["\u00D7", item.so_luong] }), _jsxs("span", { className: "font-medium", children: [formatCurrency(item.gia), " VN\u0110"] })] })] }), _jsx("div", { className: `w-3 h-3 rounded-full ${statusInfo.dot}` })] }), !editMode ? (_jsxs("div", { className: `inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold ${statusInfo.bg} w-fit`, children: [_jsx("span", { className: `w-2 h-2 rounded-full ${statusInfo.dot}` }), statusInfo.label] })) : (_jsx("select", { value: item.trang_thai_che_bien, onChange: (e) => handleItemStatusChange(idx, e.target.value), className: `px-3 py-1.5 rounded-lg text-xs font-semibold focus:outline-none border ${getSelectColorClass(item.trang_thai_che_bien || "")}`, children: statusOptions.map((opt) => (_jsx("option", { value: opt, disabled: !canTransition(item.trang_thai_che_bien || "", opt), children: opt }, opt))) }))] }), _jsxs("div", { className: "hidden md:flex md:flex-col lg:flex-row lg:items-center gap-6 h-full min-h-[140px]", children: [_jsx("div", { className: "flex-1 min-w-0", children: _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-4 h-full", children: [_jsxs("div", { className: "sm:col-span-2 flex flex-col justify-center", children: [_jsx("div", { className: "text-xs font-medium text-gray-500 mb-2 uppercase tracking-wider", children: "T\u00EAn m\u00F3n \u0103n" }), _jsxs("div", { className: "text-lg font-black text-gray-900 line-clamp-2 flex items-center gap-2", children: [item.mon_an?.ten_mon_an || item.ten_mon_an, changed && (_jsx("span", { className: "text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700", children: "\u0110\u1ED5i" }))] })] }), _jsxs("div", { className: "flex sm:flex-col gap-4 sm:gap-2 justify-center", children: [_jsxs("div", { className: "flex-1 sm:flex-none", children: [_jsx("div", { className: "text-xs font-medium text-gray-500 mb-1 uppercase tracking-wider", children: "S\u1ED1 l\u01B0\u1EE3ng" }), _jsx("div", { className: "inline-flex items-center bg-gray-100 rounded-lg px-3 py-1 w-full sm:w-auto justify-center", children: _jsxs("span", { className: "text-base font-black text-gray-900", children: ["\u00D7", item.so_luong] }) })] }), _jsxs("div", { className: "flex-1 sm:flex-none sm:mt-2", children: [_jsx("div", { className: "text-xs font-medium text-gray-500 mb-1 uppercase tracking-wider", children: "Gi\u00E1 ti\u1EC1n" }), _jsxs("div", { className: "text-base font-bold text-gray-900 text-center sm:text-left", children: [formatCurrency(item.gia), " VN\u0110"] })] })] })] }) }), _jsxs("div", { className: "w-full lg:w-72 lg:flex-shrink-0 flex flex-col justify-center", children: [_jsx("div", { className: "text-xs font-medium text-gray-500 mb-3 uppercase tracking-wider", children: "Tr\u1EA1ng th\u00E1i m\u00F3n" }), !editMode ? (_jsxs("div", { className: `inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold ${statusInfo.bg} w-fit`, children: [_jsx("span", { className: `w-2 h-2 rounded-full ${statusInfo.dot}` }), statusInfo.label] })) : (_jsx("select", { value: item.trang_thai_che_bien, onChange: (e) => handleItemStatusChange(idx, e.target.value), className: `px-4 py-2 rounded-lg text-sm font-semibold focus:outline-none border ${getSelectColorClass(item.trang_thai_che_bien || "")}`, children: statusOptions.map((opt) => (_jsx("option", { value: opt, disabled: !canTransition(item.trang_thai_che_bien || "", opt), children: opt }, opt))) }))] })] })] }, idx));
                                    }) }) }), _jsxs("div", { className: "px-6 py-4 border-t border-gray-200/60 bg-gray-50/80 backdrop-blur-sm flex-shrink-0 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between", children: [_jsxs("div", { className: "text-sm text-gray-600 flex items-center gap-4 flex-wrap", children: [_jsxs("span", { children: ["T\u1ED5ng ti\u1EC1n:", " ", _jsxs("span", { className: "font-bold text-gray-900", children: [formatCurrency(order.tong_tien), " VN\u0110"] })] }), editMode && (_jsxs("div", { className: "flex items-center gap-2 text-xs", children: [_jsx("span", { className: "text-gray-500", children: "Tr\u1EA1ng th\u00E1i \u0111\u01A1n:" }), _jsx("select", { value: orderStatus, onChange: (e) => handleOrderStatusSelect(e.target.value), className: `px-3 py-1.5 rounded-lg text-xs font-semibold focus:outline-none border shadow-sm cursor-pointer ${getSelectColorClass(orderStatus)}`, children: statusOptions.map((opt) => (_jsx("option", { value: opt, disabled: !canTransition(orderStatus, opt) ||
                                                                (opt === "Đã phục vụ" && !allItemsServed), children: opt }, opt))) })] }))] }), _jsxs("div", { className: "flex items-center gap-2 flex-wrap justify-end", children: [!editMode && (_jsxs(_Fragment, { children: [_jsx("button", { onClick: () => refetch(), className: "px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold shadow-md shadow-emerald-500/30 text-sm", children: "L\u00E0m m\u1EDBi" }), _jsx("button", { onClick: () => setEditMode(true), className: "px-5 py-2 rounded-xl bg-gray-500 text-white font-semibold shadow-md hover:bg-gray-400 text-sm", children: "Ch\u1EC9nh s\u1EEDa" })] })), editMode && (_jsxs(_Fragment, { children: [_jsx("button", { onClick: handleSave, disabled: saving || (!hasItemChanges && !orderStatusChanged), className: "px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold shadow-md shadow-emerald-500/30 text-sm", children: saving ? "Đang lưu..." : "Lưu" }), _jsx("button", { onClick: handleCancelEdit, disabled: saving, className: "px-5 py-2 rounded-xl bg-gray-300 hover:bg-gray-400 disabled:opacity-50 text-gray-900 font-semibold text-sm", children: "H\u1EE7y" }), _jsx("button", { onClick: () => refetch(), disabled: saving, className: "px-5 py-2 rounded-xl bg-white hover:bg-gray-100 border border-gray-300 text-gray-800 font-semibold text-sm disabled:opacity-50", children: "L\u00E0m m\u1EDBi" })] }))] })] })] }))] })] }));
}
