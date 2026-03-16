import http from "@/config/axios";
/** Unwrap mảng danh mục từ nhiều kiểu cấu trúc khác nhau */
function unwrapList(payload) {
    if (!payload)
        return [];
    // Các format thường gặp của bạn
    if (Array.isArray(payload))
        return payload;
    if (Array.isArray(payload.data?.data))
        return payload.data.data; // paginator: {data:{data:[...]}}
    if (Array.isArray(payload.data))
        return payload.data; // {data:[...]}
    if (Array.isArray(payload.du_lieu))
        return payload.du_lieu; // {du_lieu:[...]}
    if (Array.isArray(payload.items))
        return payload.items; // {items:[...]}
    return [];
}
/** Lấy tất cả danh mục (có thể thêm params) */
export async function layTatCaDanhMuc(params) {
    const res = await http.get("/get-danh-muc", { params });
    const list = unwrapList(res.data);
    return { raw: res.data, list };
}
/** Lấy danh mục theo ID */
export async function layDanhMucTheoId(id) {
    const res = await http.get(`/get-danh-muc/${id}`);
    return res.data;
}
export async function taoDanhMuc(data) {
    const res = await http.post("/post-danh-muc", data);
    return res.data;
}
export async function capNhatDanhMuc(id, data) {
    const res = await http.put(`/put-danh-muc/${id}`, data);
    return res.data;
}
export async function xoaDanhMuc(id) {
    const res = await http.delete(`/delete-danh-muc/${id}`);
    return res.data;
}
/** Tìm kiếm danh mục */
export async function timKiemDanhMuc(keyword, extra) {
    const res = await http.get("/get-danh-muc-tim-kiem", {
        params: { q: keyword, keyword, ...(extra || {}) },
    });
    const list = unwrapList(res.data);
    return { raw: res.data, list };
}
const danhMucApi = {
    layTatCaDanhMuc,
    layDanhMucTheoId,
    taoDanhMuc,
    capNhatDanhMuc,
    xoaDanhMuc,
    timKiemDanhMuc,
};
export default danhMucApi;
