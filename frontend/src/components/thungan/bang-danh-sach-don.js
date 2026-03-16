import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import TableRestaurantIcon from "@mui/icons-material/TableRestaurant";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import { base_url_img } from "../../config/axios";
const resolveImage = (url) => {
    if (!url)
        return "";
    if (/^https?:\/\//i.test(url))
        return url;
    return `${base_url_img}${url}`;
};
// ✨ COMPONENT CON: Đã thêm type="button" và ép kiểu Number() để chắc chắn tính toán đúng
const OrderRow = ({ item, onUpdateQuantity, onRemoveItem }) => {
    const [localQuantity, setLocalQuantity] = useState(item.so_luong.toString());
    // Đồng bộ khi dữ liệu bên ngoài thay đổi
    useEffect(() => {
        setLocalQuantity(item.so_luong.toString());
    }, [item.so_luong]);
    const handleBlur = () => {
        let val = parseInt(localQuantity);
        if (isNaN(val) || val < 1)
            val = 1;
        setLocalQuantity(val.toString());
        if (val !== Number(item.so_luong)) {
            onUpdateQuantity(item.id, val);
        }
    };
    return (_jsxs("div", { className: "flex items-center gap-3 bg-white p-2 rounded-lg border shadow-sm", children: [_jsx("div", { className: "w-16 h-16 rounded-md overflow-hidden border border-gray-200 flex-shrink-0", children: item.url_hinh ? (_jsx("img", { src: resolveImage(item.url_hinh), alt: item.ten_mon_an, className: "w-full h-full object-cover" })) : (_jsx("div", { className: "w-full h-full bg-gray-100 flex items-center justify-center", children: "\uD83C\uDF7D\uFE0F" })) }), _jsxs("div", { className: "flex-1 flex flex-col justify-between h-full", children: [_jsxs("div", { className: "flex justify-between items-start", children: [_jsx("span", { className: "font-medium text-sm text-gray-800 line-clamp-2", children: item.ten_mon_an }), _jsx("button", { type: "button" // 👈 Thêm dòng này
                                , onClick: () => onRemoveItem(item.id), className: "text-gray-400 hover:text-red-500 p-1", children: _jsx(CloseIcon, { fontSize: "small" }) })] }), _jsxs("div", { className: "flex items-center justify-between mt-2", children: [_jsxs("div", { className: "flex items-center border border-gray-300 rounded bg-gray-50", children: [_jsx("button", { type: "button" // 👈 Thêm dòng này
                                        , onClick: () => {
                                            const newVal = Number(item.so_luong) - 1; // 👈 Ép kiểu Number
                                            if (newVal >= 1)
                                                onUpdateQuantity(item.id, newVal);
                                        }, disabled: Number(item.so_luong) <= 1, className: "px-2 py-1 hover:bg-gray-200 text-gray-600 disabled:opacity-30 border-r border-gray-300 cursor-pointer", children: _jsx(RemoveIcon, { style: { fontSize: 14 } }) }), _jsx("input", { type: "text", value: localQuantity, onChange: (e) => {
                                            const val = e.target.value;
                                            if (/^\d*$/.test(val))
                                                setLocalQuantity(val);
                                        }, onBlur: handleBlur, onKeyDown: (e) => {
                                            if (e.key === 'Enter') {
                                                handleBlur();
                                                e.target.blur();
                                            }
                                        }, className: "w-10 text-center font-bold text-gray-800 bg-transparent outline-none text-sm" }), _jsx("button", { type: "button" // 👈 Thêm dòng này
                                        , onClick: () => {
                                            const newVal = Number(item.so_luong) + 1; // 👈 Ép kiểu Number
                                            onUpdateQuantity(item.id, newVal);
                                        }, className: "px-2 py-1 hover:bg-gray-200 text-gray-600 border-l border-gray-300 cursor-pointer", children: _jsx(AddIcon, { style: { fontSize: 14 } }) })] }), _jsxs("span", { className: "font-bold text-[#DE6604] text-sm", children: [Number(item.gia).toLocaleString("vi-VN"), "\u20AB"] })] })] })] }));
};
// ✨ COMPONENT CHÍNH
const BangDanhSachDon = ({ items, tableName = "Bàn 1", time = "---", onClose, loading = false, onRemoveItem, onUpdateQuantity, }) => {
    return (_jsxs("div", { className: "relative flex flex-col bg-white rounded-2xl shadow-lg p-4 h-full border overflow-hidden w-full", children: [_jsxs("div", { className: "flex items-center justify-between mb-4 flex-shrink-0", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "bg-[#DE6604] rounded-full p-2 text-white", children: _jsx(TableRestaurantIcon, {}) }), _jsxs("div", { children: [_jsx("div", { className: "font-bold text-lg text-gray-800", children: tableName }), _jsx("div", { className: "text-xs text-gray-500", children: time })] })] }), onClose && (_jsx("button", { onClick: onClose, className: "text-gray-400 hover:text-gray-600", children: _jsx(CloseIcon, {}) }))] }), _jsx("div", { className: "flex-1 overflow-y-auto pr-1 space-y-3", children: loading ? (_jsx("div", { className: "text-center py-10 text-gray-500", children: "\u0110ang t\u1EA3i..." })) : items.length === 0 ? (_jsx("div", { className: "text-center py-10 text-gray-500", children: "Ch\u01B0a c\u00F3 m\u00F3n n\u00E0o" })) : (items.map((item) => (_jsx(OrderRow, { item: item, onUpdateQuantity: onUpdateQuantity, onRemoveItem: onRemoveItem }, item.id)))) })] }));
};
export default BangDanhSachDon;
