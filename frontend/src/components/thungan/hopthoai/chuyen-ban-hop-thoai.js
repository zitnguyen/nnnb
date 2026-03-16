import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import banApi from "@/api/ban-api";
const ChuyenBanHopThoai = ({ onClose, tables, onTransferSuccess, idBanCu, idDonHang, }) => {
    // State lưu bàn mới được chọn
    const [selectedTable, setSelectedTable] = useState(null);
    // State loading khi chuyển bàn
    const [loading, setLoading] = useState(false);
    // Thêm tính năng: Đóng modal khi bấm phím ESC
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape")
                onClose(); // Nếu bấm ESC thì đóng modal
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [onClose]);
    // Hàm xử lý chuyển bàn
    const handleTransfer = async () => {
        if (!selectedTable)
            return;
        setLoading(true);
        try {
            const res = await banApi.chuyenBan({
                id_ban_cu: idBanCu,
                id_ban_moi: selectedTable,
                id_don_hang: idDonHang,
            });
            const ok = res.data?.status === "success" || res.data?.error === false;
            if (ok) {
                toast.success("Chuyển bàn thành công!");
                if (onTransferSuccess)
                    onTransferSuccess(selectedTable);
                onClose();
            }
            else {
                toast.error("Chuyển bàn thất bại!");
            }
        }
        catch (err) {
            toast.error("Có lỗi khi chuyển bàn!");
            console.error(err);
        }
        finally {
            setLoading(false);
        }
    };
    return (_jsx(motion.div, { onClick: onClose, initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, className: "fixed inset-0 bg-black/50 flex items-center justify-center z-50", children: _jsxs(motion.div, { onClick: (e) => e.stopPropagation(), initial: { scale: 0.95 }, animate: { scale: 1 }, exit: { scale: 0.95 }, className: "bg-white rounded-xl shadow-2xl p-8 w-[420px] max-w-full border border-gray-200", children: [_jsxs("div", { className: "flex items-center gap-3 mb-4", children: [_jsx("img", { src: "/logo.jpg", alt: "logo", className: "h-10 w-10 rounded-full border border-orange-400 shadow" }), _jsxs("div", { children: [_jsx("span", { className: "font-extrabold text-xl text-[#DE6604] tracking-wide drop-shadow-sm", children: "Restaurant Luxury" }), _jsx("div", { className: "text-xs text-gray-500 italic", children: "Fine Dining & Experience" })] })] }), _jsx("h2", { className: "text-center text-2xl font-bold text-[#DE6604] mb-2 tracking-wider drop-shadow", children: "Chuy\u1EC3n b\u00E0n" }), _jsx("div", { className: "text-center text-gray-600 mb-6", children: "Vui l\u00F2ng ch\u1ECDn b\u00E0n m\u1EDBi \u0111\u1EC3 chuy\u1EC3n h\u00F3a \u0111\u01A1n sang." }), _jsx("div", { className: "mb-6", children: _jsx("div", { className: "grid grid-cols-3 gap-3", children: tables.map((table) => (_jsx("button", { onClick: () => setSelectedTable(table.id), className: `py-2 rounded-lg border font-semibold transition-all
                  ${selectedTable === table.id
                                ? "bg-[#DE6604] text-white border-[#DE6604] shadow-lg scale-105"
                                : "bg-white text-gray-700 border-gray-300 hover:bg-orange-50"}
                `, disabled: loading || table.id === idBanCu, children: table.name }, table.id))) }) }), _jsxs("div", { className: "flex justify-end gap-3 mt-2", children: [_jsx("button", { onClick: onClose, className: "px-5 py-2 rounded border border-gray-300 bg-white hover:bg-gray-100 text-gray-700 font-semibold transition", disabled: loading, children: "H\u1EE7y" }), _jsx("button", { disabled: selectedTable === null || loading, onClick: handleTransfer, className: `px-5 py-2 rounded font-semibold shadow transition
              ${selectedTable === null || loading
                                ? "bg-gray-300 text-white cursor-not-allowed"
                                : "bg-[#DE6604] hover:bg-[#c45500] text-white"}
            `, children: loading ? "Đang chuyển..." : "Xác nhận" })] })] }) }));
};
export default ChuyenBanHopThoai;
