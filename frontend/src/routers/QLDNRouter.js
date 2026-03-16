import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Routes, Route, Navigate } from "react-router-dom";
import Baoveduongdan from "@/components/chung/bao-ve-duong-dan";
import { SearchProvider } from "@/contexts/SearchContext";
import BoCucQuanLy from "@/layouts/QLDN/bo-cuc-quan-ly-doanh-nghiep";
import QuanLyCuaHang from "@/pages/quanlydoanhnghiep/quan-ly-cua-hang";
import QuanLyNhanSu from "@/pages/quanlydoanhnghiep/quan-ly-nhan-vien";
import QuanLyDanhMuc from "@/pages/quanlydoanhnghiep/quan-ly-danh-muc-doanh-nghiep";
import QuanLyThucDon from "@/pages/quanlydoanhnghiep/quan-ly-mon-an-doanh-nghiep";
import ThemMonAn from "@/pages/thucdon/them-mon-an";
import QuanLyMonKem from "@/pages/monkem/quan-ly-mon-kem";
export default function QuanLyRouter() {
    return (_jsxs(Routes, { children: [_jsxs(Route, { element: _jsx(Baoveduongdan, { allowedRoles: [4, 6], children: _jsx(SearchProvider, { children: _jsx(BoCucQuanLy, {}) }) }), children: [_jsx(Route, { index: true, element: _jsx(QuanLyCuaHang, {}) }), _jsx(Route, { path: "cuahang", element: _jsx(QuanLyCuaHang, {}) }), _jsx(Route, { path: "danh-muc", element: _jsx(QuanLyDanhMuc, {}) }), _jsx(Route, { path: "mon-kem", element: _jsx(QuanLyMonKem, {}) }), _jsx(Route, { path: "mon-an", element: _jsx(QuanLyThucDon, {}) }), _jsx(Route, { path: "mon-an/them", element: _jsx(ThemMonAn, {}) }), _jsx(Route, { path: "nhan-su", element: _jsx(QuanLyNhanSu, {}) })] }), _jsx(Route, { path: "*", element: _jsx(Navigate, { to: "/quanlydoanhnghiep", replace: true }) })] }));
}
