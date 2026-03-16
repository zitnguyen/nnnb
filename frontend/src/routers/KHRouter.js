import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Routes, Route, Outlet } from "react-router-dom";
import Header from "@/components/khachhang/dau-trang-di-dong";
import CuoiTrangDiDong from "@/components/khachhang/cuoi-trang-di-dong";
import MenuScreen from "@/pages/khachhang/man-hinh-thuc-don";
import ChiTietMonAn from "@/pages/khachhang/chi-tiet-mon-an";
import GioHangScreen from "@/pages/khachhang/man-hinh-gio-hang";
import DonHangScreen from "@/pages/khachhang/man-hinh-don-hang";
import { TTLWorker } from "@/api/dang-nhap-api";
export default function KHRouter() {
    return (_jsxs(_Fragment, { children: [_jsx(Header, {}), _jsx(TTLWorker, {}), _jsxs(Routes, { children: [_jsxs(Route, { path: "mon-an", element: _jsx(Outlet, {}), children: [_jsx(Route, { index: true, element: _jsx(MenuScreen, {}) }), _jsx(Route, { path: ":id", element: _jsx(ChiTietMonAn, {}) })] }), _jsx(Route, { path: "gio-hang", element: _jsx(GioHangScreen, {}) }), _jsx(Route, { path: "don-hang", element: _jsx(DonHangScreen, {}) }), _jsx(Route, { path: "/khachhang/mon-an/loc-theo-danh-muc/:id_danh_muc", element: _jsx(MenuScreen, {}) })] }), _jsx(CuoiTrangDiDong, {})] }));
}
