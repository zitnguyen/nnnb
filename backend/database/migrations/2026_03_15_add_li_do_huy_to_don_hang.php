<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('don_hang', function (Blueprint $table) {
            if (!Schema::hasColumn('don_hang', 'li_do_huy')) {
                $table->string('li_do_huy', 500)->nullable()->after('trang_thai_thanh_toan');
            }
        });
    }

    public function down(): void
    {
        Schema::table('don_hang', function (Blueprint $table) {
            if (Schema::hasColumn('don_hang', 'li_do_huy')) {
                $table->dropColumn('li_do_huy');
            }
        });
    }
};
