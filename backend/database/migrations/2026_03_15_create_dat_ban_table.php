<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('dat_ban')) {
            return;
        }
        Schema::create('dat_ban', function (Blueprint $table) {
            $table->id('id_dat_ban');
            $table->foreignId('id_ban_an')->references('id_ban_an')->on('ban_an')->onDelete('cascade');
            $table->string('ten_khach');
            $table->string('so_dien_thoai', 20);
            $table->dateTime('thoi_gian_dat');
            $table->string('ghi_chu')->nullable();
            $table->boolean('active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dat_ban');
    }
};
