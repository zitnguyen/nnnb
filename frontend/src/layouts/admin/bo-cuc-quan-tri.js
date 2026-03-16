import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import Footer from "@/components/Footer";
import AdminSidebar from "../../components/admin/thanh-ben-quan-tri";
import AdminHeader from "../../components/admin/tieu-de-quan-tri";
import { Outlet } from "react-router-dom";
import { SearchProvider } from "@/contexts/SearchContext";
const BoCucQuanTri = () => {
    const [collapsed, setCollapsed] = useState(false);
    return (_jsxs("div", { className: "flex h-screen bg-gray-50", children: [_jsx(AdminSidebar, { collapsed: collapsed, setCollapsed: setCollapsed }), _jsxs("div", { className: "flex-1 flex flex-col", children: [_jsxs(SearchProvider, { children: [_jsx(AdminHeader, {}), _jsx("main", { className: "flex-1 overflow-y-auto bg-white", children: _jsx(Outlet, {}) })] }), _jsx(Footer, {})] })] }));
};
export default BoCucQuanTri;
