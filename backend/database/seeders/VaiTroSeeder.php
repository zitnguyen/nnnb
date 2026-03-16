<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class VaiTroSeeder extends Seeder
{
    /**
     * Danh sách vai trò chuẩn: ID cố định để phân quyền (1,4,6 = Admin; 2 = NV; 3 = Thu ngân; 5 = Khách hàng).
     */
    public function run(): void
    {
        $roles = [
            ['id_vai_tro' => 1, 'ten_vai_tro' => 'Quản lý', 'ghi_chu' => 'Quản lý cửa hàng, truy cập /admin'],
            ['id_vai_tro' => 2, 'ten_vai_tro' => 'Nhân viên', 'ghi_chu' => 'Thực đơn, đơn hàng, bàn ăn - /nhanvien'],
            ['id_vai_tro' => 3, 'ten_vai_tro' => 'Thu ngân', 'ghi_chu' => 'Thanh toán, in hóa đơn - /thungan'],
            ['id_vai_tro' => 4, 'ten_vai_tro' => 'Admin doanh nghiệp', 'ghi_chu' => 'Quản trị DN, truy cập /admin'],
            ['id_vai_tro' => 5, 'ten_vai_tro' => 'Khách hàng', 'ghi_chu' => 'Tài khoản khách - /khachhang'],
            ['id_vai_tro' => 6, 'ten_vai_tro' => 'Doanh nghiệp', 'ghi_chu' => 'Vai trò doanh nghiệp, truy cập /admin'],
        ];

        $hasActive = Schema::hasColumn('vai_tro', 'active');
        foreach ($roles as $row) {
            $values = [
                'ten_vai_tro' => $row['ten_vai_tro'],
                'ghi_chu' => $row['ghi_chu'],
            ];
            if ($hasActive) {
                $values['active'] = 1;
            }
            DB::table('vai_tro')->updateOrInsert(
                ['id_vai_tro' => $row['id_vai_tro']],
                $values
            );
        }
    }
}
