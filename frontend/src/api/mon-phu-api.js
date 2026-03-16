import http from "@/config/axios";
export async function layDanhSachMonPhu(params = {}) {
    const res = await http.get("/get-mon-phu", {
        params: {
            perPage: params.perPage ?? 10,
            ...(params.search ? { search: params.search } : {}),
            ...(params.id_doanh_nghiep
                ? { id_doanh_nghiep: params.id_doanh_nghiep }
                : {}),
            ...(typeof params.active !== "undefined"
                ? { active: params.active }
                : {}),
            page: params.page ?? 1,
        },
    });
    return res.data;
}
export async function layMonPhuTheoId(id) {
    const res = await http.get(`/get-mon-phu-chi-tiet/${id}`);
    return res.data;
}
export async function taoMonPhu(data) {
    const res = await http.post("/post-mon-phu", data);
    return res.data;
}
export async function capNhatMonPhu(id, data) {
    const res = await http.put(`/put-mon-phu-cap-nhat/${id}`, data);
    return res.data;
}
export async function xoaMonPhu(id, opts) {
    const res = await http.delete(`/delete-mon-phu/${id}`, {
        params: {
            ...(typeof opts?.force !== "undefined"
                ? { force: opts.force ? 1 : 0 }
                : {}),
        },
    });
    return res.data;
}
export default {
    layDanhSachMonPhu,
    layMonPhuTheoId,
    taoMonPhu,
    capNhatMonPhu,
    xoaMonPhu,
};
