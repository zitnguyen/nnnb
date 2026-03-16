<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Force UTF-8 encoding for all database connections
        \DB::connection()->getPdo()->setAttribute(\PDO::MYSQL_ATTR_INIT_COMMAND, "SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci");
        
        // Ensure all string columns return UTF-8
        \DB::connection()->statement("SET SESSION character_set_client='utf8mb4'");
        \DB::connection()->statement("SET SESSION character_set_connection='utf8mb4'");
        \DB::connection()->statement("SET SESSION character_set_results='utf8mb4'");
    }
}
