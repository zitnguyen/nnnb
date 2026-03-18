/* eslint-disable @typescript-eslint/no-explicit-any */
import http from "@/config/axios";
import { nvCapNhatTrangThaiNhieuMon } from "./don-hang-nv-api";
/* ======== HÀM TIẾNG VIỆT (đã đổi endpoint) ======== */
// 0) Giỏ hàng theo bàn (nếu có dùng)
export function layGioHangTheoBan(id_ban_an) {
    return http.get(`/get-gio-hang/${id_ban_an}`);
}
// 1) Đơn theo cửa hàng
export function layDonTheoCuaHang(storeId) {
    return http.get(`/get-danh-sach-don-hang-cua-hang/${storeId}`);
}
// 2) Đặt đơn
export async function datDon(orderData) {
    const res = await http.post(`/post-dat-hang`, orderData);
    return res.data;
}
export function layTrangThaiMon(orderId) {
    return http.get(`/get-trang-thai-mon-an/${orderId}`);
}
// 4) Cập nhật trạng thái *món ăn* (khả dụng…)
export function capNhatTrangThaiMon(orderItemId, payload) {
    return http.put(`/put-mon-an-cap-nhat-trang-thai/${orderItemId}`, payload);
}
// 5) Lấy đơn theo bàn
export function layDonTheoBan(tableId) {
    return http.get(`/get-don-hang-theo-ban/${tableId}`);
}
// 6) Chi tiết đơn theo id
export function layChiTietDon(orderId) {
    return http.get(`/get-don-hang/${orderId}`);
}
// Hàm chuẩn hoá: luôn trả về object đơn hàng (hoặc null) bất kể BE dùng khoá nào
export async function layChiTietDonNormalized(orderId) {
    const res = await http.get(`/get-don-hang/${orderId}`);
    const root = res?.data ?? null;
    const order = root?.data?.data ??
        root?.data?.du_lieu ??
        root?.data ??
        root?.du_lieu ??
        root?.order ??
        null;
    return order ?? null;
}
// 7) Cập nhật trạng thái thanh toán
export function capNhatTrangThaiThanhToan(orderId, status, paymentData) {
    return http.put(`/put-don-hang-cap-nhat-thanh-toan/${orderId}`, {
        trang_thai_thanh_toan: status,
        ...paymentData,
    });
}
// 8) Cập nhật trạng thái đơn (đang chế biến/đã phục vụ…)
export function capNhatTrangThaiDon(id, displayStatus) {
    const status_code = mapHienThiSangMa(displayStatus);
    return http.put(`/put-don-hang-cap-nhat-trang-thai/${id}`, {
        status_code,
        status_text: displayStatus,
    });
}
// 9) Cập nhật items của đơn (số lượng, ghi chú…)
export function capNhatDon(orderId, data) {
    return http.put(`/put-don-hang-cap-nhat-items/${orderId}`, data);
}
// 9b) Khách hàng gọi thanh toán tại bàn (không cần đăng nhập)
export async function goiThanhToanKhach(id_don_hang, id_ban_an) {
    const res = await http.put(`/put-khach-goi-thanh-toan/${id_don_hang}`, {
        id_ban_an: id_ban_an,
    });
    return res.data;
}
// 10) Đơn chưa thanh toán (theo cửa hàng, tuỳ chọn theo bàn)
export async function layDonChuaThanhToan(id_cua_hang, id_ban_an) {
    const res = await http.get(`/get-don-hang-chua-thanh-toan`, {
        params: { id_cua_hang, id_ban_an },
    });
    return res.data;
}
// 10b) Kiểm tra hết hạn QR theo id_don_hang
export async function kiemTraHetHanQr(id_don_hang) {
    const res = await http.get(`/get-check-qr-expiry/${id_don_hang}`);
    return res.data;
}
export function luuHoaDonTam(payload) {
    return http.post("/post-hoa-don-tam", payload);
}
// 11) Xóa món khỏi đơn hàng
export function xoaMon(idChiTiet) {
    // Thử đường dẫn này:
    return http.delete(`/delete-chi-tiet-don-hang/${idChiTiet}`);
}
// 12) Cập nhật số lượng món ăn
export function capNhatSoLuong(idChiTiet, soLuong) {
    // ⚠️ Lưu ý: Đường dẫn API này cũng cần khớp với Backend
    return http.put(`/put-cap-nhat-so-luong/${idChiTiet}`, {
        so_luong: soLuong
    });
}
/* helper */
function mapHienThiSangMa(s) {
    switch (s) {
        case "Chờ chế biến":
        case "Cho":
            return 1;
        case "Đang chế biến":
            return 3;
        case "Đã phục vụ":
            return 4;
        case "Đã huỷ món":
        case "Đã hủy món":
            return 5;
        default:
            return 0;
    }
}
export function nvLayDanhSachDon(params) {
    return http.get("/don-hang-nv/get-danh-sach", { params });
}
export function nvCapNhatTrangThaiDon(data) {
    return http.put("/don-hang-nv/put-cap-nhat-trang-thai", data);
}
export function huyDon(idDonHang, lyDo) {
    return http.put(`/put-huy-don-hang/${idDonHang}`, {
        li_do_huy: lyDo
    });
}
const orderApi = {
    layGioHangTheoBan,
    layDonTheoCuaHang,
    datDon,
    luuHoaDonTam,
    layTrangThaiMon,
    capNhatTrangThaiMon,
    layDonTheoBan,
    layChiTietDon,
    layChiTietDonNormalized,
    capNhatTrangThaiThanhToan,
    capNhatTrangThaiDon,
    capNhatDon,
    layDonChuaThanhToan,
    kiemTraHetHanQr,
    nvLayDanhSachDon,
    nvCapNhatTrangThaiNhieuMon,
    xoaMon,
    capNhatSoLuong,
    huyDon,
};
export default orderApi;
