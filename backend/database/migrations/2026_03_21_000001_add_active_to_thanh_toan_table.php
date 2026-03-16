<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Thêm cột active cho bảng thanh_toan nếu chưa có
        if (!Schema::hasColumn('thanh_toan', 'active')) {
            Schema::table('thanh_toan', function (Blueprint $table) {
                $table->boolean('active')
                    ->default(true)
                    ->after('url_ma_qr');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('thanh_toan', 'active')) {
            Schema::table('thanh_toan', function (Blueprint $table) {
                $table->dropColumn('active');
            });
        }
    }
};

