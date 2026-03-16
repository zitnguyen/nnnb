import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import isave from "../../assets/isave.png";
import { CircularProgress } from "@mui/material";
export default function NutLuu({ loading = false, ...props }) {
    return (_jsxs("button", { ...props, className: `bg-[#2ecc40] hover:bg-[#27ae3b] text-white font-bold px-6 py-3 rounded-[15px] flex items-center gap-3 text-lg disabled:opacity-50 ${props.className || ""}`, disabled: loading || props.disabled, children: [_jsx("img", { src: isave, alt: "Save", className: "w-6 h-6" }), loading ? (_jsx(CircularProgress, { size: 16, sx: { color: "white" } })) : (_jsx("span", { className: "text-white", children: "L\u01B0u" }))] }));
}
