import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export default function SimpleAddonsEditor({ value, onChange, }) {
    const add = () => onChange([...value, { ten: "", phu_thu: 0, hien_thi: true }]);
    const remove = (i) => onChange(value.filter((_, idx) => idx !== i));
    const patch = (i, p) => {
        const next = value.slice();
        next[i] = { ...next[i], ...p };
        onChange(next);
    };
    return (_jsx("div", { className: "border rounded-xl overflow-hidden", children: _jsxs("table", { className: "min-w-full", children: [_jsx("thead", { className: "bg-gray-50 text-left text-sm text-gray-600", children: _jsxs("tr", { children: [_jsx("th", { className: "py-2 px-3", children: "T\u00EAn m\u00F3n k\u00E8m" }), _jsx("th", { className: "py-2 px-3 w-40", children: "Ph\u1EE5 thu" }), _jsx("th", { className: "py-2 px-3 w-28", children: "Hi\u1EC3n th\u1ECB" }), _jsx("th", { className: "py-2 px-3 w-28" })] }) }), _jsxs("tbody", { children: [value.map((it, i) => (_jsxs("tr", { className: "border-t", children: [_jsx("td", { className: "py-2 px-3", children: _jsx("input", { value: it.ten, onChange: (e) => patch(i, { ten: e.target.value }), className: "w-full border rounded px-3 py-2", placeholder: "VD: Ph\u00F4 mai" }) }), _jsx("td", { className: "py-2 px-3", children: _jsx("input", { type: "number", min: 0, value: it.phu_thu, onChange: (e) => patch(i, { phu_thu: Number(e.target.value || 0) }), className: "w-full border rounded px-3 py-2", placeholder: "Ph\u1EE5 thu" }) }), _jsx("td", { className: "py-2 px-3", children: _jsx("input", { type: "checkbox", checked: it.hien_thi !== false, onChange: (e) => patch(i, { hien_thi: e.target.checked }) }) }), _jsx("td", { className: "py-2 px-3", children: _jsx("button", { type: "button", onClick: () => remove(i), className: "px-3 py-2 rounded bg-gray-100", children: "X\u00F3a" }) })] }, i))), _jsx("tr", { children: _jsx("td", { colSpan: 4, className: "pt-3 px-3", children: _jsx("button", { type: "button", onClick: add, className: "px-3 py-2 rounded bg-orange-600 text-white", children: "Th\u00EAm m\u00F3n k\u00E8m" }) }) })] })] }) }));
}
