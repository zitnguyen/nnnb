<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Add missing columns to tai_khoan
        if (Schema::hasTable('tai_khoan') && !Schema::hasColumn('tai_khoan', 'active')) {
            Schema::table('tai_khoan', function (Blueprint $table) {
                $table->boolean('active')->default(true)->after('hien_thi');
            });
        }

        // Add missing columns to cua_hang
        if (Schema::hasTable('cua_hang')) {
            if (!Schema::hasColumn('cua_hang', 'id_doanh_nghiep')) {
                Schema::table('cua_hang', function (Blueprint $table) {
                    $table->unsignedBigInteger('id_doanh_nghiep')->nullable()->after('mo_ta');
                    $table->foreign('id_doanh_nghiep')
                        ->references('id_doanh_nghiep')
                        ->on('doanh_nghiep')
                        ->onDelete('cascade');
                });
            }
            
            if (!Schema::hasColumn('cua_hang', 'so_dien_thoai')) {
                Schema::table('cua_hang', function (Blueprint $table) {
                    $table->string('so_dien_thoai')->nullable()->after('id_doanh_nghiep');
                });
            }
            
            if (!Schema::hasColumn('cua_hang', 'active')) {
                Schema::table('cua_hang', function (Blueprint $table) {
                    $table->boolean('active')->default(true)->after('so_dien_thoai');
                });
            }
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('tai_khoan') && Schema::hasColumn('tai_khoan', 'active')) {
            Schema::table('tai_khoan', function (Blueprint $table) {
                $table->dropColumn('active');
            });
        }

        if (Schema::hasTable('cua_hang')) {
            if (Schema::hasColumn('cua_hang', 'active')) {
                Schema::table('cua_hang', function (Blueprint $table) {
                    $table->dropColumn('active');
                });
            }
            
            if (Schema::hasColumn('cua_hang', 'so_dien_thoai')) {
                Schema::table('cua_hang', function (Blueprint $table) {
                    $table->dropColumn('so_dien_thoai');
                });
            }
            
            if (Schema::hasColumn('cua_hang', 'id_doanh_nghiep')) {
                Schema::table('cua_hang', function (Blueprint $table) {
                    $table->dropForeign(['id_doanh_nghiep']);
                    $table->dropColumn('id_doanh_nghiep');
                });
            }
        }
    }
};
