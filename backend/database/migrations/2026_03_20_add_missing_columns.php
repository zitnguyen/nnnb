<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Add missing columns to danh_muc
        Schema::table('danh_muc', function (Blueprint $table) {
            if (!Schema::hasColumn('danh_muc', 'id_doanh_nghiep')) {
                $table->foreignId('id_doanh_nghiep')->nullable()->references('id_doanh_nghiep')->on('doanh_nghiep')->onDelete('cascade')->after('id_cua_hang');
            }
            if (!Schema::hasColumn('danh_muc', 'active')) {
                $table->boolean('active')->default(true)->after('mo_ta');
            }
        });

        // Add missing active column to mon_an
        Schema::table('mon_an', function (Blueprint $table) {
            if (!Schema::hasColumn('mon_an', 'active')) {
                $table->boolean('active')->default(true)->after('hienthi');
            }
        });
    }

    public function down(): void
    {
        Schema::table('danh_muc', function (Blueprint $table) {
            if (Schema::hasColumn('danh_muc', 'id_doanh_nghiep')) {
                $table->dropForeignIdFor('doanh_nghiep', 'id_doanh_nghiep');
                $table->dropColumn('id_doanh_nghiep');
            }
            if (Schema::hasColumn('danh_muc', 'active')) {
                $table->dropColumn('active');
            }
        });

        Schema::table('mon_an', function (Blueprint $table) {
            if (Schema::hasColumn('mon_an', 'active')) {
                $table->dropColumn('active');
            }
        });
    }
};
