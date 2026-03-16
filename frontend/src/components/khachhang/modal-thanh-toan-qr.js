import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import qrCodeApi from "../../api/ma-qr-api";
import { axiosInstance } from "../../api/axios-instance";
const ModalThanhToanQR = ({ onClose, orderId, amount, orderInfo, }) => {
    const [qrCodeData, setQrCodeData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [selectedBank, setSelectedBank] = useState("VCB");
    const [supportedBanks, setSupportedBanks] = useState([]);
    const [qrExpiryInfo, setQrExpiryInfo] = useState(null);
    const [qrExpired, setQrExpired] = useState(false);
    // Tạo QR code thanh toán
    const taoQRThanhToan = async () => {
        setLoading(true);
        try {
            const response = await qrCodeApi.taoQRThanhToan({
                amount: amount,
                order_id: orderId,
                bank_id: selectedBank,
            });
            if (response.data.status === "success") {
                setQrCodeData(response.data.data);
                toast.success("Đã tạo QR code thanh toán");
            }
        }
        catch (error) {
            console.error("Lỗi tạo QR code:", error);
            toast.error("Không thể tạo QR code thanh toán");
        }
        finally {
            setLoading(false);
        }
    };
    // Kiểm tra hết hạn QR code (12 giờ)
    const checkQrExpiry = async () => {
        try {
            const response = await axiosInstance.get(`/get-check-qr-expiry/${orderId}`);
            if (response.data.status === "success") {
                const expiryData = response.data.data;
                setQrExpiryInfo(expiryData);
                setQrExpired(expiryData.is_qr_expired);
                if (expiryData.is_qr_expired) {
                    toast.warning("⚠️ QR code đã hết hạn, vui lòng tạo lại đơn hàng!");
                }
            }
        }
        catch (error) {
            console.error("Lỗi kiểm tra QR expiry:", error);
        }
    };
    // Lấy danh sách ngân hàng hỗ trợ
    const loadSupportedBanks = async () => {
        try {
            const response = await qrCodeApi.layDanhSachNganHang();
            if (response.data.status === "success") {
                setSupportedBanks(response.data.data);
            }
        }
        catch (error) {
            console.error("Lỗi lấy danh sách ngân hàng:", error);
        }
    };
    // Copy thông tin
    const copyToClipboard = (text, label) => {
        if (navigator?.clipboard?.writeText) {
            navigator.clipboard
                .writeText(text)
                .then(() => toast.success(`Đã sao chép ${label}`))
                .catch(() => toast.error("Không thể sao chép"));
        }
    };
    useEffect(() => {
        loadSupportedBanks();
        taoQRThanhToan();
        checkQrExpiry(); // Check QR expiry status when modal opens
    }, []);
    useEffect(() => {
        if (selectedBank) {
            taoQRThanhToan();
        }
    }, [selectedBank]);
    return (_jsx(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, className: "fixed inset-0 bg-black/50 flex items-center justify-center z-50", children: _jsxs(motion.div, { onClick: (e) => e.stopPropagation(), initial: { scale: 0.95 }, animate: { scale: 1 }, exit: { scale: 0.95 }, className: "bg-white rounded-xl shadow-2xl w-[500px] max-w-full border border-gray-200 overflow-hidden", children: [_jsx("div", { className: "px-6 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h2", { className: "text-xl font-bold", children: "Thanh to\u00E1n b\u1EB1ng QR Code" }), _jsx("p", { className: "text-blue-100 text-sm", children: "Qu\u00E9t m\u00E3 QR \u0111\u1EC3 thanh to\u00E1n nhanh ch\u00F3ng" })] }), _jsx("button", { onClick: onClose, className: "text-white/80 hover:text-white text-2xl", children: "\u00D7" })] }) }), _jsxs("div", { className: "p-6", children: [_jsxs("div", { className: "mb-6 p-4 bg-gray-50 rounded-lg", children: [_jsx("h3", { className: "font-semibold text-gray-800 mb-2", children: "Th\u00F4ng tin \u0111\u01A1n h\u00E0ng" }), _jsxs("div", { className: "space-y-1 text-sm", children: [_jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "M\u00E3 \u0111\u01A1n h\u00E0ng:" }), _jsxs("span", { className: "font-medium", children: ["#", orderId] })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "T\u1ED5ng ti\u1EC1n:" }), _jsxs("span", { className: "font-bold text-lg text-blue-600", children: [amount.toLocaleString("vi-VN"), "\u20AB"] })] })] })] }), qrExpiryInfo && (_jsxs("div", { className: `mb-6 p-4 rounded-lg ${qrExpired
                                ? "bg-red-50 border border-red-200"
                                : "bg-green-50 border border-green-200"}`, children: [_jsx("h3", { className: `font-semibold mb-2 ${qrExpired ? "text-red-800" : "text-green-800"}`, children: qrExpired ? "⚠️ QR Code hết hạn" : "✓ QR Code còn hiệu lực" }), _jsxs("div", { className: "space-y-1 text-sm", children: [!qrExpired && (_jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: qrExpired ? "text-red-700" : "text-green-700", children: "C\u00F2n l\u1EA1i:" }), _jsxs("span", { className: "font-bold text-lg", children: [qrExpiryInfo.hours_remaining, " gi\u1EDD"] })] })), _jsxs("div", { className: "flex justify-between text-xs", children: [_jsx("span", { className: qrExpired ? "text-red-600" : "text-green-600", children: "\u0110\u01B0\u1EE3c t\u1EA1o l\u00FAc:" }), _jsx("span", { children: qrExpiryInfo.qr_created_at
                                                        ? new Date(qrExpiryInfo.qr_created_at).toLocaleString("vi-VN")
                                                        : "N/A" })] }), qrExpired && (_jsx("div", { className: "text-red-700 font-semibold mt-2", children: "Vui l\u00F2ng t\u1EA1o l\u1EA1i \u0111\u01A1n h\u00E0ng \u0111\u1EC3 ti\u1EBFp t\u1EE5c thanh to\u00E1n" }))] })] })), _jsxs("div", { className: "mb-4", children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Ch\u1ECDn ng\u00E2n h\u00E0ng \u0111\u1EC3 thanh to\u00E1n:" }), _jsx("select", { value: selectedBank, onChange: (e) => setSelectedBank(e.target.value), className: "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500", disabled: loading, children: supportedBanks.map((bank) => (_jsx("option", { value: bank.id, children: bank.name }, bank.id))) })] }), _jsx("div", { className: "mb-6", children: _jsx("div", { className: "flex items-center justify-center", children: loading ? (_jsx("div", { className: "h-64 w-64 flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg bg-gray-50", children: _jsxs("div", { className: "text-center", children: [_jsx("div", { className: "animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-3" }), _jsx("p", { className: "text-gray-600", children: "\u0110ang t\u1EA1o QR code..." })] }) })) : (_jsxs("div", { className: "text-center", children: [_jsx("div", { className: "border-2 border-gray-200 rounded-lg p-4 inline-block", children: _jsx("img", { src: qrCodeData?.qr_url || "", alt: "QR Code Thanh to\u00E1n", className: "h-56 w-56 object-contain" }) }), _jsx("p", { className: "text-sm text-gray-600 mt-3", children: "Qu\u00E9t m\u00E3 QR b\u1EB1ng \u1EE9ng d\u1EE5ng ng\u00E2n h\u00E0ng" })] })) }) }), qrCodeData && (_jsxs("div", { className: "mb-6 p-4 bg-blue-50 rounded-lg", children: [_jsx("h3", { className: "font-semibold text-blue-800 mb-3", children: "Th\u00F4ng tin chuy\u1EC3n kho\u1EA3n" }), _jsxs("div", { className: "space-y-2 text-sm", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { className: "text-gray-600", children: "Ng\u00E2n h\u00E0ng:" }), _jsx("span", { className: "font-medium", children: qrCodeData.bank_info.bank_id })] }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { className: "text-gray-600", children: "Ch\u1EE7 t\u00E0i kho\u1EA3n:" }), _jsx("span", { className: "font-medium", children: qrCodeData.bank_info.account_name })] }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { className: "text-gray-600", children: "S\u1ED1 t\u00E0i kho\u1EA3n:" }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "font-medium", children: qrCodeData.bank_info.account_no }), _jsx("button", { onClick: () => copyToClipboard(qrCodeData.bank_info.account_no, "số tài khoản"), className: "px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700", children: "Copy" })] })] }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { className: "text-gray-600", children: "N\u1ED9i dung:" }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "font-medium", children: qrCodeData.payment_info.transfer_info }), _jsx("button", { onClick: () => copyToClipboard(qrCodeData.payment_info.transfer_info, "nội dung"), className: "px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700", children: "Copy" })] })] })] })] })), _jsxs("div", { className: "mb-6 p-4 bg-green-50 rounded-lg", children: [_jsx("h3", { className: "font-semibold text-green-800 mb-2", children: "H\u01B0\u1EDBng d\u1EABn thanh to\u00E1n" }), _jsxs("ol", { className: "text-sm text-green-700 space-y-1", children: [_jsx("li", { children: "1. M\u1EDF \u1EE9ng d\u1EE5ng ng\u00E2n h\u00E0ng tr\u00EAn \u0111i\u1EC7n tho\u1EA1i" }), _jsx("li", { children: "2. Ch\u1ECDn t\u00EDnh n\u0103ng \"Qu\u00E9t m\u00E3 QR\" ho\u1EB7c \"Thanh to\u00E1n QR\"" }), _jsx("li", { children: "3. Qu\u00E9t m\u00E3 QR b\u00EAn tr\u00EAn" }), _jsx("li", { children: "4. Ki\u1EC3m tra th\u00F4ng tin v\u00E0 x\u00E1c nh\u1EADn thanh to\u00E1n" }), _jsxs("li", { children: ["5. S\u1ED1 ti\u1EC1n s\u1EBD \u0111\u01B0\u1EE3c t\u1EF1 \u0111\u1ED9ng \u0111i\u1EC1n:", " ", _jsxs("strong", { children: [amount.toLocaleString("vi-VN"), "\u20AB"] })] })] })] }), _jsxs("div", { className: "flex justify-end gap-3", children: [_jsx("button", { onClick: onClose, className: "px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700", children: "\u0110\u00F3ng" }), _jsx("button", { onClick: taoQRThanhToan, disabled: loading, className: "px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50", children: loading ? "Đang tạo..." : "Tạo lại QR" })] })] })] }) }));
};
export default ModalThanhToanQR;
