import http from "@/config/axios";
/** Danh sách đơn chưa thanh toán cho NV */
export function nvLayDanhSachDon(params) {
    // BE: /don-hang-nv/get-danh-sach
    return http.get(`/don-hang-nv/get-danh-sach`, { params });
}
/** Cập nhật trạng thái nhiều chi tiết món (NV) */
export function nvCapNhatTrangThaiNhieuMon(data) {
    // BE: /don-hang-nv/put-cap-nhat-trang-thai
    return http.put(`/don-hang-nv/put-cap-nhat-trang-thai`, data);
}
export default {
    nvLayDanhSachDon,
    nvCapNhatTrangThaiNhieuMon,
};
