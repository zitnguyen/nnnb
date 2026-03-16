import http from "@/config/axios";
/** Tạo QR cơ bản (text → QR) */
export function taoQRCoban(data) {
    return http.post("/get-tao-qr", { data });
}
/** Tạo QR thanh toán */
export function taoQRThanhToan(data) {
    return http.post("/post-tao-qr-thanh-toan", data);
}
/** Lấy danh sách ngân hàng hỗ trợ */
export function layDanhSachNganHang() {
    return http.get("/get-ngan-hang-ho-tro");
}
const maQrApi = {
    taoQRCoban,
    taoQRThanhToan,
    layDanhSachNganHang,
};
export default maQrApi;
