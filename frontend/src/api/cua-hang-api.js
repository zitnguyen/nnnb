import http from "@/config/axios";
/* ======== HÀM TIẾNG VIỆT ======== */
// GET /get-cua-hang (back-compat: trả về mảng đơn giản)
export async function layTatCaCuaHang() {
    const res = await http.get("/get-cua-hang", { params: { perPage: 200 } });
    const items = res?.data?.data?.data ?? res?.data?.data ?? [];
    return { data: items };
}
// Phiên bản có phân trang đầy đủ
export function layTatCaCuaHangPhanTrang(params) {
    return http.get("/get-cua-hang", {
        params: { perPage: params?.perPage ?? 50, search: params?.search ?? "" },
    });
}
// GET /get-cua-hang-chi-tiet/{id_cua_hang}
export function layCuaHangTheoId(id_cua_hang) {
    return http.get(`/get-cua-hang-chi-tiet/${id_cua_hang}`);
}
export function taoCuaHang(payload) {
    return http.post("/post-cua-hang", payload);
}
export function capNhatCuaHang(id_cua_hang, payload) {
    return http.put(`/put-cua-hang-cap-nhat/${id_cua_hang}`, payload);
}
// DELETE /delete-cua-hang/{id_cua_hang}
export function xoaCuaHang(id_cua_hang) {
    return http.delete(`/delete-cua-hang/${id_cua_hang}`);
}
const cuaHangApi = {
    layTatCaCuaHang,
    layTatCaCuaHangPhanTrang,
    layCuaHangTheoId,
    taoCuaHang,
    capNhatCuaHang,
    xoaCuaHang,
};
export default cuaHangApi;
