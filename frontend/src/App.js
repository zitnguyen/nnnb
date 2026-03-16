import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { SnackbarProvider } from "notistack";
import { AuthProvider } from "@/contexts/AuthProvider";
import DangNhap from "@/pages/xacthuc/dang-nhap";
import AdminRouter from "@/routers/AdminRouter";
import KHRouter from "@/routers/KHRouter";
import { NVRouter, TNRouter } from "@/routers/NV_TN_Router";
export default function App() {
    return (_jsx(AuthProvider, { children: _jsx(SnackbarProvider, { maxSnack: 3, anchorOrigin: { vertical: "top", horizontal: "center" }, children: _jsx(BrowserRouter, { children: _jsxs(Routes, { children: [_jsx(Route, { path: "/", element: _jsx(Navigate, { to: "/login", replace: true }) }), _jsx(Route, { path: "/login", element: _jsx(DangNhap, {}) }), _jsx(Route, { path: "/admin/*", element: _jsx(AdminRouter, {}) }), _jsx(Route, { path: "/khachhang/*", element: _jsx(KHRouter, {}) }), _jsx(Route, { path: "/nhanvien/*", element: _jsx(NVRouter, {}) }), _jsx(Route, { path: "/thungan/*", element: _jsx(TNRouter, {}) })] }) }) }) }));
}
