import { useAuth } from "../../contexts/AuthProvider";
import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { AxiosError } from "axios";
import { xoaDanhMuc, layTatCaDanhMuc } from "../../api/danh-muc-api";
import type { DanhMucDto } from "../../api/danh-muc-api";
import { enqueueSnackbar } from "notistack";
import { TablePagination, IconButton, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Button } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { useSearch } from "../../contexts/SearchContext";
import { useDebounce } from "use-debounce";
import AddButton from "../../components/admin/nut-them";

export default function QuanLyDanhMuc() {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [categories, setCategories] = useState<DanhMucDto[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [openConfirm, setOpenConfirm] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [selectedName, setSelectedName] = useState("");
  const location = useLocation();

  const { user } = useAuth();
  const id_cua_hang1 = user?.id_cua_hang ?? 1;
  const isDoanhNghiep = user?.id_vai_tro === 4;
  // Thêm xác định role và store
  const role = Number(user?.id_vai_tro ?? 0);
  const storeId = Number(user?.id_cua_hang ?? 0);
  const isStoreManager = role === 2;

  const navigate = useNavigate();
  const { searchQuery } = useSearch();
  const [debouncedSearch] = useDebounce(searchQuery.trim(), 300);

  // Kiểm tra role doanh nghiệp (id_vai_tro === 4)
  // Đã khai báo ở trên

  // Sau khi thêm/sửa danh mục, refetch từ API để hiển thị đúng theo DB
  useEffect(() => {
    if (location.state?.newCategory) {
      loadFilteredCategories();
      navigate(location.pathname, { replace: true }); // Xoá state để tránh refetch lại khi F5
    }
  }, [location.state?.newCategory]);
  // tách hàm load để có thể gọi lại khi menu thay đổi
  const loadFilteredCategories = useCallback(async () => {
    try {
      setLoading(true);
      let list: DanhMucDto[] = [];

      if (debouncedSearch) {
        const { list: result } = await layTatCaDanhMuc({
          keyword: debouncedSearch,
          q: debouncedSearch,
        });
        list = result as DanhMucDto[];
      } else {
        const { list: result } = await layTatCaDanhMuc();
        list = result as DanhMucDto[];
      }

      // Hiển thị tất cả danh mục từ API (không lọc theo danh mục đang dùng),
      // để danh mục mới tạo (chưa có món) vẫn hiện trong list.
      const sorted = list.sort((a: any, b: any) => {
        const da = new Date(
          a.updated_at || a.ngay_cap_nhat || a.created_at || a.ngay_tao || "1970-01-01"
        ).getTime();
        const db = new Date(
          b.updated_at || b.ngay_cap_nhat || b.created_at || b.ngay_tao || "1970-01-01"
        ).getTime();
        return db - da;
      });

      setCategories(sorted);
    } catch (err) {
      console.error("Lỗi khi tải danh mục:", err);
      setCategories([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, isStoreManager, storeId]);

  // reset trang khi đổi search
  useEffect(() => {
    setPage(0);
  }, [debouncedSearch]);

  // load lần đầu và khi thay đổi điều kiện
  useEffect(() => {
    loadFilteredCategories();
  }, [loadFilteredCategories]);

  // lắng nghe khi menu (món ăn) thay đổi để reload danh mục
  useEffect(() => {
    const handler = () => loadFilteredCategories();
    const storageHandler = (e: StorageEvent) => {
      if (e.key === "menuChanged") handler();
    };
    window.addEventListener("menu:changed", handler as EventListener);
    window.addEventListener("storage", storageHandler);
    return () => {
      window.removeEventListener("menu:changed", handler as EventListener);
      window.removeEventListener("storage", storageHandler);
    };
  }, [loadFilteredCategories]);

  // Lọc client-side theo từ khoá (nếu có)
  const filteredCategories = useMemo(() => {
    const q = debouncedSearch.toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        c.ten_danh_muc?.toLowerCase().includes(q) ||
        c.mo_ta?.toLowerCase().includes(q)
    );
  }, [categories, debouncedSearch]);

  const paginatedCategories = useMemo(() => {
    const start = page * rowsPerPage;
    const end = start + rowsPerPage;
    return filteredCategories.slice(start, end);
  }, [filteredCategories, page, rowsPerPage]);

  const handleDeleteClick = (id: number, ten: string) => {
    setSelectedId(id);
    setSelectedName(ten);
    setOpenConfirm(true);
  };

  // Hàm xác nhận xoá danh mục, sử dụng API xoaDanhMuc
  const handleConfirmDelete = async () => {
    if (!selectedId) return;
    try {
      await xoaDanhMuc(selectedId);
      enqueueSnackbar("Xoá danh mục thành công!", { variant: "success" });
      setCategories((prev) =>
        prev.filter((item) => item.id_danh_muc !== selectedId)
      );
    } catch (error: unknown) {
      const axiosError = error as AxiosError;
      console.error(
        "❌ Đã xảy ra lỗi khi xoá danh mục:",
        axiosError.response?.data || axiosError.message
      );
      enqueueSnackbar("Không thể xoá danh mục. Vui lòng thử lại!", {
        variant: "error",
      });
    }
    setOpenConfirm(false);
    setSelectedId(null);
    setSelectedName("");
  };

  return (
    <div className="flex min-h-screen bg-white">
      <div className="flex-1 flex flex-col">
        <main className="flex-1 p-6 w-full max-w-[1200px] mx-auto">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">Quản lý danh mục</h2>
            <AddButton
              onClick={() => navigate("/admin/quanlydanhmuc/themDanhMuc")}
            />
          </div>

          <div className="border border-gray-200 rounded-xl overflow-hidden shadow-md">
            <div className="overflow-x-auto">
              <table
                className="w-full table-fixed text-gray-800 text-[15px] md:text-base"
              >
                <thead className="bg-gray-100 sticky top-0 z-10">
                  <tr>
                    <th className="w-16 px-5 py-3 font-semibold text-gray-700 text-center">
                      STT
                    </th>
                    <th className="w-36 px-5 py-3 font-semibold text-gray-700 text-left">
                      Mã Danh Mục
                    </th>
                    <th className="w-[28%] px-5 py-3 font-semibold text-gray-700 text-left">
                      Tên Danh Mục
                    </th>
                    <th className="w-[48%] px-5 py-3 font-semibold text-gray-700 text-left">
                      Mô tả
                    </th>
                    <th className="w-28 px-5 py-3 font-semibold text-gray-700 text-center">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-5 py-6 text-center text-gray-500"
                      >
                        Đang tải dữ liệu...
                      </td>
                    </tr>
                  ) : paginatedCategories.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-5 py-6 text-center text-gray-500"
                      >
                        Không có danh mục phù hợp
                      </td>
                    </tr>
                  ) : (
                    paginatedCategories.map((item, index) => (
                      <tr
                        key={item.id_danh_muc}
                        className="even:bg-gray-50 hover:bg-gray-100 transition-colors border-t border-gray-200"
                      >
                        <td className="px-5 py-3 text-center align-top">
                          {page * rowsPerPage + index + 1}
                        </td>
                        <td className="px-5 py-3 font-semibold align-top">
                          {item.id_danh_muc}
                        </td>
                        <td className="px-5 py-3 align-top">
                          {item.ten_danh_muc}
                        </td>
                        <td className="px-5 py-3 align-top whitespace-normal break-words">
                          {item.mo_ta}
                        </td>
                        <td className="px-5 py-3 align-top text-center">
                          <IconButton
                            size="small"
                            color="primary"
                            title="Sửa"
                            onClick={() =>
                              navigate("/admin/quanlydanhmuc/suaDanhMuc", {
                                state: { category: item },
                              })
                            }
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            size="small"
                            color="error"
                            title="Xóa"
                            onClick={() =>
                              handleDeleteClick(
                                item.id_danh_muc,
                                item.ten_danh_muc ?? ""
                              )
                            }
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Dialog xác nhận xóa */}
          <Dialog open={openConfirm} onClose={() => setOpenConfirm(false)}>
            <DialogTitle>Xác nhận xóa</DialogTitle>
            <DialogContent>
              <DialogContentText>
                Bạn có chắc muốn xóa danh mục &quot;{selectedName}&quot;? Hành động này không thể hoàn tác.
              </DialogContentText>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setOpenConfirm(false)}>Hủy</Button>
              <Button onClick={handleConfirmDelete} color="error" variant="contained">
                Xóa
              </Button>
            </DialogActions>
          </Dialog>

          {/* Phân trang */}
          <div className="flex justify-end mt-4">
            <TablePagination
              component="div"
              count={filteredCategories.length}
              page={page}
              onPageChange={(_, newPage) => setPage(newPage)}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(event) => {
                setRowsPerPage(parseInt(event.target.value, 10));
                setPage(0);
              }}
              rowsPerPageOptions={[5, 10, 20, 50]}
              labelRowsPerPage="Số dòng mỗi trang"
              showFirstButton
              showLastButton
              sx={{
                ".MuiTablePagination-toolbar": {
                  minHeight: 56,
                  gap: 1,
                },
                ".MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows":
                  { fontSize: 14 },
              }}
            />
          </div>
        </main>
      </div>
    </div>
  );
}
