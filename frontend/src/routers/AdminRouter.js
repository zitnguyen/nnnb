import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Routes, Route, Navigate } from "react-router-dom";
import Baoveduongdan from "@/components/chung/bao-ve-duong-dan";
import { SearchProvider } from "@/contexts/SearchContext";
import BoCucQuanTri from "@/layouts/admin/bo-cuc-quan-tri";
import QuanLyDanhMuc from "@/pages/danhmuc/quan-ly-danh-muc";
import ThemDanhMuc from "@/pages/danhmuc/them-danh-muc";
import QuanLyThucDon from "@/pages/thucdon/quan-ly-thuc-don";
import ThemMonAn from "@/pages/thucdon/them-mon-an";
import QuanLyNhanVien from "@/pages/nhanvien/quan-ly-nhan-vien";
import QuanLyDonHang from "@/pages/donhang/quan-ly-don-hang";
import ChiTietDonHang from "@/pages/donhang/[id]/chi-tiet-don-hang";
import QuanLyBanAn from "@/pages/quanlybanan/quan-ly-ban-an";
import ThongKe from "@/pages/thongke/thong-ke";
import NhatKyHoatDong from "@/pages/nhanvien/nhatkyhoatdong/nhat-ky-hoat-dong";
import LinkQrDatMon from "@/pages/admin/link-qr-dat-mon";
export default function AdminRouter() {
    return (_jsx(Routes, { children: _jsxs(Route, { element: _jsx(Baoveduongdan, { allowedRoles: [1, 4, 6], children: _jsx(SearchProvider, { children: _jsx(BoCucQuanTri, {}) }) }), children: [_jsx(Route, { index: true, element: _jsx(Navigate, { to: "don-hang", replace: true }) }), _jsx(Route, { path: "don-hang", element: _jsx(QuanLyDonHang, {}) }), _jsx(Route, { path: "don-hang/:id", element: _jsx(ChiTietDonHang, {}) }), _jsx(Route, { path: "quanlybanan", element: _jsx(QuanLyBanAn, {}) }), _jsx(Route, { path: "link-dat-mon", element: _jsx(LinkQrDatMon, {}) }), _jsx(Route, { path: "quanlydanhmuc", element: _jsx(QuanLyDanhMuc, {}) }), _jsx(Route, { path: "quanlydanhmuc/themDanhMuc", element: _jsx(ThemDanhMuc, {}) }), _jsx(Route, { path: "quanlydanhmuc/suaDanhMuc", element: _jsx(ThemDanhMuc, {}) }), _jsx(Route, { path: "menu", element: _jsx(QuanLyThucDon, {}) }), _jsx(Route, { path: "mon-an/them", element: _jsx(ThemMonAn, {}) }), _jsx(Route, { path: "staff", element: _jsx(QuanLyNhanVien, {}) }), _jsx(Route, { path: "staff/activityLog", element: _jsx(NhatKyHoatDong, {}) }), _jsx(Route, { path: "thongke", element: _jsx(ThongKe, {}) })] }) }));
}
