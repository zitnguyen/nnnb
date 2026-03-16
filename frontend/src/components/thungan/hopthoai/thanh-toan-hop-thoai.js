import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import orderApi from "../../../api/don-hang-api";
import maQrApi from "../../../api/ma-qr-api";
import { useAuth } from "../../../contexts/AuthProvider";
const ThanhToanHopThoai = ({ onClose, tableName, orderDetail, onPaySuccess, onRefresh, }) => {
    const [loading, setLoading] = useState(false);
    // Lấy danh sách món ăn từ orderDetail
    const items = orderDetail?.chi_tiet_don_hangs ||
        orderDetail?.chi_tiet_don_hang ||
        orderDetail?.chiTietDonHangs ||
        orderDetail?.chi_tiet_mons ||
        orderDetail?.items ||
        [];
    // Tính toán tạm tính, phí phục vụ, VAT, tổng cộng
    const tamTinh = items.reduce((sum, item) => sum + parseFloat(item.gia) * item.so_luong, 0);
    const service = Math.round(tamTinh * 0.05);
    const vat = Math.round(tamTinh * 0.1);
    const tongCong = tamTinh + service + vat; // Tổng tiền cần thanh toán
    // State số tiền khách đưa
    const [khachDua, setKhachDua] = useState("");
    const khachDuaNumber = Number(khachDua) || 0; // Chuyển đổi số tiền khách đưa sang số
    // Tiền thối hiển thị cho khách: làm tròn xuống 1000
    const tienThoiHienThi = Math.floor((khachDuaNumber - tongCong) / 1000) * 1000;
    // State phương thức thanh toán
    const [paymentMethod, setPaymentMethod] = useState("Tiền mặt"); // Mặc định là Tiền mặt
    const [confirmedReceived, setConfirmedReceived] = useState(false);
    const [openChuyenBanHopThoai, setOpenChuyenBanHopThoai] = useState(false);
    const [openCardModal, setOpenCardModal] = useState(false);
    const [confirmedCard, setConfirmedCard] = useState(false);
    const [cardRef, setCardRef] = useState("");
    const [cardLast4, setCardLast4] = useState("");
    const [cardScheme, setCardScheme] = useState("");
    const [posProcessing, setPosProcessing] = useState(false);
    const [posStatus, setPosStatus] = useState("");
    const [manualCardEntry, setManualCardEntry] = useState(false);
    // State để lưu thời gian thực
    const [currentTime, setCurrentTime] = useState(new Date());
    // Cập nhật thời gian thực mỗi giây
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);
        return () => clearInterval(timer);
    }, []);
    const dateStr = currentTime.toLocaleString("vi-VN", {
        dateStyle: "short",
        timeStyle: "short",
    });
    // State cho QR code thanh toán
    const [qrCodeData, setQrCodeData] = useState(null);
    const [loadingQR, setLoadingQR] = useState(false);
    const [selectedBank, setSelectedBank] = useState("VCB");
    const [supportedBanks, setSupportedBanks] = useState([]);
    // Cấu hình ngân hàng mặc định
    const bankId = selectedBank;
    const accountNo = "0123456789"; // Thay đổi thành số tài khoản thực của bạn
    const accountName = "CONG TY ABC"; // Thay đổi thành tên chủ tài khoản thực
    const transferInfo = `DH${orderDetail?.id_don_hang || ""}`; // nội dung CK
    const amountToPay = Math.max(0, Math.round(tongCong));
    // Tạo QR code thanh toán động
    const taoQRThanhToan = async () => {
        if (!orderDetail?.id_don_hang)
            return;
        setLoadingQR(true);
        try {
            const response = await maQrApi.taoQRThanhToan({
                amount: amountToPay,
                order_id: orderDetail.id_don_hang.toString(),
                bank_id: selectedBank,
                account_no: accountNo,
                account_name: accountName,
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
            setLoadingQR(false);
        }
    };
    // Lấy danh sách ngân hàng hỗ trợ
    const loadSupportedBanks = async () => {
        try {
            const response = await maQrApi.layDanhSachNganHang();
            if (response.data.status === "success") {
                setSupportedBanks(response.data.data);
            }
        }
        catch (error) {
            console.error("Lỗi lấy danh sách ngân hàng:", error);
        }
    };
    // Tạo QR URL với thông tin đầy đủ cho VietQR
    const generateVietQRUrl = () => {
        if (qrCodeData) {
            return qrCodeData.qr_url;
        }
        const baseUrl = `https://img.vietqr.io/image/${bankId}-${accountNo}-compact2.png`;
        const params = new URLSearchParams({
            amount: amountToPay.toString(),
            addInfo: transferInfo,
            acqId: bankId,
            accountNo: accountNo,
            accountName: accountName,
            format: "compact2",
            template: "compact2",
        });
        return `${baseUrl}?${params.toString()}`;
    };
    const qrUrl = generateVietQRUrl();
    // Load danh sách ngân hàng khi component mount
    useEffect(() => {
        loadSupportedBanks();
    }, []);
    // Tạo QR code khi chọn phương thức chuyển khoản
    useEffect(() => {
        if (paymentMethod === "Chuyển khoản" && orderDetail?.id_don_hang) {
            taoQRThanhToan();
        }
    }, [paymentMethod, selectedBank, amountToPay]);
    const paidStatuses = [
        "Đã thanh toán",
        "paid",
        "Da thanh toan",
    ];
    const isAlreadyPaid = Boolean(orderDetail?.trang_thai_thanh_toan &&
        paidStatuses.includes(String(orderDetail.trang_thai_thanh_toan)));
    const copy = (text) => {
        if (navigator?.clipboard?.writeText) {
            navigator.clipboard
                .writeText(text)
                .then(() => toast.success("Đã sao chép"))
                .catch(() => toast.error("Không thể sao chép"));
        }
    };
    // ECR Local API integration for card-present (POS)
    const posSale = async () => {
        try {
            setPosProcessing(true);
            setPosStatus("Đang yêu cầu POS xử lý...");
            const res = await fetch("http://127.0.0.1:9515/pos/sale", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    amount: amountToPay,
                    currency: "VND",
                    orderId: orderDetail?.id_don_hang,
                    invoiceNo: `DH${orderDetail?.id_don_hang || ""}`,
                    timeout: 120,
                }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                setPosStatus(data?.message || "Lỗi gọi POS");
                setPosProcessing(false);
                return;
            }
            if (data.status === "approved") {
                setCardRef(data.rrn || data.authCode || "");
                setCardLast4(data.last4 || "");
                setCardScheme(data.scheme || "");
                setConfirmedCard(true);
                setOpenCardModal(false);
                toast.success("POS: Giao dịch thẻ thành công");
            }
            else if (data.status === "declined") {
                setPosStatus(data.message || "Giao dịch bị từ chối");
            }
            else {
                setPosStatus(data.message || "Không xác định");
            }
        }
        catch (e) {
            setPosStatus("Không thể kết nối POS (Local API)");
        }
        finally {
            setPosProcessing(false);
        }
    };
    const posCancel = async () => {
        try {
            await fetch("http://127.0.0.1:9515/pos/cancel", { method: "POST" });
            setPosStatus("Đã gửi yêu cầu hủy giao dịch");
        }
        catch (e) {
            setPosStatus("Không thể hủy giao dịch");
        }
        finally {
            setPosProcessing(false);
        }
    };
    // Lấy thông tin người dùng (thu ngân) và nhân viên tạo order (nếu có)
    const { user } = useAuth();
    const cashierName = user?.ho_ten || user?.ten || user?.name || "-";
    const orderStaffName = orderDetail?.nhan_vien?.ho_ten ||
        orderDetail?.nhan_vien ||
        orderDetail?.nguoi_tao ||
        orderDetail?.created_by_name ||
        orderDetail?.ten_nhan_vien ||
        null;
    // Hàm định dạng tiền tệ
    const formatCurrency = (val) => val.toLocaleString("vi-VN") + "₫";
    // Thêm tính năng: Đóng modal khi bấm phím ESC
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape")
                onClose(); // Nếu bấm ESC thì đóng modal
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [onClose]);
    // Hàm xử lý thanh toán
    const handlePayment = async () => {
        // Kiểm tra có đơn hàng không
        if (!orderDetail?.id_don_hang) {
            toast.error("Không tìm thấy đơn hàng để thanh toán!");
            return;
        }
        if (isAlreadyPaid) {
            toast.error("Đơn hàng đã được thanh toán. Không thể thanh toán lại.");
            return;
        }
        // Kiểm tra khách đưa đủ tiền chưa
        if (paymentMethod === "Tiền mặt" && khachDuaNumber < tongCong) {
            toast.error("Khách đưa chưa đủ tiền!");
            return;
        }
        if (paymentMethod === "Chuyển khoản" && !confirmedReceived) {
            toast.error("Vui lòng xác nhận đã nhận tiền chuyển khoản!");
            return;
        }
        if (paymentMethod === "Thẻ" && !confirmedCard) {
            toast.error("Vui lòng xác nhận đã quẹt thẻ thành công!");
            return;
        }
        setLoading(true);
        try {
            await orderApi.capNhatTrangThaiThanhToan(orderDetail.id_don_hang, "paid", {
                payment_method: paymentMethod,
                amount_received: khachDuaNumber,
                change_amount: tienThoiHienThi > 0 ? tienThoiHienThi : 0,
            });
            toast.success("Thanh toán thành công!");
            // Gọi refresh sơ đồ bàn nếu có, sau đó mở modal in
            if (onPaySuccess)
                onPaySuccess();
            if (onRefresh)
                onRefresh();
            onClose();
        }
        catch (error) {
            toast.error(error?.response?.data?.message || "Thanh toán thất bại!");
        }
        finally {
            setLoading(false);
        }
    };
    return (_jsx(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, className: "fixed inset-0 bg-black/50 flex items-center justify-center z-50", children: _jsxs(motion.div, { onClick: (e) => e.stopPropagation(), initial: { scale: 0.95 }, animate: { scale: 1 }, exit: { scale: 0.95 }, className: "bg-white rounded shadow-lg p-6 w-[1100px] max-w-full", children: [isAlreadyPaid && (_jsx("div", { className: "mb-4 p-3 bg-amber-100 border border-amber-400 text-amber-800 rounded font-medium text-center", children: "\u26A0\uFE0F \u0110\u01A1n h\u00E0ng \u0111\u00E3 \u0111\u01B0\u1EE3c thanh to\u00E1n. Ch\u1EC9 xem th\u00F4ng tin, kh\u00F4ng th\u1EC3 thanh to\u00E1n l\u1EA1i." })), _jsxs("div", { className: "flex justify-between bg-[#DE6604] text-white px-4 py-2 rounded", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "h-10 w-10 rounded-full border border-orange-400 shadow", children: _jsx("img", { src: "/logo.jpg", alt: "logo", className: "h-10 w-10 rounded-full object-cover" }) }), _jsxs("div", { className: "flex flex-col", children: [_jsx("span", { className: "font-extrabold text-xl tracking-wide drop-shadow-sm", children: "Restaurant Luxury" }), _jsx("span", { className: "text-xs text-white/80 italic", children: "Fine Dining & Experience" })] })] }), _jsxs("div", { className: "text-sm text-right space-y-0.5", children: [_jsxs("div", { children: ["S\u1ED1 b\u00E0n: ", _jsx("b", { children: tableName })] }), orderStaffName && (_jsxs("div", { children: ["NV order: ", _jsx("b", { children: orderStaffName })] })), _jsxs("div", { children: ["Thu ng\u00E2n: ", _jsx("b", { children: cashierName })] }), _jsxs("div", { children: ["Th\u1EDDi gian: ", _jsx("b", { children: dateStr })] })] })] }), _jsxs("div", { className: "flex gap-6 mt-4", children: [_jsx("div", { className: "flex-1 border rounded p-3 overflow-y-auto max-h-[400px]", children: _jsxs("table", { className: "w-full text-sm border-collapse", children: [_jsx("thead", { className: "bg-gray-100 sticky top-0", children: _jsxs("tr", { children: [_jsx("th", { className: "text-left p-1", children: "#" }), _jsx("th", { className: "text-left p-1", children: "T\u00EAn m\u00F3n" }), _jsx("th", { className: "text-center p-1", children: "SL" }), _jsx("th", { className: "text-right p-1", children: "\u0110\u01A1n gi\u00E1" }), _jsx("th", { className: "text-right p-1", children: "Th\u00E0nh ti\u1EC1n" })] }) }), _jsx("tbody", { children: items.map((item, idx) => (_jsxs("tr", { className: "border-t", children: [_jsx("td", { className: "p-1", children: idx + 1 }), _jsx("td", { className: "p-1", children: item.ten_mon_an || item.ten_mon || item.name }), _jsx("td", { className: "p-1 text-center", children: item.so_luong || item.qty }), _jsx("td", { className: "p-1 text-right", children: formatCurrency(item.gia || item.price) }), _jsx("td", { className: "p-1 text-right", children: formatCurrency((item.gia || item.price) * (item.so_luong || item.qty)) })] }, idx))) })] }) }), _jsxs("div", { className: "w-80 text-sm space-y-2 rounded p-3 bg-gray-50", children: [_jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "T\u1EA1m t\u00EDnh:" }), _jsx("b", { children: formatCurrency(tamTinh) })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "Ph\u00ED ph\u1EE5c v\u1EE5 (5%):" }), _jsx("b", { children: formatCurrency(service) })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "VAT (10%):" }), _jsx("b", { children: formatCurrency(vat) })] }), _jsxs("div", { className: "flex justify-between border-t pt-2 font-bold text-base", children: [_jsx("span", { children: "T\u1ED5ng c\u1ED9ng:" }), _jsx("span", { children: formatCurrency(tongCong) })] }), paymentMethod === "Tiền mặt" && (_jsxs(_Fragment, { children: [_jsxs("div", { children: [_jsx("label", { className: "block mt-2", children: "Kh\u00E1ch \u0111\u01B0a:" }), _jsx("input", { type: "number", value: khachDua, onChange: (e) => setKhachDua(e.target.value), className: "border rounded w-full px-2 py-1" })] }), _jsxs("div", { className: "flex justify-between mt-1", children: [_jsx("span", { children: "Ti\u1EC1n th\u1EEBa:" }), _jsxs("b", { children: [tienThoiHienThi > 0 ? tienThoiHienThi.toLocaleString() : 0, " ", "\u0111"] })] })] })), _jsxs("div", { className: "mt-3", children: [_jsx("div", { className: "font-medium", children: "Ph\u01B0\u01A1ng th\u1EE9c thanh to\u00E1n:" }), _jsxs("div", { className: "space-y-1 mt-1", children: [_jsxs("label", { children: [_jsx("input", { type: "radio", name: "method", value: "Ti\u1EC1n m\u1EB7t", checked: paymentMethod === "Tiền mặt", onChange: () => {
                                                                setPaymentMethod("Tiền mặt");
                                                                setConfirmedReceived(false);
                                                                setOpenChuyenBanHopThoai(false);
                                                                setOpenCardModal(false);
                                                                setConfirmedCard(false);
                                                            } }), " ", "Ti\u1EC1n m\u1EB7t"] }), _jsx("br", {}), _jsxs("label", { children: [_jsx("input", { type: "radio", name: "method", value: "Th\u1EBB", checked: paymentMethod === "Thẻ", onChange: () => {
                                                                setPaymentMethod("Thẻ");
                                                                setConfirmedReceived(false);
                                                                setOpenChuyenBanHopThoai(false);
                                                                setOpenCardModal(true);
                                                                setConfirmedCard(false);
                                                            } }), " ", "Th\u1EBB"] }), _jsx("br", {}), _jsxs("label", { children: [_jsx("input", { type: "radio", name: "method", value: "Chuy\u1EC3n kho\u1EA3n", checked: paymentMethod === "Chuyển khoản", onChange: () => {
                                                                setPaymentMethod("Chuyển khoản");
                                                                setConfirmedReceived(false);
                                                                setOpenChuyenBanHopThoai(true);
                                                                setOpenCardModal(false);
                                                                setConfirmedCard(false);
                                                            } }), " ", "Chuy\u1EC3n kho\u1EA3n"] })] })] }), paymentMethod === "Chuyển khoản" && openChuyenBanHopThoai && (_jsx(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, className: "fixed inset-0 bg-black/50 flex items-center justify-center z-[60]", children: _jsxs(motion.div, { onClick: (e) => e.stopPropagation(), initial: { scale: 0.95 }, animate: { scale: 1 }, exit: { scale: 0.95 }, className: "bg-white rounded-xl shadow-2xl w-[520px] max-w-full border border-gray-200 overflow-hidden", children: [_jsxs("div", { className: "px-5 py-4 bg-[#DE6604] text-white flex items-center justify-between", children: [_jsx("div", { className: "font-bold tracking-wide", children: "Chuy\u1EC3n kho\u1EA3n VietQR" }), _jsx("button", { className: "text-white/90 hover:text-white", onClick: () => setOpenChuyenBanHopThoai(false), children: "\u2715" })] }), _jsxs("div", { className: "p-5", children: [_jsxs("div", { className: "mb-4", children: [_jsx("label", { className: "block text-sm font-medium mb-2", children: "Ch\u1ECDn ng\u00E2n h\u00E0ng:" }), _jsx("select", { value: selectedBank, onChange: (e) => setSelectedBank(e.target.value), className: "w-full border rounded px-3 py-2 text-sm", disabled: loadingQR, children: supportedBanks.map((bank) => (_jsx("option", { value: bank.id, children: bank.name }, bank.id))) })] }), _jsxs("div", { className: "grid grid-cols-1 gap-2 text-sm", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { children: "Ng\u00E2n h\u00E0ng:" }), _jsx("span", { className: "font-semibold", children: bankId })] }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { children: "Ch\u1EE7 TK:" }), _jsx("span", { className: "font-semibold", children: accountName })] }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { children: "S\u1ED1 TK:" }), _jsx("span", { className: "font-semibold", children: accountNo })] }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { children: "S\u1ED1 ti\u1EC1n:" }), _jsxs("span", { className: "font-bold text-[#DE6604]", children: [amountToPay.toLocaleString("vi-VN"), "\u20AB"] })] }), _jsxs("div", { className: "flex items-center justify-between gap-2", children: [_jsx("span", { children: "N\u1ED9i dung:" }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "font-semibold", children: transferInfo }), _jsx("button", { type: "button", onClick: () => copy(transferInfo), className: "px-2 py-0.5 text-xs border rounded hover:bg-gray-50", children: "Sao ch\u00E9p" })] })] })] }), _jsx("div", { className: "mt-4 flex items-center justify-center", children: loadingQR ? (_jsx("div", { className: "h-48 w-48 flex items-center justify-center border rounded bg-gray-50", children: _jsxs("div", { className: "text-center", children: [_jsx("div", { className: "animate-spin rounded-full h-8 w-8 border-b-2 border-[#DE6604] mx-auto mb-2" }), _jsx("span", { className: "text-sm text-gray-600", children: "\u0110ang t\u1EA1o QR code..." })] }) })) : (_jsxs("div", { className: "text-center", children: [_jsx("img", { src: qrUrl, alt: "VietQR", className: "h-48 w-48 object-contain border rounded mx-auto" }), _jsx("p", { className: "text-xs text-gray-500 mt-2", children: "Qu\u00E9t m\u00E3 QR b\u1EB1ng \u1EE9ng d\u1EE5ng ng\u00E2n h\u00E0ng \u0111\u1EC3 thanh to\u00E1n" })] })) }), qrCodeData && (_jsxs("div", { className: "mt-3 p-3 bg-blue-50 rounded text-xs", children: [_jsx("div", { className: "font-medium text-blue-800 mb-1", children: "H\u01B0\u1EDBng d\u1EABn thanh to\u00E1n:" }), _jsxs("ul", { className: "text-blue-700 space-y-1", children: [_jsx("li", { children: "\u2022 M\u1EDF \u1EE9ng d\u1EE5ng ng\u00E2n h\u00E0ng tr\u00EAn \u0111i\u1EC7n tho\u1EA1i" }), _jsx("li", { children: "\u2022 Ch\u1ECDn t\u00EDnh n\u0103ng \"Qu\u00E9t m\u00E3 QR\"" }), _jsx("li", { children: "\u2022 Qu\u00E9t m\u00E3 QR b\u00EAn tr\u00EAn" }), _jsx("li", { children: "\u2022 Ki\u1EC3m tra th\u00F4ng tin v\u00E0 x\u00E1c nh\u1EADn thanh to\u00E1n" }), _jsxs("li", { children: ["\u2022 S\u1ED1 ti\u1EC1n s\u1EBD \u0111\u01B0\u1EE3c t\u1EF1 \u0111\u1ED9ng \u0111i\u1EC1n:", " ", _jsxs("strong", { children: [amountToPay.toLocaleString("vi-VN"), "\u20AB"] })] })] })] })), _jsxs("label", { className: "mt-4 flex items-center gap-2 text-sm", children: [_jsx("input", { type: "checkbox", checked: confirmedReceived, onChange: (e) => setConfirmedReceived(e.target.checked) }), "T\u00F4i x\u00E1c nh\u1EADn \u0111\u00E3 nh\u1EADn \u0111\u1EE7 ti\u1EC1n chuy\u1EC3n kho\u1EA3n theo th\u00F4ng tin tr\u00EAn"] }), _jsxs("div", { className: "mt-5 flex justify-end gap-2", children: [_jsx("button", { onClick: () => setOpenChuyenBanHopThoai(false), className: "px-4 py-2 rounded border hover:bg-gray-50", children: "\u0110\u00F3ng" }), _jsx("button", { onClick: () => {
                                                                    setConfirmedReceived(true);
                                                                    setOpenChuyenBanHopThoai(false);
                                                                    toast.success("Đã xác nhận nhận tiền chuyển khoản");
                                                                }, className: "px-4 py-2 rounded bg-green-600 hover:bg-green-700 text-white disabled:opacity-50", children: "\u0110\u00E3 nh\u1EADn ti\u1EC1n" })] })] })] }) })), paymentMethod === "Thẻ" && openCardModal && (_jsx(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, className: "fixed inset-0 bg-black/50 flex items-center justify-center z-[60]", children: _jsxs(motion.div, { onClick: (e) => e.stopPropagation(), initial: { scale: 0.95 }, animate: { scale: 1 }, exit: { scale: 0.95 }, className: "bg-white rounded-xl shadow-2xl w-[520px] max-w-full border border-gray-200 overflow-hidden", children: [_jsxs("div", { className: "px-5 py-4 bg-[#DE6604] text-white flex items-center justify-between", children: [_jsx("div", { className: "font-bold tracking-wide", children: "Thanh to\u00E1n th\u1EBB" }), _jsx("button", { className: "text-white/90 hover:text-white", onClick: () => setOpenCardModal(false), children: "\u2715" })] }), _jsxs("div", { className: "p-5", children: [_jsxs("div", { className: "grid grid-cols-1 gap-3 text-sm", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { children: "S\u1ED1 ti\u1EC1n:" }), _jsxs("span", { className: "font-bold text-[#DE6604]", children: [amountToPay.toLocaleString("vi-VN"), "\u20AB"] })] }), _jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsx("label", { className: "min-w-[120px]", children: "M\u00E3 giao d\u1ECBch:" }), _jsx("input", { type: "text", value: cardRef, onChange: (e) => setCardRef(e.target.value), placeholder: "Ref/Approval code", className: "flex-1 border rounded px-2 py-1 disabled:bg-gray-100", readOnly: !manualCardEntry })] }), _jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsx("label", { className: "min-w-[120px]", children: "4 s\u1ED1 cu\u1ED1i th\u1EBB:" }), _jsx("input", { type: "text", value: cardLast4, onChange: (e) => setCardLast4(e.target.value.replace(/\D/g, "").slice(0, 4)), placeholder: "1234", className: "flex-1 border rounded px-2 py-1 disabled:bg-gray-100", readOnly: !manualCardEntry })] })] }), _jsxs("div", { className: "mt-3 text-xs text-gray-600", children: [cardScheme && (_jsxs("div", { children: ["Th\u01B0\u01A1ng hi\u1EC7u th\u1EBB: ", _jsx("b", { children: cardScheme })] })), posStatus && (_jsxs("div", { className: "mt-1 text-[13px] text-gray-700", children: ["Tr\u1EA1ng th\u00E1i POS: ", posStatus] }))] }), _jsxs("div", { className: "mt-5 flex flex-wrap justify-end gap-2", children: [_jsx("button", { onClick: () => setOpenCardModal(false), className: "px-4 py-2 rounded border hover:bg-gray-50", disabled: posProcessing, children: "\u0110\u00F3ng" }), _jsx("button", { onClick: () => setManualCardEntry((v) => !v), className: "px-4 py-2 rounded border hover:bg-gray-50", disabled: posProcessing, children: manualCardEntry ? "Tắt nhập tay" : "Nhập tay" }), _jsx("button", { onClick: posSale, className: "px-4 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50", disabled: posProcessing, children: posProcessing
                                                                    ? "Đang quẹt..."
                                                                    : "Quẹt thẻ (kết nối POS)" }), _jsx("button", { onClick: posCancel, className: "px-4 py-2 rounded bg-yellow-500 hover:bg-yellow-600 text-white disabled:opacity-50", disabled: !posProcessing, children: "H\u1EE7y giao d\u1ECBch" }), _jsx("button", { onClick: () => {
                                                                    if (!cardRef) {
                                                                        toast.error("Vui lòng nhập mã giao dịch");
                                                                        return;
                                                                    }
                                                                    setConfirmedCard(true);
                                                                    setOpenCardModal(false);
                                                                    toast.success("Đã xác nhận quẹt thẻ");
                                                                }, className: "px-4 py-2 rounded bg-green-600 hover:bg-green-700 text-white disabled:opacity-50", disabled: posProcessing, children: "X\u00E1c nh\u1EADn" })] })] })] }) }))] })] }), _jsxs("div", { className: "flex justify-end mt-6 gap-3", children: [_jsx("button", { onClick: onClose, className: "px-4 py-2 rounded border hover:bg-gray-100", disabled: loading, children: "Quay l\u1EA1i" }), _jsx("button", { onClick: handlePayment, disabled: isAlreadyPaid ||
                                loading ||
                                (paymentMethod === "Tiền mặt" && khachDuaNumber < tongCong), className: `px-6 py-2 rounded font-semibold transition-colors
              ${isAlreadyPaid
                                ? "bg-gray-400 text-white cursor-not-allowed"
                                : loading ||
                                    (paymentMethod === "Tiền mặt" && khachDuaNumber < tongCong)
                                    ? "bg-gray-400 text-white cursor-not-allowed"
                                    : "bg-green-600 hover:bg-green-700 text-white shadow-md"}`, children: loading
                                ? "Đang xử lý..."
                                : isAlreadyPaid
                                    ? "Đơn đã thanh toán"
                                    : "Thanh toán" })] })] }) }));
};
export default ThanhToanHopThoai;
