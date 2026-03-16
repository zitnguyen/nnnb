import http from "@/config/axios";
export async function layTatCaDoanhNghiep(params = {}) {
    const res = await http.get("/get-doanh-nghiep", {
        params: {
            perPage: params.perPage ?? 10,
            page: params.page ?? 1,
            ...(params.search ? { search: params.search } : {}),
        },
    });
    return res.data;
}
export async function layDoanhNghiepTheoId(id_doanh_nghiep) {
    const res = await http.get(`/get-doanh-nghiep-chi-tiet/${id_doanh_nghiep}`);
    return res.data;
}
export async function taoDoanhNghiep(data) {
    const res = await http.post("/post-doanh-nghiep", data);
    return res.data;
}
export async function capNhatDoanhNghiep(id_doanh_nghiep, data) {
    const res = await http.put(`/put-doanh-nghiep-cap-nhat/${id_doanh_nghiep}`, data);
    return res.data;
}
export async function xoaDoanhNghiep(id_doanh_nghiep) {
    const res = await http.delete(`/delete-doanh-nghiep/${id_doanh_nghiep}`);
    return res.data;
}
export async function timKiemDoanhNghiep(q, params = {}) {
    const res = await http.get("/get-doanh-nghiep-tim-kiem", {
        params: { q, perPage: params.perPage ?? 10 },
    });
    return res.data;
}
// Helper: Lấy id doanh nghiệp đầu tiên (tiện cho các trang cần định danh DN của user)
export async function layIdDoanhNghiepDauTien() {
    try {
        const resp = await layTatCaDoanhNghiep({ perPage: 1 });
        const p = (resp?.data || resp?.du_lieu);
        const first = p?.data?.[0];
        return first?.id_doanh_nghiep ?? null;
    }
    catch {
        return null;
    }
}
export default {
    layTatCaDoanhNghiep,
    layDoanhNghiepTheoId,
    taoDoanhNghiep,
    capNhatDoanhNghiep,
    xoaDoanhNghiep,
    timKiemDoanhNghiep,
    layIdDoanhNghiepDauTien,
};
