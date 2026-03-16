import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import QuanLyNhanSu from "../pages/quanly/quan-ly-nhan-vien";
import QuanLySanPham from "../pages/quanly/quan-ly-san-pham";
import QuanLyTaiKhoan from "../pages/quanly/quan-ly-tai-khoan";
import { Routes, Route, Navigate } from "react-router-dom";
import BoCucQuanLy from "@/layouts/quanly/bo-cuc-quan-ly";
import ThongKeDonHang from "../pages/quanly/thong-ke";
import QuanLyCuaHang from "../pages/quanly/quan-ly-cua-hang";
export default function QuanLyRouter() {
    return (_jsxs(Routes, { children: [_jsxs(Route, { element: _jsx(BoCucQuanLy, {}), children: [_jsx(Route, { index: true, element: _jsx(QuanLyTaiKhoan, {}) }), _jsx(Route, { path: "cua-hang", element: _jsx(QuanLyCuaHang, {}) }), _jsx(Route, { path: "san-pham", element: _jsx(QuanLySanPham, {}) }), _jsx(Route, { path: "quan-ly-tai-khoan", element: _jsx(QuanLyTaiKhoan, {}) }), _jsx(Route, { path: "nhan-su", element: _jsx(QuanLyNhanSu, {}) }), _jsx(Route, { path: "thong-ke", element: _jsx(ThongKeDonHang, {}) })] }), _jsx(Route, { path: "*", element: _jsx(Navigate, { to: "/quanly/quan-ly-tai-khoan", replace: true }) })] }));
}
