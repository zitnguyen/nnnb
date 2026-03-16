import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import banApi from "@/api/ban-api";
import { toast } from "react-toastify";
import TableRestaurantIcon from "@mui/icons-material/TableRestaurant";
const statusColor = {
    empty: "text-gray-300",
    occupied: "text-green-500",
    ordering: "text-yellow-500",
};
function normalizeStatus(raw) {
    if (!raw)
        return "trống";
    const s = raw.toLowerCase();
    if (s.includes("gọi") || s.includes("ordering"))
        return "đang gọi món";
    if (s.includes("sử") || s.includes("occupied"))
        return "đang sử dụng";
    if (s.includes("trống") || s.includes("empty"))
        return "trống";
    return "trống";
}
const SoDoBan = ({ onSelectTable, selectedTableId, selectedFloor, searchTerm, refreshTrigger, }) => {
    const [tables, setTables] = useState([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        const fetchTables = async () => {
            setLoading(true);
            try {
                // gọi 1 lần
                const { data: list } = await banApi.layBanKemDon();
                const normalized = (list || []).map((t) => {
                    const count = Number(t.order_count ?? 0);
                    const has = count > 0;
                    return {
                        id_ban_an: t.id_ban_an,
                        ten_ban: t.ten_ban,
                        suc_chua: Number(t.suc_chua ?? 0),
                        trang_thai: has ? "đang sử dụng" : normalizeStatus(t.trang_thai),
                        has_order: has,
                        order_count: count,
                        order_total: Number(t.order_total ?? 0),
                    };
                });
                setTables(normalized);
            }
            catch (e) {
                console.error("Lỗi lấy bàn kèm đơn:", e);
                toast.error("Không thể tải danh sách bàn — dùng danh sách cơ bản");
                // fallback
                try {
                    const res = await banApi.layTatCaBan(1, 100);
                    const ax = res?.data;
                    const list = (Array.isArray(ax?.data?.data) && ax.data.data) ||
                        (Array.isArray(ax?.data) && ax.data) ||
                        (Array.isArray(ax?.du_lieu) && ax.du_lieu) ||
                        [];
                    setTables(list.map((t) => ({
                        id_ban_an: t.id_ban_an,
                        ten_ban: t.ten_ban,
                        suc_chua: Number(t.suc_chua ?? 0),
                        trang_thai: normalizeStatus(t.trang_thai),
                        has_order: false,
                        order_count: 0,
                        order_total: 0,
                    })));
                }
                catch (fallbackErr) {
                    console.error("Lỗi fallback:", fallbackErr);
                    setTables([]);
                }
            }
            finally {
                setLoading(false);
            }
        };
        fetchTables();
    }, [refreshTrigger]);
    let filteredTables = tables;
    if (searchTerm?.trim()) {
        const keyword = searchTerm.trim().toLowerCase();
        filteredTables = filteredTables.filter((t) => {
            const name = t.ten_ban.toLowerCase();
            const status = normalizeStatus(t.trang_thai).toLowerCase();
            const people = String(t.suc_chua);
            return (name.includes(keyword) ||
                status.includes(keyword) ||
                people.includes(keyword));
        });
    }
    if (loading) {
        return (_jsx("div", { className: "flex-1 p-4 w-full max-w-full", children: _jsx("div", { className: "flex items-center justify-center h-64", children: _jsx("div", { className: "animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500" }) }) }));
    }
    return (_jsxs("div", { className: "flex-1 p-4 w-full max-w-full", children: [_jsxs("div", { className: "flex gap-4 mb-4", children: [_jsxs("div", { className: "flex items-center gap-1", children: [_jsx(TableRestaurantIcon, { className: "text-green-500" }), _jsx("span", { className: "text-xs", children: "\u0110ang s\u1EED d\u1EE5ng" })] }), _jsxs("div", { className: "flex items-center gap-1", children: [_jsx(TableRestaurantIcon, { className: "text-yellow-500" }), _jsx("span", { className: "text-xs", children: "\u0110ang g\u1ECDi m\u00F3n" })] }), _jsxs("div", { className: "flex items-center gap-1", children: [_jsx(TableRestaurantIcon, { className: "text-gray-300" }), _jsx("span", { className: "text-xs", children: "C\u00F2n tr\u1ED1ng" })] })] }), _jsx("div", { className: "w-full px-4", children: _jsx("div", { className: "grid gap-6", style: { gridTemplateColumns: "repeat(auto-fit, minmax(7rem, 1fr))" }, children: filteredTables.map((table) => {
                        const isSelected = selectedTableId === table.id_ban_an;
                        const normalized = normalizeStatus(table.trang_thai);
                        const count = Number(table.order_count || 0);
                        const hasOrder = count > 0;
                        const visual = hasOrder
                            ? "occupied"
                            : normalized === "đang gọi món"
                                ? "ordering"
                                : "empty";
                        return (_jsxs("div", { onClick: () => onSelectTable(table.id_ban_an), className: `
                  cursor-pointer min-w-[7rem] w-28 h-28 rounded-xl border
                  flex flex-col items-center justify-center shadow relative group transition
                  hover:shadow-lg hover:-translate-y-1 hover:border-[#DE6604]
                  ${isSelected
                                ? "border-2 border-[#DE6604] bg-orange-50"
                                : "border-gray-200 bg-white"}
                `, children: [_jsx("span", { className: "font-bold text-base text-center mb-1", children: table.ten_ban }), _jsx(TableRestaurantIcon, { className: `${statusColor[visual]} text-4xl transition` }), _jsxs("span", { className: "mt-2 bg-[#DE6604] text-white text-xs rounded-full px-3 py-0.5 shadow font-medium", children: [table.suc_chua, " ng\u01B0\u1EDDi"] }), hasOrder && (_jsx("div", { className: "absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center", children: _jsx("span", { className: "text-white text-xs font-bold", children: count }) }))] }, table.id_ban_an));
                    }) }) })] }));
};
export default SoDoBan;
