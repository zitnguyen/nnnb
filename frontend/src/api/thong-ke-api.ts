import http from "@/config/axios";

/** Nếu BE luôn trả { status, message, data } thì dùng khung này */
export interface GoiApi<T = any> {
  status?: string;
  message?: string;
  data?: T;
}

/** ====== Thống kê / Báo cáo ====== */

/** GET /thong-ke/get-tong-so-mon-an */
export async function layTongSoMonAn(idCuaHang?: number) {
  const res = await http.get<GoiApi>(`/thong-ke/get-tong-so-mon-an`, {
    params: { id_cua_hang: idCuaHang },
  });
  return res.data;
}

/** GET /thong-ke/get-tong-so-doanh-thu */
export async function layTongDoanhThu(idCuaHang?: number) {
  const res = await http.get<GoiApi>(`/thong-ke/get-tong-so-doanh-thu`, {
    params: { id_cua_hang: idCuaHang },
  });
  return res.data;
}

/** GET /thong-ke/get-tong-so-don-hang */
export async function layTongSoDonHang(idCuaHang?: number) {
  const res = await http.get<GoiApi>(`/thong-ke/get-tong-so-don-hang`, {
    params: { id_cua_hang: idCuaHang },
  });
  return res.data;
}

/** GET /thong-ke/get-tong-so-nhan-vien */
export async function layTongSoNhanVien(idCuaHang?: number) {
  const res = await http.get<GoiApi>(`/thong-ke/get-tong-so-nhan-vien`, {
    params: { id_cua_hang: idCuaHang },
  });
  return res.data;
}

/** GET /thong-ke/get-mon-an-thinh-hanh */
export async function layMonAnThinhHanh(idCuaHang?: number) {
  const res = await http.get<GoiApi>(`/thong-ke/get-mon-an-thinh-hanh`, {
    params: { id_cua_hang: idCuaHang },
  });
  return res.data;
}

/** GET /thong-ke/get-doanh-thu-hang-thang?year=YYYY&category=ID&id_cua_hang=ID */
export async function layDoanhThuHangThang(
  year: string,
  idDanhMuc?: number,
  idCuaHang?: number,
) {
  const res = await http.get<GoiApi>(`/thong-ke/get-doanh-thu-hang-thang`, {
    params: { year, category: idDanhMuc, id_cua_hang: idCuaHang },
  });
  return res.data;
}

/** GET /thong-ke/get-danh-sach-nam */
export async function layDanhSachNam(idCuaHang?: number) {
  const res = await http.get<GoiApi<string[]>>(`/thong-ke/get-danh-sach-nam`, {
    params: { id_cua_hang: idCuaHang },
  });
  return res.data;
}

/** Danh mục phục vụ filter biểu đồ (khớp BE: GET /get-danh-muc) */
export async function layTatCaDanhMuc() {
  const res = await http.get<GoiApi>(`/get-danh-muc`);
  return res.data;
}

// ============ TAX (THUẾ) ============

/** GET /thong-ke/get-tong-thu */
export async function layTongThu(idCuaHang?: number) {
  const res = await http.get<GoiApi>(`/thong-ke/get-tong-thu`, {
    params: { id_cua_hang: idCuaHang },
  });
  return res.data;
}

/** GET /thong-ke/get-thu-hang-thang?year=YYYY&category=ID&id_cua_hang=ID */
export async function layThuHangThang(
  year: string,
  idDanhMuc?: number,
  idCuaHang?: number,
) {
  const res = await http.get<GoiApi>(`/thong-ke/get-thu-hang-thang`, {
    params: { year, category: idDanhMuc, id_cua_hang: idCuaHang },
  });
  return res.data;
}

// ============ SURPLUS MONEY (SỐ TIỀN THỪA) ============

/** GET /thong-ke/get-tong-tien-thua */
export async function layTongTienThua(idCuaHang?: number) {
  const res = await http.get<GoiApi>(`/thong-ke/get-tong-tien-thua`, {
    params: { id_cua_hang: idCuaHang },
  });
  return res.data;
}

/** GET /thong-ke/get-tien-thua-hang-thang?year=YYYY&category=ID&id_cua_hang=ID */
export async function layTienThuaHangThang(
  year: string,
  idDanhMuc?: number,
  idCuaHang?: number,
) {
  const res = await http.get<GoiApi>(`/thong-ke/get-tien-thua-hang-thang`, {
    params: { year, category: idDanhMuc, id_cua_hang: idCuaHang },
  });
  return res.data;
}

// ============ DATE RANGE REPORT ============

/** GET /thong-ke/get-bao-cao-khoang-thoi?from_date=YYYY-MM-DD&to_date=YYYY-MM-DD&period=daily|monthly&id_cua_hang= */
export async function layBaoCaoKhoangThoi(
  fromDate: string,
  toDate: string,
  period: string = "daily",
  idCuaHang?: number,
) {
  const res = await http.get<GoiApi>(`/thong-ke/get-bao-cao-khoang-thoi`, {
    params: { from_date: fromDate, to_date: toDate, period, id_cua_hang: idCuaHang },
  });
  return res.data;
}

const thongKeApi = {
  layTongSoMonAn,
  layTongDoanhThu,
  layTongSoDonHang,
  layTongSoNhanVien,
  layMonAnThinhHanh,
  layDoanhThuHangThang,
  layDanhSachNam,
  layTatCaDanhMuc,
  layTongThu,
  layThuHangThang,
  layTongTienThua,
  layTienThuaHangThang,
  layBaoCaoKhoangThoi,
};

export default thongKeApi;
