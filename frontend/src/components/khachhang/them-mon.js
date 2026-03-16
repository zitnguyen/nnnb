import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { layMonThemOptions } from "../../api/mon-an-api";
import { useEffect } from "react";
const ThemMon = ({ monAn, isOpen, onClose, onConfirm, }) => {
    const [extraOptions, setExtraOptions] = useState([]);
    useEffect(() => {
        if (!isOpen)
            return;
        layMonThemOptions(1, 200)
            .then((res) => {
            const items = res?.data?.data ?? []; // mảng món BE trả về
            const mapped = items.map((it) => ({
                ten: it.ten_mon_an,
                gia: Number(it.gia) || 0,
            }));
            setExtraOptions(mapped);
        })
            .catch(() => setExtraOptions([]));
    }, [isOpen]);
    const [quantity, setQuantity] = useState(1);
    const [extras, setExtras] = useState([]);
    const [aranaText, setAranaText] = useState("");
    const [showToast, setShowToast] = useState(false);
    if (!isOpen || !monAn)
        return null;
    const imageUrl = monAn.url_hinh
        ? monAn.url_hinh.startsWith("http")
            ? monAn.url_hinh
            : `http://localhost:8000${monAn.url_hinh}`
        : "/no-image.png";
    const handleExtraChange = (extra) => {
        setExtras((prev) => prev.includes(extra) ? prev.filter((e) => e !== extra) : [...prev, extra]);
    };
    const tongGiaMonThem = extras.reduce((sum, extra) => {
        const found = extraOptions.find((e) => e.ten === extra);
        return sum + (found?.gia || 0);
    }, 0);
    const tongGia = (Number(monAn.gia) + tongGiaMonThem) * quantity;
    const handleConfirm = () => {
        onConfirm(monAn, quantity, extras, aranaText);
        setShowToast(true);
        setTimeout(() => {
            setShowToast(false);
            onClose();
            // Reset lại sau khi đóng
            setQuantity(1);
            setExtras([]);
            setAranaText("");
        }, 2000);
    };
    return (_jsxs("div", { className: "fixed inset-0 z-50 bg-opacity-30 backdrop-blur-sm flex items-center justify-center px-2", children: [_jsxs("div", { className: "bg-white rounded-2xl w-full max-w-sm shadow-2xl relative p-4 animate-fade-in overflow-y-auto max-h-[90vh]", children: [_jsx("button", { className: "absolute top-2 right-2 text-gray-500 hover:text-black", onClick: onClose, children: _jsx(CloseIcon, {}) }), _jsx("img", { src: imageUrl, alt: monAn.ten_mon_an, onError: (e) => {
                            e.currentTarget.src = "/no-image.png";
                        }, className: "w-full h-40 object-cover rounded-lg mb-3" }), _jsx("h2", { className: "text-lg font-bold text-orange-600", children: monAn.ten_mon_an }), _jsx("p", { className: "text-sm text-gray-600 mt-1", children: monAn.mo_ta }), _jsxs("p", { className: "text-red-500 font-semibold text-base mt-2", children: [Number(monAn.gia).toLocaleString(), " VND"] }), _jsxs("div", { className: "mt-4", children: [_jsx("h3", { className: "text-sm font-semibold text-orange-600 mb-1", children: "Ghi ch\u00FA" }), _jsx("textarea", { value: aranaText, onChange: (e) => setAranaText(e.target.value), placeholder: "Nh\u1EADp ghi ch\u00FA cho m\u00F3n n\u00E0y...", className: "w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-orange-500", rows: 2 })] }), _jsxs("div", { className: "mt-4", children: [_jsx("h3", { className: "text-sm font-semibold text-orange-600 mb-1", children: "M\u00F3n th\u00EAm" }), _jsx("div", { className: "flex flex-col gap-1 text-sm text-gray-800", children: extraOptions.map((item) => (_jsxs("label", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("input", { type: "checkbox", className: "mr-2", checked: extras.includes(item.ten), onChange: () => handleExtraChange(item.ten) }), item.ten] }), _jsxs("span", { className: "text-gray-500", children: [item.gia.toLocaleString(), " VND"] })] }, item.ten))) })] }), _jsxs("div", { className: "flex flex-col items-end gap-3 mt-4", children: [_jsxs("div", { className: "flex items-center gap-2 pe-3", children: [_jsx("button", { onClick: () => setQuantity((q) => Math.max(1, q - 1)), className: "w-9 h-9 rounded-full border border-orange-500 text-orange-500 text-base font-bold hover:bg-orange-100 transition", children: "\u2212" }), _jsx("span", { className: "text-base font-semibold text-gray-800", children: quantity }), _jsx("button", { onClick: () => setQuantity((q) => q + 1), className: "w-9 h-9 rounded-full border border-orange-500 text-orange-500 text-base font-bold hover:bg-orange-100 transition", children: "+" })] }), _jsxs("div", { className: "text-right pr-3 text-sm text-gray-700", children: ["T\u1ED5ng c\u1ED9ng:", " ", _jsxs("span", { className: "text-orange-600 font-semibold", children: [tongGia.toLocaleString(), " VND"] })] }), _jsx("button", { onClick: handleConfirm, className: "bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium py-3 px-8 rounded-full transition shadow-md", children: "X\u00E1c nh\u1EADn" })] })] }), _jsx(Snackbar, { open: showToast, anchorOrigin: { vertical: "top", horizontal: "center" }, autoHideDuration: 2000, onClose: () => setShowToast(false), sx: {
                    "& .MuiPaper-root": {
                        backgroundColor: "#e0f7f1", // xanh mint nhạt
                        color: "#1b5e20", // xanh lá đậm
                        fontWeight: 500,
                        px: 2,
                        py: 1,
                        borderRadius: "10px",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        fontSize: "0.875rem",
                    },
                }, children: _jsxs(Alert, { severity: "success", icon: _jsx(CheckCircleIcon, { fontSize: "small" }), sx: {
                        backgroundColor: "transparent",
                        color: "#1b5e20",
                        fontWeight: "bold",
                        width: "100%",
                        boxShadow: "none",
                    }, children: ["\u0110\u00E3 th\u00EAm ", _jsx("strong", { children: monAn.ten_mon_an }), " v\u00E0o gi\u1ECF h\u00E0ng!"] }) })] }));
};
export default ThemMon;
