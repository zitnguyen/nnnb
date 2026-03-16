<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('don_hang', function (Blueprint $table) {
            // Call-to-pay fields
            if (!Schema::hasColumn('don_hang', 'goi_thanh_toan')) {
                $table->boolean('goi_thanh_toan')->default(false)->comment('Đã gọi khách hàng để thanh toán');
            }
            if (!Schema::hasColumn('don_hang', 'goi_thanh_toan_luc')) {
                $table->timestamp('goi_thanh_toan_luc')->nullable()->comment('Thời điểm gọi thanh toán');
            }
            if (!Schema::hasColumn('don_hang', 'goi_thanh_toan_boi')) {
                $table->unsignedBigInteger('goi_thanh_toan_boi')->nullable()->comment('ID nhân viên gọi thanh toán');
            }
        });
    }

    public function down(): void
    {
        Schema::table('don_hang', function (Blueprint $table) {
            $table->dropColumn(['goi_thanh_toan', 'goi_thanh_toan_luc', 'goi_thanh_toan_boi']);
        });
    }
};
