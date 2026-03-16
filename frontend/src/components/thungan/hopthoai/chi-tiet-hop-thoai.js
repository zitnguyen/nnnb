import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useAuth } from "../../../contexts/AuthProvider";
const ChiTietHopThoai = ({ onClose, tableName, orderDetail, }) => {
    console.log("ChiTietHopThoai render:", { orderDetail, tableName });
    const { user } = useAuth();
    const cashierName = user?.ho_ten || user?.ten || user?.name || "-";
    const orderStaffName = orderDetail?.nhan_vien?.ho_ten ||
        orderDetail?.nhan_vien ||
        orderDetail?.nguoi_tao ||
        orderDetail?.created_by_name ||
        orderDetail?.ten_nhan_vien ||
        null;
    const [currentTime, setCurrentTime] = useState(new Date());
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);
        return () => clearInterval(timer);
    }, []);
    const displayTime = currentTime.toLocaleString("vi-VN", {
        dateStyle: "short",
        timeStyle: "short",
    });
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape")
                onClose();
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [onClose]);
    if (!orderDetail) {
        console.log("ChiTietHopThoai: Không có orderDetail");
        return (_jsx(motion.div, { className: "fixed inset-0 bg-black/50 flex items-center justify-center z-50", children: _jsxs(motion.div, { className: "bg-white p-8 rounded-xl shadow-2xl w-[500px] max-w-full border border-gray-200", children: [_jsx("div", { className: "text-center text-gray-500", children: "Kh\u00F4ng c\u00F3 d\u1EEF li\u1EC7u \u0111\u01A1n h\u00E0ng." }), _jsx("div", { className: "mt-6 flex justify-end", children: _jsx("button", { onClick: onClose, className: "px-5 py-2 bg-[#DE6604] hover:bg-[#c45500] text-white rounded font-semibold shadow", children: "\u0110\u00F3ng" }) })] }) }));
    }
    const items = orderDetail.chi_tiet_don_hangs ||
        orderDetail.chi_tiet_don_hang ||
        orderDetail.chiTietDonHangs ||
        orderDetail.chi_tiet_mons ||
        orderDetail.items ||
        [];
    const tamTinh = items.reduce((sum, item) => sum + parseFloat(item.gia) * item.so_luong, 0);
    const service = Math.round(tamTinh * 0.05);
    const vat = Math.round(tamTinh * 0.1);
    const tongCong = tamTinh + service + vat;
    const formatCurrency = (val) => val.toLocaleString("vi-VN") + " ₫";
    const getItemImage = (item) => {
        const src = item?.url_hinh ||
            item?.duong_dan_hinh ||
            item?.hinh_anh ||
            item?.image ||
            item?.mon_an?.url_hinh ||
            "";
        if (typeof src === "string" && src.trim().length > 0)
            return src;
        return "/no-image.png";
    };
    return (_jsx(motion.div, { onClick: onClose, initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, className: "fixed inset-0 bg-black/50 flex items-center justify-center z-50", children: _jsxs(motion.div, { onClick: (e) => e.stopPropagation(), initial: { scale: 0.95 }, animate: { scale: 1 }, exit: { scale: 0.95 }, className: "bg-white p-8 rounded-xl shadow-2xl w-[500px] max-w-full border border-gray-200", children: [_jsxs("div", { className: "flex items-center gap-3 mb-4", children: [_jsx("img", { src: "/logo.jpg", alt: "logo", className: "h-10 w-10 rounded-full border border-orange-400 shadow" }), _jsxs("div", { children: [_jsx("span", { className: "font-extrabold text-xl text-[#DE6604] tracking-wide drop-shadow-sm", children: "Restaurant Luxury" }), _jsx("div", { className: "text-xs text-gray-500 italic", children: "Fine Dining & Experience" })] })] }), _jsx("h2", { className: "text-center text-2xl font-bold text-[#DE6604] mb-2 tracking-wider drop-shadow", children: "Chi ti\u1EBFt h\u00F3a \u0111\u01A1n" }), _jsxs("div", { className: "mb-4 text-sm text-gray-600 flex justify-between", children: [_jsxs("div", { children: [_jsxs("div", { children: [_jsx("span", { className: "font-semibold", children: "S\u1ED1 b\u00E0n:" }), " ", _jsx("span", { className: "text-[#DE6604] font-bold", children: tableName })] }), orderStaffName && (_jsxs("div", { children: [_jsx("span", { className: "font-semibold", children: "NV order:" }), " ", _jsx("span", { className: "font-medium", children: orderStaffName })] })), _jsxs("div", { children: [_jsx("span", { className: "font-semibold", children: "Thu ng\u00E2n:" }), " ", _jsx("span", { className: "font-medium", children: cashierName })] })] }), _jsxs("div", { children: [_jsx("span", { className: "font-semibold", children: "Th\u1EDDi gian:" }), " ", _jsx("span", { children: displayTime })] })] }), _jsx("div", { className: "border rounded-lg overflow-hidden shadow mb-4", children: _jsxs("table", { className: "w-full text-sm border-collapse", children: [_jsx("thead", { className: "bg-[#DE6604]/90 text-white", children: _jsxs("tr", { children: [_jsx("th", { className: "py-2 px-2 text-center font-semibold", children: "#" }), _jsx("th", { className: "py-2 px-2 text-center font-semibold", children: "\u1EA2nh" }), _jsx("th", { className: "py-2 px-2 text-left font-semibold", children: "T\u00EAn m\u00F3n" }), _jsx("th", { className: "py-2 px-2 text-center font-semibold", children: "SL" }), _jsx("th", { className: "py-2 px-2 text-right font-semibold", children: "\u0110\u01A1n gi\u00E1" }), _jsx("th", { className: "py-2 px-2 text-right font-semibold", children: "Th\u00E0nh ti\u1EC1n" })] }) }), _jsx("tbody", { children: items.map((item, idx) => (_jsxs("tr", { className: idx % 2 === 0 ? "bg-white" : "bg-gray-50", children: [_jsx("td", { className: "text-center py-1 px-2", children: idx + 1 }), _jsx("td", { className: "py-1 px-2", children: _jsx("img", { src: getItemImage(item), onError: (e) => {
                                                    const img = e.currentTarget;
                                                    img.src = "/no-image.png";
                                                }, alt: item.ten_mon_an || item.ten_mon || item.name || "Hình", className: "h-10 w-10 object-cover rounded" }) }), _jsx("td", { className: "py-1 px-2", children: item.ten_mon_an || item.ten_mon || item.name }), _jsx("td", { className: "text-center py-1 px-2", children: item.so_luong || item.qty }), _jsx("td", { className: "text-right py-1 px-2", children: formatCurrency(item.gia || item.price) }), _jsx("td", { className: "text-right py-1 px-2", children: formatCurrency((item.gia || item.price) * (item.so_luong || item.qty)) })] }, idx))) })] }) }), _jsxs("div", { className: "text-sm space-y-1 mb-4", children: [_jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "T\u1EA1m t\u00EDnh:" }), _jsx("b", { children: formatCurrency(tamTinh) })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "Ph\u00ED ph\u1EE5c v\u1EE5 (5%):" }), _jsx("b", { children: formatCurrency(service) })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "Ph\u00ED VAT(10%):" }), _jsx("b", { children: formatCurrency(vat) })] }), _jsxs("div", { className: "flex justify-between border-t pt-2 font-bold text-base", children: [_jsx("span", { children: "T\u1ED5ng thanh to\u00E1n:" }), _jsx("span", { children: formatCurrency(tongCong) })] })] }), _jsx("div", { className: "mt-6 flex justify-end", children: _jsx("button", { onClick: onClose, className: "px-5 py-2 bg-[#DE6604] hover:bg-[#c45500] text-white rounded font-semibold shadow", children: "\u0110\u00F3ng" }) })] }) }));
};
export default ChiTietHopThoai;
