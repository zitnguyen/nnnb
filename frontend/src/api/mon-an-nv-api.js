import http from "@/config/axios";
// Helper parse an toàn
function unwrap(res, fallback) {
    return (res?.data?.data ?? res?.data?.du_lieu ?? res?.data ?? fallback);
}
export async function layDanhSachMonAnNV(params) {
    const res = await http.get("/mon-an-nv/get-danh-sach", { params });
    // API returns { data: { data: [...], total, ... } }
    // Component expects this nested structure
    return res.data;
}
export async function layMonAnNVTheoId(id_mon_an) {
    const res = await http.get("/mon-an-nv/get-chi-tiet", {
        params: { id: id_mon_an },
    });
    return unwrap(res);
}
export async function capNhatTrangThaiMonNV(id_mon_an, kha_dung) {
    const res = await http.put("/mon-an-nv/put-cap-nhat-trang-thai", { kha_dung }, { params: { id: id_mon_an } });
    // BE trả lại { data: mon } sau cập nhật → cập nhật state ngay, tránh trống dữ liệu
    return unwrap(res);
}
const monAnNvApi = {
    layDanhSachMonAnNV,
    layMonAnNVTheoId,
    capNhatTrangThaiMonNV,
};
export default monAnNvApi;
