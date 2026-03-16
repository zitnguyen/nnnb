import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ArrowLeft } from "lucide-react"; // Hoặc dùng icon khác tùy bạn
import { useNavigate } from "react-router-dom";
export default function NutQuayLai() {
    const navigate = useNavigate();
    return (_jsxs("button", { onClick: () => navigate(-1), className: "bg-white hover:bg-gray-300 text-gray-800 font-semibold px-4 py-2 rounded-[15px] border border-black flex items-center gap-2", children: [_jsx("span", { className: "w-6 h-6 rounded-full bg-white text-black border border-black flex items-center justify-center", children: _jsx(ArrowLeft, { className: "w-4 h-4" }) }), "Quay l\u1EA1i"] }));
}
