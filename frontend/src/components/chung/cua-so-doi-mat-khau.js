import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useRef, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import CloseIcon from "@mui/icons-material/Close";
const CuaSoDoiMatKhau = ({ open, onClose, onSubmit }) => {
    const [oldPass, setOldPass] = useState("");
    const [newPass, setNewPass] = useState("");
    const [confirmPass, setConfirmPass] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);
    const modalRef = useRef(null);
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (modalRef.current && !modalRef.current.contains(e.target)) {
                onClose();
            }
        };
        if (open) {
            document.addEventListener("mousedown", handleClickOutside);
        }
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [open, onClose]);
    const handleSubmit = () => {
        if (!oldPass || !newPass || !confirmPass) {
            setError("Vui lòng điền đầy đủ thông tin.");
            return;
        }
        if (newPass !== confirmPass) {
            setError("Mật khẩu mới không khớp.");
            return;
        }
        setError("");
        onSubmit(oldPass, newPass, () => {
            setSuccess(true);
        });
    };
    return (_jsx(AnimatePresence, { children: open && (_jsx(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, className: "fixed inset-0 bg-black/50 flex items-center justify-center z-50", children: _jsxs(motion.div, { ref: modalRef, initial: { scale: 0.9, opacity: 0 }, animate: { scale: 1, opacity: 1 }, exit: { scale: 0.9, opacity: 0 }, transition: { duration: 0.2 }, className: "bg-white rounded-lg shadow-lg p-6 w-full max-w-md relative", children: [_jsx("button", { onClick: onClose, className: "absolute top-2 right-2 text-gray-500 hover:text-red-500", children: _jsx(CloseIcon, {}) }), _jsx("h2", { className: "text-lg font-semibold mb-4 text-center", children: "\u0110\u1ED5i m\u1EADt kh\u1EA9u" }), _jsxs("div", { className: "flex flex-col gap-3", children: [_jsx("input", { type: "password", placeholder: "M\u1EADt kh\u1EA9u hi\u1EC7n t\u1EA1i", value: oldPass, onChange: (e) => setOldPass(e.target.value), className: "border rounded px-3 py-2 outline-none focus:ring w-full" }), _jsx("input", { type: "password", placeholder: "M\u1EADt kh\u1EA9u m\u1EDBi", value: newPass, onChange: (e) => setNewPass(e.target.value), className: "border rounded px-3 py-2 outline-none focus:ring w-full" }), _jsx("input", { type: "password", placeholder: "X\u00E1c nh\u1EADn m\u1EADt kh\u1EA9u m\u1EDBi", value: confirmPass, onChange: (e) => setConfirmPass(e.target.value), className: "border rounded px-3 py-2 outline-none focus:ring w-full" }), error && (_jsx("p", { className: "text-red-500 text-sm text-center", children: error })), success && (_jsx("p", { className: "text-green-500 text-sm text-center", children: "\u0110\u1ED5i m\u1EADt kh\u1EA9u th\u00E0nh c\u00F4ng!" })), _jsx("button", { onClick: handleSubmit, className: "mt-2 bg-[#DE6604] text-white py-2 rounded hover:bg-orange-600 transition", children: "X\u00E1c nh\u1EADn" })] })] }) })) }));
};
export default CuaSoDoiMatKhau;
