import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Routes, Route } from "react-router-dom";
import Baoveduongdan from "@/components/chung/bao-ve-duong-dan";
import { SearchProvider } from "@/contexts/SearchContext";
import BoCucNhanVien from "@/layouts/nhanvien/bo-cuc-nhan-vien";
import ThucDonNhanVien from "@/pages/nhanvienmobile/thuc-don-nhan-vien";
import DonHangNhanVien from "@/pages/nhanvienmobile/donhang/don-hang-nhan-vien";
import ChiTietDonHangNhanVien from "@/pages/nhanvienmobile/donhang/[id]/chi-tiet-don-hang-nhan-vien";
import ChiTietNhanVien from "@/pages/nhanvienmobile/chi-tiet-nhan-vien";
import BanAnPage from "@/pages/nhanvien/ban-an";
import ManHinhThanhToan from "@/pages/thungan/man-hinh-thanh-toan";
export function NVRouter() {
    return (_jsx(Routes, { children: _jsxs(Route, { element: _jsx(Baoveduongdan, { allowedRoles: [2], children: _jsx(SearchProvider, { children: _jsx(BoCucNhanVien, {}) }) }), children: [_jsx(Route, { index: true, element: _jsx(ThucDonNhanVien, {}) }), _jsx(Route, { path: "menu", element: _jsx(ThucDonNhanVien, {}) }), _jsx(Route, { path: "menu/chitiet/:id", element: _jsx(ChiTietNhanVien, {}) }), _jsx(Route, { path: "don-hang", element: _jsx(DonHangNhanVien, {}) }), _jsx(Route, { path: "don-hang/:id", element: _jsx(ChiTietDonHangNhanVien, {}) }), _jsx(Route, { path: "ban-an", element: _jsx(BanAnPage, {}) })] }) }));
}
/* ===== Thu ngân ===== */
export function TNRouter() {
    return (_jsx(Baoveduongdan, { allowedRoles: [3], children: _jsx(SearchProvider, { children: _jsx(ManHinhThanhToan, {}) }) }));
}
