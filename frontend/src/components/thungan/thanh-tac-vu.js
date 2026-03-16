import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import PaymentIcon from "@mui/icons-material/Payment";
import PrintIcon from "@mui/icons-material/Print";
import SaveIcon from "@mui/icons-material/Save";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import CancelIcon from "@mui/icons-material/Cancel";
import ListAltIcon from "@mui/icons-material/ListAlt";
const iconClass = "transition-colors duration-200 group-hover:text-white text-black";
const ThanhTacVu = ({ tamTinh, tongThanhToan, onOpenModal, onPay, }) => {
    const actions = [
        {
            label: "Thanh toán",
            icon: _jsx(PaymentIcon, { fontSize: "large", className: iconClass }),
            modal: "pay",
            isPay: true,
        },
        {
            label: "Chi tiết",
            icon: _jsx(ListAltIcon, { fontSize: "large", className: iconClass }),
            modal: "detail",
        },
        {
            label: "In hóa đơn",
            icon: _jsx(PrintIcon, { fontSize: "large", className: iconClass }),
            modal: "print",
        },
        {
            label: "Lưu h.đơn",
            icon: _jsx(SaveIcon, { fontSize: "large", className: iconClass }),
            modal: "save",
        },
        {
            label: "Chuyển bàn",
            icon: _jsx(SwapHorizIcon, { fontSize: "large", className: iconClass }),
            modal: "transfer",
        },
        {
            label: "Hủy đơn",
            icon: _jsx(CancelIcon, { fontSize: "large", className: iconClass }),
            modal: "cancel", // Đặt tên modal là 'cancel'
            isDanger: true,
        },
    ];
    return (_jsxs("div", { className: "flex justify-between items-center py-3 bg-white border-t px-6", children: [_jsxs("div", { className: "flex flex-col gap-2 min-w-[200px]", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { className: "text-sm min-w-[100px]", children: "T\u1EA1m t\u00EDnh:" }), _jsx("span", { className: "font-semibold text-sm pl-6", children: tamTinh })] }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { className: "text-sm min-w-[100px]", children: "T\u1ED5ng thanh to\u00E1n:" }), _jsx("span", { className: "font-bold text-[#DE6604] text-base pl-6", children: tongThanhToan })] })] }), _jsx("div", { className: "flex gap-8", children: actions.map(({ label, icon, modal, isPay }) => (_jsxs("button", { onClick: () => {
                        if (isPay) {
                            // Nếu có onPay, dùng thanh toán nhanh, không thì mở modal
                            if (onPay) {
                                onPay();
                            }
                            else {
                                onOpenModal(modal);
                            }
                        }
                        else {
                            onOpenModal(modal);
                        }
                    }, className: "flex flex-col items-center w-24 px-4 py-2 rounded shadow bg-white text-black group transition-colors duration-200 hover:bg-[#DE6604] hover:text-white hover:shadow-lg hover:-translate-y-1", children: [icon, _jsx("span", { className: "text-xs mt-1 transition-colors duration-200 group-hover:text-white", children: label })] }, label))) })] }));
};
export default ThanhTacVu;
