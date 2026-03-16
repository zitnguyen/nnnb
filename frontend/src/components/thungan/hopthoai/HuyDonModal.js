import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { motion } from "framer-motion"; // <-- IMPORT FRAMER-MOTION
import { toast } from "react-toastify"; // <-- THÊM TOAST
// Danh sách các lý do
const reasons = [
    "Có việc gấp, cần rời đi",
    "Không hài lòng với thái độ phục vụ",
    "Đợi món lâu",
    "Nhân viên thao tác nhầm",
    "Thanh toán lỗi",
    "Bị trùng đơn",
];
const HuyDonModal = ({ open, onClose, onSubmit, idDonHang }) => {
    // State để lưu lý do được chọn
    const [selectedReason, setSelectedReason] = useState(reasons[0]);
    // State để lưu nội dung lý do "Khác"
    const [otherReason, setOtherReason] = useState("");
    // State loading khi đang xử lý hủy đơn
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
    // Hàm xử lý khi nhấn nút "Xác nhận"
    const handleSubmit = async () => {
        // Nếu chọn "Khác", lý do cuối cùng là nội dung nhập vào, ngược lại là lý do đã chọn
        const finalReason = selectedReason === "Khác" ? otherReason.trim() : selectedReason;
        // Kiểm tra xem có lý do chưa
        if (!finalReason) {
            toast.error("Vui lòng chọn hoặc nhập lý do hủy đơn.");
            return;
        }
        setLoading(true); // Bắt đầu loading
        try {
            // === LOGIC HỦY ĐƠN VỚI API SẼ ĐƯỢC GỌI Ở ĐÂY ===
            // if (idDonHang) {
            //   const res = await orderApi.cancelOrder(idDonHang, finalReason);
            //   if (res.data?.status === "success") {
            //     toast.success("Hủy đơn thành công!");
            //     onSubmit(finalReason); // Gọi hàm onSubmit từ component cha
            //   } else {
            //     toast.error(res.data?.message || "Hủy đơn thất bại!");
            //   }
            // } else {
            // Nếu không có idDonHang hoặc chưa tích hợp API, gọi onSubmit luôn
            onSubmit(finalReason);
            // }
        }
        catch (error) {
            console.error("Lỗi khi hủy đơn:", error);
            toast.error("Có lỗi xảy ra khi hủy đơn.");
        }
        finally {
            setLoading(false); // Kết thúc loading
            onClose(); // Đóng modal sau khi xử lý (thành công hay thất bại)
        }
    };
    // Nếu prop 'open' là false, không render gì cả
    if (!open)
        return null;
    // Xác định xem nút "Xác nhận" có bị disabled hay không
    const isSubmitDisabled = loading || (selectedReason === "Khác" && otherReason.trim() === "");
    return (
    // Lớp nền mờ (Backdrop) với framer-motion
    _jsx(motion.div, { onClick: onClose, initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, className: "fixed inset-0 bg-gray-700/50 flex items-center justify-center z-50" // Màu xám mờ
        , children: _jsxs(motion.div, { onClick: (e) => e.stopPropagation(), initial: { scale: 0.95 }, animate: { scale: 1 }, exit: { scale: 0.95 }, className: "bg-white rounded-xl shadow-2xl p-8 w-[420px] max-w-full border border-gray-200", children: [_jsxs("div", { className: "flex items-center gap-3 mb-4", children: [_jsx("img", { src: "/logo.jpg" // Đảm bảo có file logo.jpg ở thư mục public
                            , alt: "logo", className: "h-10 w-10 rounded-full border border-orange-400 shadow" }), _jsxs("div", { children: [_jsx("span", { className: "font-extrabold text-xl text-[#DE6604] tracking-wide drop-shadow-sm", children: "Restaurant Luxury" }), _jsx("div", { className: "text-xs text-gray-500 italic", children: "Fine Dining & Experience" })] })] }), _jsx("h2", { className: "text-center text-2xl font-bold text-[#f5222d] mb-4 tracking-wider drop-shadow", children: "H\u1EE7y \u0111\u01A1n" }), _jsxs("div", { className: "mb-6", children: [_jsx("label", { className: "font-semibold text-lg text-gray-800", children: "L\u00FD do:" }), _jsxs("div", { className: "flex flex-col gap-3 mt-4", children: [reasons.map((reason) => (_jsxs("label", { className: "flex items-center gap-3 cursor-pointer", children: [_jsx("input", { type: "radio", name: "cancel_reason", className: "form-radio h-5 w-5 text-[#DE6604] focus:ring-[#DE6604]", value: reason, checked: selectedReason === reason, onChange: () => {
                                                setSelectedReason(reason);
                                                setOtherReason(""); // Xóa nội dung "Khác" khi chọn lý do khác
                                            }, disabled: loading }), _jsx("span", { className: "text-base text-gray-700", children: reason })] }, reason))), _jsxs("div", { className: "flex items-center gap-3", children: [_jsx("input", { type: "radio", name: "cancel_reason", className: "form-radio h-5 w-5 text-[#DE6604] focus:ring-[#DE6604]", value: "Kh\u00E1c", checked: selectedReason === "Khác", onChange: () => setSelectedReason("Khác"), disabled: loading }), _jsx("label", { className: "text-base text-gray-700 min-w-10", children: "Kh\u00E1c:" }), _jsx("input", { type: "text", className: `border rounded px-3 py-2 flex-1 outline-none focus:border-[#DE6604] focus:ring-1 focus:ring-[#DE6604] ${selectedReason !== "Khác" ? "bg-gray-100 cursor-not-allowed" : ""}`, value: otherReason, onChange: (e) => setOtherReason(e.target.value), onClick: () => setSelectedReason("Khác"), placeholder: "Nh\u1EADp l\u00FD do...", disabled: selectedReason !== "Khác" || loading })] })] })] }), _jsxs("div", { className: "flex justify-end gap-3 mt-2", children: [_jsx("button", { onClick: onClose, className: "px-5 py-2 rounded border border-gray-300 bg-white hover:bg-gray-100 text-gray-700 font-semibold transition", disabled: loading, children: "H\u1EE7y" }), _jsx("button", { onClick: handleSubmit, className: `px-5 py-2 rounded font-semibold shadow transition
              ${isSubmitDisabled
                                ? "bg-gray-300 text-white cursor-not-allowed" // Disabled style
                                : "bg-[#DE6604] hover:bg-[#c45500] text-white" // Active style
                            }
            `, disabled: isSubmitDisabled, children: loading ? "Đang hủy..." : "Xác nhận" })] })] }) }));
};
export default HuyDonModal;
