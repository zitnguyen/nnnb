<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('doanh_nghiep', function (Blueprint $table) {
            $table->id('id_doanh_nghiep');
            $table->string('ten_doanh_nghiep');
            $table->string('dia_chi')->nullable();
            $table->string('sdt')->nullable();
            $table->string('email')->nullable();
            $table->text('mo_ta')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('doanh_nghiep');
    }
};
