import { jsx as _jsx } from "react/jsx-runtime";
function KhoiKhuonMau({ size, top, left, delay, }) {
    return (_jsx("div", { className: `absolute rounded-full bg-orange-200/40 blur-2xl pointer-events-none ${size}`, style: {
            top,
            left,
            animationDelay: `${delay}ms`,
            animationName: "float",
            animationDuration: "6s",
            animationIterationCount: "infinite",
            animationTimingFunction: "ease-in-out",
        } }));
}
export default KhoiKhuonMau;
