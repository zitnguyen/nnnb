/* eslint-disable @typescript-eslint/no-explicit-any */
import http from "@/config/axios";
/* ================== API khớp route mới ================== */
// GET /get-staff
export function layTatCaNhanVien() {
    return http.get("/get-staff");
}
// GET /get-staff-theo-id/{id}
export function layNhanVienTheoId(id) {
    return http.get(`/get-staff-theo-id/${id}`);
}
// POST /post-staff-tao-nhan-vien-moi
export function taoNhanVien(data) {
    return http.post("/post-staff-tao-nhan-vien-moi", data);
}
// PUT /put-staff/{id}
export function capNhatNhanVien(id, data) {
    return http.put(`/put-staff/${id}`, data);
}
// DELETE /delete-staff/{id}
export function xoaNhanVien(id) {
    return http.delete(`/delete-staff/${id}`);
}
// PATCH /patch-staff-cap-nhat-trang-thai/{id}
export function capNhatTrangThaiNhanVien(id, data) {
    return http.patch(`/patch-staff-cap-nhat-trang-thai/${id}`, data);
}
// PUT /put-staff-doi-mat-khau/{id}
export function doiMatKhauNhanVien(id, data) {
    return http.put(`/put-staff-doi-mat-khau/${id}`, data);
}
/** Tìm kiếm/Lọc (BE có 2 route, tuỳ trang FE dùng hàm nào) */
// GET /get-staff-loc?keyword=...
export function locNhanVien(params) {
    return http.get("/get-staff-loc", { params });
}
// GET /get-nhan-vien-tim-kiem?keyword=...
export function timKiemNhanVien(keyword) {
    const params = keyword ? { keyword } : {};
    return http.get("/get-nhan-vien-tim-kiem", { params });
}
export function layTatCaNhatKyHoatDong() {
    return http.get("/get-staff-nhat-ky");
}
export function locNhatKyHoatDong(params) {
    return http.get("/get-staff-nhat-ky-loc", { params });
}
const nhanVienApi = {
    layTatCaNhanVien,
    layNhanVienTheoId,
    taoNhanVien,
    capNhatNhanVien,
    xoaNhanVien,
    capNhatTrangThaiNhanVien,
    doiMatKhauNhanVien,
    locNhanVien,
    timKiemNhanVien,
    layTatCaNhatKyHoatDong,
    locNhatKyHoatDong,
};
export default nhanVienApi;
