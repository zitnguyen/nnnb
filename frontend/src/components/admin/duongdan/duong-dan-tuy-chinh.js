import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Breadcrumbs, Typography } from "@mui/material";
import { Home } from "@mui/icons-material";
import { Link } from "react-router-dom";
export default function DuongDanTuyChinh({ children }) {
    return (_jsx("div", { className: "mb-4", children: _jsxs(Breadcrumbs, { separator: "\u203A", "aria-label": "breadcrumb", className: "text-sm", children: [_jsxs(Link, { to: "/admin", className: "flex items-center gap-1 text-gray-600 hover:underline", children: [_jsx(Home, { fontSize: "small" }), " Trang ch\u1EE7"] }), _jsx(Typography, { className: "flex items-center gap-1 text-gray-600 hover:underline", children: children.item })] }) }));
}
