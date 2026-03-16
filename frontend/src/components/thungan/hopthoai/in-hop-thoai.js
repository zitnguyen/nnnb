import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { motion } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import { useAuth } from "../../../contexts/AuthProvider";
const InHopThoai = ({ onClose, tableName, orderDetail, }) => {
    const invoiceRef = useRef(null);
    const { user } = useAuth();
    const cashierName = user?.ho_ten || user?.ten || user?.name || "-";
    const orderStaffName = orderDetail?.nhan_vien?.ho_ten ||
        orderDetail?.nhan_vien ||
        orderDetail?.nguoi_tao ||
        orderDetail?.created_by_name ||
        orderDetail?.ten_nhan_vien ||
        null;
    // Thêm tính năng: Đóng modal khi bấm phím ESC
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape")
                onClose(); // Nếu bấm ESC thì đóng modal
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [onClose]);
    // Kiểm tra nếu không có dữ liệu đơn hàng thì hiển thị thông báo
    if (!orderDetail) {
        return (_jsx(motion.div, { className: "fixed inset-0 bg-black/50 flex items-center justify-center z-50", children: _jsxs(motion.div, { className: "bg-white p-8 rounded-xl shadow-2xl w-[500px] max-w-full border border-gray-200", children: [_jsx("div", { className: "text-center text-gray-500", children: "Kh\u00F4ng c\u00F3 d\u1EEF li\u1EC7u \u0111\u01A1n h\u00E0ng." }), _jsx("div", { className: "mt-6 flex justify-end", children: _jsx("button", { onClick: onClose, className: "px-5 py-2 bg-[#DE6604] hover:bg-[#c45500] text-white rounded font-semibold shadow", children: "\u0110\u00F3ng" }) })] }) }));
    }
    // Lấy danh sách món ăn từ orderDetail
    const items = orderDetail.chi_tiet_don_hang ||
        orderDetail.chi_tiet_mons ||
        orderDetail.items ||
        [];
    // Tính toán tạm tính, phí phục vụ, VAT, tổng cộng
    const tamTinh = items.reduce((sum, item) => sum + parseFloat(item.gia) * item.so_luong, 0);
    const service = Math.round(tamTinh * 0.05);
    const vat = Math.round(tamTinh * 0.1);
    const tongCong = tamTinh + service + vat;
    // State để lưu thời gian thực
    const [currentTime, setCurrentTime] = useState(new Date());
    // Cập nhật thời gian thực mỗi giây
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);
        return () => clearInterval(timer);
    }, []);
    const displayTime = currentTime.toLocaleString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
        day: "2-digit",
        month: "2-digit",
        year: "2-digit",
    });
    // Hàm định dạng tiền tệ
    const formatCurrency = (val) => val.toLocaleString("vi-VN") + " ₫";
    // Hàm xử lý in hóa đơn
    const handlePrint = () => {
        if (!invoiceRef.current)
            return;
        const printContents = invoiceRef.current.innerHTML;
        const printWindow = window.open("", "", "width=600,height=800");
        if (printWindow) {
            printWindow.document.write(`
        <html>
          <head>
            <title>Hóa đơn thanh toán</title>
            <style>
              body {
                font-family: 'Segoe UI', 'Roboto', 'Arial', sans-serif;
                padding: 0;
                margin: 0;
                font-size: 14px;
                color: #222;
                background: #f7f7f7;
              }
              .receipt-container {
                width: 360px;
                margin: 32px auto;
                background: #fff;
                border: 1.5px solid #DE6604;
                padding: 28px 24px 32px 24px;
                box-shadow: 0 4px 24px rgba(0,0,0,0.10);
                border-radius: 14px;
              }
              .logo-img {
                height: 44px;
                width: 44px;
                object-fit: cover;
                border-radius: 10px;
                border: 2px solid #DE6604;
                margin-right: 12px;
                display: inline-block;
                vertical-align: middle;
                background: #fff;
              }
              .header-title {
                text-align: center;
                font-size: 18px;
                font-weight: bold;
                letter-spacing: 1.5px;
                margin-bottom: 6px;
                text-transform: uppercase;
                color: #DE6604;
              }
              .receipt-divider {
                border-top: 1.5px dashed #DE6604;
                margin: 14px 0 14px 0;
              }
              .info {
                font-size: 13px;
                margin-bottom: 12px;
                line-height: 1.6;
                color: #444;
              }
              .info div {
                margin-bottom: 2px;
              }
              table {
                width: 100%;
                border-collapse: collapse;
                margin-top: 10px;
                margin-bottom: 14px;
                background: #faf9f7;
                border-radius: 6px;
                overflow: hidden;
              }
              th, td {
                border-bottom: 1px solid #ececec;
                padding: 7px 4px;
                font-size: 13px;
              }
              th {
                background: #fff7f0;
                text-align: center;
                font-weight: 600;
                border-bottom: 2px solid #DE6604;
                font-size: 13px;
                padding-top: 7px;
                padding-bottom: 7px;
                color: #DE6604;
              }
              td {
                vertical-align: middle;
                text-align: center;
                color: #222;
              }
              td.text-left {
                text-align: left;
              }
              td.text-right {
                text-align: right;
              }
              .totals {
                margin-top: 10px;
                font-size: 13px;
              }
              .totals-row {
                display: flex;
                justify-content: space-between;
                margin: 2px 0;
                padding: 0 2px;
              }
              .totals-row.total {
                font-weight: bold;
                font-size: 15px;
                border-top: 2px solid #DE6604;
                padding-top: 6px;
                margin-top: 8px;
                color: #DE6604;
              }
              .footer {
                text-align: center;
                margin-top: 24px;
                font-style: italic;
                font-size: 12px;
                color: #888;
                letter-spacing: 0.5px;
              }
              @media print {
                body {
                  background: #fff !important;
                }
                .receipt-container {
                  box-shadow: none !important;
                  border-radius: 0 !important;
                  margin: 0 !important;
                  width: 100% !important;
                  padding: 0 0 0 0 !important;
                  border: none !important;
                }
              }
            </style>
          </head>
          <body>
            ${printContents}
          </body>
        </html>
      `);
            printWindow.document.close();
            printWindow.print();
            // Tự động đóng cửa sổ in sau khi in xong
            printWindow.onafterprint = () => printWindow.close();
        }
    };
    return (_jsx(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, className: "fixed inset-0 bg-black/50 flex items-center justify-center z-50", children: _jsxs(motion.div, { onClick: (e) => e.stopPropagation(), initial: { scale: 0.95 }, animate: { scale: 1 }, exit: { scale: 0.95 }, className: "bg-white rounded-xl shadow-2xl p-8 w-[700px] max-w-full border border-gray-200", children: [_jsxs("div", { ref: invoiceRef, className: "text-sm bg-gradient-to-br from-white via-gray-50 to-gray-100 rounded-lg shadow-inner px-8 py-6", children: [_jsxs("div", { className: "flex items-center justify-between mb-4", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("img", { src: "/logo.jpg", alt: "logo", className: "logo-img h-10 w-10 rounded-full border border-orange-400 shadow" }), _jsxs("div", { children: [_jsx("span", { className: "font-extrabold text-xl text-[#DE6604] tracking-wide drop-shadow-sm", children: "Restaurant Luxury" }), _jsx("div", { className: "text-xs text-gray-500 italic", children: "Fine Dining & Experience" })] })] }), _jsxs("div", { className: "text-xs text-right text-gray-500", children: [_jsxs("div", { children: [_jsx("span", { className: "font-semibold text-gray-700", children: "S\u1ED1 b\u00E0n:" }), " ", _jsx("span", { className: "text-[#DE6604] font-bold", children: tableName })] }), orderStaffName && (_jsxs("div", { children: [_jsx("span", { className: "font-semibold text-gray-700", children: "NV order:" }), " ", _jsx("span", { className: "font-medium", children: orderStaffName })] })), _jsxs("div", { children: [_jsx("span", { className: "font-semibold text-gray-700", children: "Thu ng\u00E2n:" }), " ", _jsx("span", { className: "font-medium", children: cashierName })] }), _jsxs("div", { children: [_jsx("span", { className: "font-semibold text-gray-700", children: "Th\u1EDDi gian:" }), " ", _jsx("span", { children: displayTime })] })] })] }), _jsx("h2", { className: "text-center text-xl font-extrabold text-[#DE6604] mb-2 tracking-wider drop-shadow", children: "H\u00D3A \u0110\u01A0N THANH TO\u00C1N" }), _jsxs("table", { className: "w-full border border-gray-200 rounded-lg overflow-hidden shadow-sm mb-4", children: [_jsx("thead", { children: _jsxs("tr", { className: "bg-[#DE6604]/90 text-white", children: [_jsx("th", { className: "py-2 px-2 text-center font-semibold", children: "#" }), _jsx("th", { className: "py-2 px-2 text-left font-semibold", children: "T\u00EAn m\u00F3n" }), _jsx("th", { className: "py-2 px-2 text-center font-semibold", children: "SL" }), _jsx("th", { className: "py-2 px-2 text-right font-semibold", children: "\u0110\u01A1n gi\u00E1" }), _jsx("th", { className: "py-2 px-2 text-right font-semibold", children: "Th\u00E0nh ti\u1EC1n" })] }) }), _jsx("tbody", { children: items.map((item, idx) => (_jsxs("tr", { className: idx % 2 === 0 ? "bg-white" : "bg-gray-50", children: [_jsx("td", { className: "text-center py-1 px-2", children: idx + 1 }), _jsx("td", { className: "py-1 px-2", children: item.ten_mon_an || item.ten_mon || item.name }), _jsx("td", { className: "text-center py-1 px-2", children: item.so_luong || item.qty }), _jsx("td", { className: "text-right py-1 px-2", children: formatCurrency(item.gia || item.price) }), _jsx("td", { className: "text-right py-1 px-2", children: formatCurrency((item.gia || item.price) * (item.so_luong || item.qty)) })] }, idx))) })] }), _jsxs("div", { className: "totals mt-4 space-y-1", children: [_jsxs("div", { className: "flex justify-between text-gray-700", children: [_jsx("span", { children: "T\u1EA1m t\u00EDnh:" }), _jsx("span", { className: "font-semibold", children: formatCurrency(tamTinh) })] }), _jsxs("div", { className: "flex justify-between text-gray-700", children: [_jsx("span", { children: "Ph\u00ED ph\u1EE5c v\u1EE5 (5%):" }), _jsx("span", { className: "font-semibold", children: formatCurrency(service) })] }), _jsxs("div", { className: "flex justify-between text-gray-700", children: [_jsx("span", { children: "VAT (10%):" }), _jsx("span", { className: "font-semibold", children: formatCurrency(vat) })] }), _jsxs("div", { className: "flex justify-between border-t pt-2 mt-2 text-base font-bold text-[#DE6604]", children: [_jsx("span", { children: "T\u1ED5ng c\u1ED9ng:" }), _jsx("span", { children: formatCurrency(tongCong) })] })] }), _jsxs("div", { className: "footer text-center mt-8 text-gray-500 italic text-sm tracking-wide", children: [_jsx("span", { className: "block mb-1", children: "C\u1EA3m \u01A1n qu\u00FD kh\u00E1ch! H\u1EB9n g\u1EB7p l\u1EA1i!" }), _jsx("span", { className: "text-xs text-gray-400", children: "Hotline: 0123 456 789 \u00A0|\u00A0 \u0110\u1ECBa ch\u1EC9: 123 \u0110\u01B0\u1EDDng ABC, Qu\u1EADn 1, TP.HCM" })] })] }), _jsxs("div", { className: "flex justify-end mt-6 gap-3", children: [_jsx("button", { onClick: onClose, className: "px-5 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 font-medium shadow hover:bg-gray-100 transition", children: "Quay l\u1EA1i" }), _jsx("button", { onClick: handlePrint, className: "px-5 py-2 rounded-lg bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold shadow transition", children: "In h\u00F3a \u0111\u01A1n" })] })] }) }));
};
export default InHopThoai;
