<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tai_khoan', function (Blueprint $table) {
            // Only add if column doesn't already exist
            if (!Schema::hasColumn('tai_khoan', 'id_doanh_nghiep')) {
                $table->foreignId('id_doanh_nghiep')->nullable()->references('id_doanh_nghiep')->on('doanh_nghiep')->onDelete('cascade')->after('id_vai_tro');
            }
        });
    }

    public function down(): void
    {
        Schema::table('tai_khoan', function (Blueprint $table) {
            $table->dropForeignIdFor('doanh_nghiep', 'id_doanh_nghiep');
            $table->dropColumn('id_doanh_nghiep');
        });
    }
};
