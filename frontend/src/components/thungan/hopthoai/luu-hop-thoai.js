import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import orderApi from "@/api/don-hang-api";
const LuuHopThoai = ({ onClose, orderDetail }) => {
    // State loading khi lưu hóa đơn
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
    // Hàm xử lý lưu hóa đơn tạm thời
    const handleSave = async () => {
        setLoading(true);
        try {
            await orderApi.luuHoaDonTam(orderDetail);
            toast.success("Lưu hóa đơn thành công!");
            onClose();
        }
        catch (err) {
            toast.error("Lưu hóa đơn thất bại!");
        }
        finally {
            setLoading(false);
        }
    };
    return (_jsx(motion.div, { onClick: onClose, initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, className: "fixed inset-0 bg-black/50 flex items-center justify-center z-50", children: _jsxs(motion.div, { onClick: (e) => e.stopPropagation(), initial: { scale: 0.95 }, animate: { scale: 1 }, exit: { scale: 0.95 }, className: "bg-gradient-to-br from-white via-gray-50 to-orange-50 rounded-xl shadow-2xl border border-orange-200 p-8 w-[400px] max-w-full", children: [_jsxs("div", { className: "flex items-center gap-3 mb-4", children: [_jsx("img", { src: "/logo.jpg", alt: "logo", className: "h-10 w-10 rounded-full border border-orange-400 shadow" }), _jsxs("div", { children: [_jsx("span", { className: "font-extrabold text-xl text-[#DE6604] tracking-wide drop-shadow-sm", children: "Restaurant Luxury" }), _jsx("div", { className: "text-xs text-gray-500 italic", children: "Fine Dining & Experience" })] })] }), _jsx("h2", { className: "text-center text-2xl font-bold text-[#DE6604] mb-2 tracking-wider drop-shadow", children: "L\u01B0u h\u00F3a \u0111\u01A1n" }), _jsx("div", { className: "text-center text-gray-700 mb-6", children: "B\u1EA1n c\u00F3 ch\u1EAFc mu\u1ED1n l\u01B0u h\u00F3a \u0111\u01A1n n\u00E0y t\u1EA1m th\u1EDDi?" }), _jsxs("div", { className: "flex justify-end mt-4 gap-2", children: [_jsx("button", { onClick: onClose, className: "px-5 py-2 bg-gray-300 hover:bg-gray-400 text-gray-700 rounded font-semibold shadow transition", disabled: loading, children: "H\u1EE7y" }), _jsx("button", { onClick: handleSave, className: "px-5 py-2 bg-[#DE6604] hover:bg-[#c45500] text-white rounded font-semibold shadow transition", disabled: loading, children: loading ? "Đang lưu..." : "Lưu hóa đơn" })] })] }) }));
};
export default LuuHopThoai;
