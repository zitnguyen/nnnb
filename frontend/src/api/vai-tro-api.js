import http from "@/config/axios";
// GET /get-vai-tro
export function layTatCaVaiTro() {
    return http.get("/get-vai-tro");
}
/* BE chưa có /get-vai-tro/{id}, nên tạm bỏ hàm layVaiTroTheoId
   hoặc để sau khi bổ sung route mới */
const vaiTroApi = {
    layTatCaVaiTro,
};
export default vaiTroApi;
