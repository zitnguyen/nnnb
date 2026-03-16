<?php

namespace App\Http\Controllers;

use App\Http\Controllers\NhatKyHoatDongController;
use App\Models\TaiKhoan;
use App\Models\CuaHang;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Auth;
use App\Models\User;

class NhanVienController extends Controller
{
    /**
     * Helper method để lấy user từ session hoặc cookie
     */
    private function getCurrentUser(Request $request)
    {
        // Thử lấy từ Auth session trước
        $user = Auth::user();
        
        // Nếu không có, thử lấy từ cookie
        if (!$user) {
            $userSessionCookie = $request->cookie('user_session');
            if ($userSessionCookie) {
                $user = User::find($userSessionCookie);
                if ($user) {
                    Auth::login($user);
                }
            }
        }
        
        return $user;
    }

    public function laynhanvientheoid(Request $request, $id): JsonResponse
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser($request);
            
            if (!$user) {
                return response()->json([
                    'error' => true,
                    'message' => 'Người dùng chưa đăng nhập'
                ], 401);
            }

            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.'
                ], 403);
            }

            $taiKhoan = TaiKhoan::find($id);
            if (!$taiKhoan) {
                return response()->json(['error' => true, 'message' => 'Employee not found'], 404);
            }

            // Kiểm tra authorization: nhân viên phải thuộc doanh nghiệp của user
            if ($taiKhoan->id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Bạn không có quyền truy cập thông tin nhân viên của doanh nghiệp khác'
                ], 403);
            }

        return response()->json([
            'id' => $taiKhoan->id_tai_khoan,
            'ho_ten' => $taiKhoan->ho_ten,
            'sdt' => $taiKhoan->sdt,
            'email' => $taiKhoan->email,
            'cua_hang' => $taiKhoan->cuaHang->ten_cua_hang ?? null,
            'vai_tro' => $taiKhoan->vaiTro->ten_vai_tro ?? null,
            // DB stores active; FE expects hien_thi, keep compatibility by mapping
            'hien_thi' => $taiKhoan->active,
            'created_at' => $taiKhoan->created_at,
            'updated_at' => $taiKhoan->updated_at
        ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi lấy thông tin nhân viên',
                'details' => $e->getMessage()
            ], 500);
        }
    }

    public function laytatcanhanvien(Request $request): JsonResponse
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser($request);
            
            if (!$user) {
                return response()->json([
                    'error' => true,
                    'message' => 'Người dùng chưa đăng nhập',
                    'data' => []
                ], 401);
            }

            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.',
                    'data' => []
                ], 403);
            }

            // Lấy các filter từ request (nếu có)
            $idCuaHang = $request->get('id_cua_hang');
            $idVaiTro = $request->get('id_vai_tro');
            $trangThai = $request->get('active', $request->get('hien_thi')); // Hỗ trợ cả hai
            $perPage = $request->get('perPage');
            $page = $request->get('page');

            // Chỉ lấy nhân viên của doanh nghiệp của user đang đăng nhập
            $query = TaiKhoan::with(['cuaHang', 'vaiTro'])
                             ->where('id_doanh_nghiep', $user->id_doanh_nghiep);

            // Filter theo active/trạng thái (nếu có)
            if ($trangThai !== null) {
                $query->where('active', $trangThai);
            } else {
                // Mặc định chỉ lấy active = 1
                $query->where('active', 1);
            }

            // Filter theo cửa hàng (nếu có)
            if ($idCuaHang !== null && $idCuaHang !== '' && $idCuaHang !== 'all') {
                // Kiểm tra cửa hàng có thuộc doanh nghiệp không
                $cuaHang = CuaHang::find($idCuaHang);
                if ($cuaHang && $cuaHang->id_doanh_nghiep == $user->id_doanh_nghiep) {
                    $query->where('id_cua_hang', $idCuaHang);
                }
            }

            // Filter theo vai trò (nếu có)
            if ($idVaiTro !== null && $idVaiTro !== '' && $idVaiTro !== 'all') {
                $query->where('id_vai_tro', $idVaiTro);
            }

            // Sắp xếp
            $query->orderBy('id_tai_khoan', 'desc');

            // Nếu có perPage và page, sử dụng pagination
            if ($perPage && $page) {
                $result = $query->paginate($perPage, ['*'], 'page', $page);
                return response()->json([
                    'data' => $result->items(),
                    'current_page' => $result->currentPage(),
                    'per_page' => $result->perPage(),
                    'total' => $result->total(),
                    'last_page' => $result->lastPage(),
                ]);
            }

            // Nếu không có pagination, trả về tất cả
            $dsTaiKhoan = $query->get()->map(function ($tk) {
                return [
                    'id' => $tk->id_tai_khoan,
                    'ho_ten' => $tk->ho_ten,
                    'sdt' => $tk->sdt,
                    'email' => $tk->email,
                    'id_cua_hang' => $tk->id_cua_hang,
                    'ten_cua_hang' => $tk->cuaHang->ten_cua_hang ?? null,
                    'id_vai_tro' => $tk->id_vai_tro,
                    'ten_vai_tro' => $tk->vaiTro->ten_vai_tro ?? null,
                    'id_doanh_nghiep' => $tk->id_doanh_nghiep,
                    'hien_thi' => $tk->active,
                    'active' => $tk->active,
                    'created_at' => $tk->created_at,
                    'updated_at' => $tk->updated_at
                ];
            });

            return response()->json($dsTaiKhoan);
        } catch (\Exception $e) {
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi lấy danh sách nhân viên',
                'data' => [],
                'details' => $e->getMessage()
            ], 500);
        }
    }

    public function timkiemnhanvien(Request $request)
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser($request);
            
            if (!$user) {
                return response()->json([
                    'error' => true,
                    'message' => 'Người dùng chưa đăng nhập',
                    'data' => []
                ], 401);
            }

            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.',
                    'data' => []
                ], 403);
            }

            $q = $request->get('q', null);
            $perPage = (int) $request->get('perPage', 10);
            $idCuaHang = $request->get('id_cua_hang');

            if (!$q || trim($q) === '') {
                return response()->json([
                    'error' => true,
                    'message' => 'Vui lòng nhập từ khóa tìm kiếm',
                ], 400);
            }

            // Chỉ tìm kiếm trong nhân viên của doanh nghiệp của user đang đăng nhập
            $query = User::query()
                ->where('active', 1)
                ->where('id_doanh_nghiep', $user->id_doanh_nghiep);

            if (!empty($idCuaHang)) {
                // Kiểm tra cửa hàng có thuộc doanh nghiệp của user không
                $cuaHang = CuaHang::find($idCuaHang);
                if ($cuaHang && $cuaHang->id_doanh_nghiep == $user->id_doanh_nghiep) {
                    $query->where('id_cua_hang', $idCuaHang);
                }
            }

            $keyword = trim($q);
            $query->where(function ($builder) use ($keyword) {
                $builder->where('ho_ten', 'LIKE', "%{$keyword}%")
                    ->orWhere('sdt', 'LIKE', "%{$keyword}%")
                    ->orWhere('email', 'LIKE', "%{$keyword}%")
                    ->orWhere('id_vai_tro', 'LIKE', "%{$keyword}%");
            });

            $result = $query->orderBy('id_tai_khoan', 'asc')->paginate($perPage);

            return response()->json([
                'error' => false,
                'message' => 'Kết quả tìm kiếm nhân viên',
                'data' => $result,
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi tìm kiếm nhân viên',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

    public function kiemtradulieu(Request $rq, $id = null)
    {
        // Accept both 'hien_thi' (FE) and 'active' (DB) as input; normalize to 'active'
        if ($rq->has('hien_thi') && !$rq->has('active')) {
            $rq->merge(['active' => $rq->input('hien_thi')]);
        }
        // Khi cập nhật: sdt rỗng → null để unique không coi hai bản ghi "" trùng
        if ($id && $rq->has('sdt') && trim((string) $rq->input('sdt')) === '') {
            $rq->merge(['sdt' => null]);
        }
        $rules = [
            'ho_ten' => 'required|string|max:255',
            'sdt' => 'nullable|string|max:20|unique:tai_khoan,sdt,' . $id . ',id_tai_khoan',
            'email' => 'required|email|unique:tai_khoan,email,' . $id . ',id_tai_khoan',
            'mat_khau' => ($id ? 'nullable' : 'required') . '|string|min:6',
            'id_cua_hang' => ($id ? 'nullable' : 'required') . '|exists:cua_hang,id_cua_hang',
            'id_doanh_nghiep' => 'sometimes|exists:doanh_nghiep,id_doanh_nghiep',
            'id_vai_tro' => 'required|exists:vai_tro,id_vai_tro',
            'active' => 'nullable|boolean'
        ];

        $validated = $rq->validate($rules);
        if (isset($validated['mat_khau'])) {
            $validated['mat_khau'] = bcrypt($validated['mat_khau']);
        } else {
            unset($validated['mat_khau']);
        }

        if (!isset($validated['id_doanh_nghiep']) && !empty($validated['id_cua_hang'])) {
            $cuaHang = CuaHang::find($validated['id_cua_hang']);
            if ($cuaHang && isset($cuaHang->id_doanh_nghiep)) {
                $validated['id_doanh_nghiep'] = $cuaHang->id_doanh_nghiep;
            }
        }
        return $validated;
    }

    // Tạo nhân viên
    public function taonhanvien(Request $rq): JsonResponse
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser($rq);
            
            if (!$user) {
                return response()->json([
                    'error' => true,
                    'message' => 'Người dùng chưa đăng nhập'
                ], 401);
            }

            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.'
                ], 403);
            }

            try {
                $validated = $this->kiemtradulieu($rq);
            } catch (\Illuminate\Validation\ValidationException $ve) {
                return response()->json([
                    'error' => true,
                    'message' => 'Dữ liệu không hợp lệ',
                    'errors' => $ve->errors(),
                ], 422);
            }
            
            // Kiểm tra cửa hàng có thuộc doanh nghiệp của user không
            if (isset($validated['id_cua_hang'])) {
                $cuaHang = CuaHang::find($validated['id_cua_hang']);
                if (!$cuaHang || $cuaHang->id_doanh_nghiep != $user->id_doanh_nghiep) {
                    return response()->json([
                        'error' => true,
                        'message' => 'Bạn không có quyền tạo nhân viên cho cửa hàng của doanh nghiệp khác'
                    ], 403);
                }
            }

            // Đảm bảo id_doanh_nghiep được gán đúng
            $validated['id_doanh_nghiep'] = $user->id_doanh_nghiep;
            // Bảng tai_khoan có cột ngay_tao (bắt buộc)
            $validated['ngay_tao'] = now()->toDateString();
            // Cột hien_thi: đồng bộ với active (FE gửi hien_thi, BE merge thành active)
            if (!isset($validated['hien_thi'])) {
                $validated['hien_thi'] = !empty($validated['active']);
            }
            // Chỉ truyền các cột có trong fillable để tránh lỗi SQL
            $fillable = (new TaiKhoan)->getFillable();
            $data = array_intersect_key($validated, array_flip($fillable));

            $taiKhoan = TaiKhoan::create($data);

            // Ghi nhật ký (không làm fail request nếu lỗi)
            if ($user && isset($user->id_tai_khoan)) {
                try {
                    NhatKyHoatDongController::ghiNhatKy(
                        $user->id_tai_khoan,
                        'Tạo nhân viên',
                        'Tạo nhân viên mới với id: ' . $taiKhoan->id_tai_khoan
                    );
                } catch (\Throwable $logEx) {
                    \Illuminate\Support\Facades\Log::warning('Ghi nhật ký tạo NV thất bại: ' . $logEx->getMessage());
                }
            }

            return response()->json([
                'error' => false,
                'message' => 'Tạo nhân viên thành công',
                'data' => $taiKhoan
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi tạo nhân viên',
                'details' => $e->getMessage()
            ], 500);
        }
    }

    // Lọc nhân viên
    public function locnhanvien(Request $rq): JsonResponse
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser($rq);
            
            if (!$user) {
                return response()->json([
                    'error' => true,
                    'message' => 'Người dùng chưa đăng nhập',
                    'data' => []
                ], 401);
            }

            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.',
                    'data' => []
                ], 403);
            }

            // Chỉ lọc nhân viên của doanh nghiệp của user đang đăng nhập
            $query = TaiKhoan::query()
                             ->with(['cuaHang', 'vaiTro'])
                             ->where('active', 1)
                             ->where('id_doanh_nghiep', $user->id_doanh_nghiep);

        if ($rq->filled('keyword')) {
            $keyword = $rq->input('keyword');

            $query->where(function ($q) use ($keyword) {
                $q->where('ho_ten', 'like', "%$keyword%")
                    ->orWhere('sdt', 'like', "%$keyword%")
                    ->orWhere('email', 'like', "%$keyword%");

                if (is_numeric($keyword)) {
                    $q->orWhere('id_cua_hang', '=', $keyword)
                        ->orWhere('id_vai_tro', '=', $keyword)
                        ->orWhere('active', '=', $keyword)
                        ->orWhere('id_tai_khoan', '=', $keyword);
                }
            });
        }

        $taiKhoans = $query->get();
            return response()->json($taiKhoans->map(function ($tk) {
                return [
                    'id' => $tk->id_tai_khoan,
                    'ho_ten' => $tk->ho_ten,
                    'sdt' => $tk->sdt,
                    'email' => $tk->email,
                    'cua_hang' => $tk->cuaHang->ten_cua_hang ?? null,
                    'vai_tro' => $tk->vaiTro->ten_vai_tro ?? null,
                    'hien_thi' => $tk->active,
                    'created_at' => $tk->created_at,
                    'updated_at' => $tk->updated_at
                ];
            }));
        } catch (\Exception $e) {
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi lọc nhân viên',
                'data' => [],
                'details' => $e->getMessage()
            ], 500);
        }
    }

    // Xóa nhân viên (soft delete - cập nhật active = 0)
    public function xoanhanvien(Request $request, $id): JsonResponse
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser($request);
            
            if (!$user) {
                return response()->json([
                    'error' => true,
                    'message' => 'Người dùng chưa đăng nhập'
                ], 401);
            }

            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.'
                ], 403);
            }

            $taiKhoan = TaiKhoan::find($id);
            if (!$taiKhoan) {
                return response()->json(['error' => true, 'message' => 'Không tìm thấy nhân sự'], 404);
            }

            // Kiểm tra authorization: nhân viên phải thuộc doanh nghiệp của user
            if ($taiKhoan->id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Bạn không có quyền xóa nhân viên của doanh nghiệp khác'
                ], 403);
            }

            // Kiểm tra xem nhân sự đã bị xóa chưa
            if ($taiKhoan->active == 0) {
                return response()->json(['error' => true, 'message' => 'Nhân sự đã bị xóa trước đó'], 400);
            }

        // Soft delete: Cập nhật active = 0
        $taiKhoan->active = 0;
        $taiKhoan->save();

            return response()->json([
                'error' => false,
                'message' => 'Xóa nhân sự thành công',
                'data' => $taiKhoan
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi xóa nhân viên',
                'details' => $e->getMessage()
            ], 500);
        }
    }

    // Cập nhật nhân viên
    public function capnhatnhanvien($id, Request $rq): JsonResponse
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser($rq);
            
            if (!$user) {
                return response()->json([
                    'error' => true,
                    'message' => 'Người dùng chưa đăng nhập'
                ], 401);
            }

            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.'
                ], 403);
            }

            $taiKhoan = TaiKhoan::find($id);
            if (!$taiKhoan) {
                return response()->json(['error' => true, 'message' => 'Employee not found'], 404);
            }

            // Kiểm tra authorization: nhân viên phải thuộc doanh nghiệp của user
            if ($taiKhoan->id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Bạn không có quyền cập nhật nhân viên của doanh nghiệp khác'
                ], 403);
            }

            // FE có thể gửi id_cua_hang = 0 hoặc null; dùng lại giá trị cũ để validation exists pass
            $idCuaHangInput = $rq->input('id_cua_hang');
            if ($idCuaHangInput === null || $idCuaHangInput === '' || (int) $idCuaHangInput === 0) {
                $rq->merge(['id_cua_hang' => $taiKhoan->id_cua_hang]);
            }

            try {
                $validated = $this->kiemtradulieu($rq, $id);
            } catch (\Illuminate\Validation\ValidationException $ve) {
                return response()->json([
                    'error' => true,
                    'message' => 'Dữ liệu không hợp lệ',
                    'errors' => $ve->errors(),
                ], 422);
            }
            
            // Khi cập nhật: nếu id_cua_hang null/0/thiếu thì giữ giá trị cũ
            if (empty($validated['id_cua_hang'])) {
                $validated['id_cua_hang'] = $taiKhoan->id_cua_hang;
            }

            // Kiểm tra cửa hàng mới (nếu có) có thuộc doanh nghiệp của user không
            if (!empty($validated['id_cua_hang'])) {
                $cuaHang = CuaHang::find($validated['id_cua_hang']);
                if (!$cuaHang || $cuaHang->id_doanh_nghiep != $user->id_doanh_nghiep) {
                    return response()->json([
                        'error' => true,
                        'message' => 'Bạn không có quyền chuyển nhân viên sang cửa hàng của doanh nghiệp khác'
                    ], 403);
                }
            }

            // Đảm bảo id_doanh_nghiep không bị thay đổi
            $validated['id_doanh_nghiep'] = $user->id_doanh_nghiep;
            $validated['updated_at'] = now();
            $taiKhoan->update($validated);
            
            return response()->json([
                'error' => false,
                'message' => 'Employee updated successfully',
                'data' => $taiKhoan
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi cập nhật nhân viên',
                'details' => $e->getMessage()
            ], 500);
        }
    }


    // Đổi mật khẩu cho nhân viên
    public function doimatkhaunhanvien(Request $request, $id): JsonResponse
    {
        try {
            // Lấy user đang đăng nhập
            $currentUser = $this->getCurrentUser($request);
            
            if (!$currentUser) {
                return response()->json([
                    'error' => true,
                    'message' => 'Người dùng chưa đăng nhập'
                ], 401);
            }

            if (!$currentUser->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.'
                ], 403);
            }

            $request->validate([
                'current_password' => 'required|string',
                'new_password' => 'required|string|min:6',
            ]);

            $user = TaiKhoan::find($id);
            if (!$user) {
                return response()->json(['error' => true, 'message' => 'Không tìm thấy người dùng'], 404);
            }

            // Kiểm tra authorization: chỉ cho phép đổi mật khẩu nhân viên của doanh nghiệp của user
            if ($user->id_doanh_nghiep != $currentUser->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Bạn không có quyền đổi mật khẩu cho nhân viên của doanh nghiệp khác'
                ], 403);
            }

        if (!password_verify($request->current_password, $user->mat_khau)) {
            return response()->json(['message' => 'Mật khẩu hiện tại không đúng'], 422);
        }

        $user->mat_khau = bcrypt($request->new_password);
        $user->updated_at = now();
        $user->save();

        if (Auth::check() && Auth::user()) {
            $authUser = Auth::user();
            if (isset($authUser->id_tai_khoan)) {
                NhatKyHoatDongController::ghiNhatKy(
                    $authUser->id_tai_khoan,
                    'Đổi mật khẩu',
                    'Đổi mật khẩu cho tài khoản id: ' . $id
                );
            }
        }

            return response()->json([
                'error' => false,
                'message' => 'Đổi mật khẩu thành công'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi đổi mật khẩu',
                'details' => $e->getMessage()
            ], 500);
        }
    }

    // Khôi phục nhân sự đã xóa
    public function khoiphucnhanvien(Request $request, $id): JsonResponse
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser($request);
            
            if (!$user) {
                return response()->json([
                    'error' => true,
                    'message' => 'Người dùng chưa đăng nhập'
                ], 401);
            }

            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.'
                ], 403);
            }

            $taiKhoan = TaiKhoan::find($id);
            if (!$taiKhoan) {
                return response()->json(['error' => true, 'message' => 'Không tìm thấy nhân sự'], 404);
            }

            // Kiểm tra authorization: nhân viên phải thuộc doanh nghiệp của user
            if ($taiKhoan->id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Bạn không có quyền khôi phục nhân viên của doanh nghiệp khác'
                ], 403);
            }

            // Kiểm tra xem nhân sự có bị xóa không
            if ($taiKhoan->active == 1) {
                return response()->json(['error' => true, 'message' => 'Nhân sự đang hoạt động bình thường'], 400);
            }

        // Khôi phục: Cập nhật active = 1
        $taiKhoan->active = 1;
        $taiKhoan->save();

            return response()->json([
                'error' => false,
                'message' => 'Khôi phục nhân sự thành công',
                'data' => $taiKhoan
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi khôi phục nhân viên',
                'details' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Cập nhật trạng thái hiển thị của nhân viên (hien_thi)
     * Endpoint: PATCH /patch-staff-cap-nhat-trang-thai/{id}
     */
    public function capnhattrangthai(Request $request, $id): JsonResponse
    {
        try {
            // Lấy user từ session hoặc cookie
            $user = $this->getCurrentUser($request);
            
            if (!$user) {
                return response()->json([
                    'error' => true,
                    'message' => 'Người dùng chưa đăng nhập'
                ], 401);
            }

            if (!$user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Tài khoản chưa được gán vào doanh nghiệp. Vui lòng liên hệ quản trị viên.'
                ], 403);
            }

            // Accept either 'hien_thi' (FE) or 'active' (DB) and normalize
            $value = null;
            if ($request->has('hien_thi')) {
                $value = $request->boolean('hien_thi');
            } elseif ($request->has('active')) {
                $value = $request->boolean('active');
            } else {
                return response()->json(['error' => true, 'message' => 'Thiếu tham số hien_thi hoặc active'], 422);
            }

            $taiKhoan = TaiKhoan::find($id);
            if (!$taiKhoan) {
                return response()->json(['error' => true, 'message' => 'Không tìm thấy nhân sự'], 404);
            }

            // Kiểm tra authorization: nhân viên phải thuộc doanh nghiệp của user
            if ($taiKhoan->id_doanh_nghiep != $user->id_doanh_nghiep) {
                return response()->json([
                    'error' => true,
                    'message' => 'Bạn không có quyền cập nhật trạng thái nhân viên của doanh nghiệp khác'
                ], 403);
            }

        // DB column is `active`.
        $taiKhoan->active = (bool) $value;
        $taiKhoan->updated_at = now();
        $taiKhoan->save();

        // Return response mapping to frontend shape (hien_thi)
        $resp = $taiKhoan->toArray();
        $resp['hien_thi'] = $taiKhoan->active;

            return response()->json([
                'error' => false,
                'message' => 'Cập nhật trạng thái nhân viên thành công',
                'data' => $resp,
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'error' => true,
                'message' => 'Lỗi khi cập nhật trạng thái nhân viên',
                'details' => $e->getMessage()
            ], 500);
        }
    }
}

