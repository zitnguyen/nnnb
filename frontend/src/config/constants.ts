/**
 * Giá trị mặc định khi chưa chọn cửa hàng (đăng nhập / localStorage chưa có id_cua_hang).
 * Chỉ dùng làm fallback; ưu tiên user?.id_cua_hang và localStorage.getItem("id_cua_hang").
 * Triển khai nhiều cửa hàng: đổi tại đây hoặc dùng env.
 */
export const DEFAULT_ID_CUA_HANG = 1;
