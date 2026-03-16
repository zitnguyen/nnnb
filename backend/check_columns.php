<?php
require 'vendor/autoload.php';
$app = require './bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

echo "=== tai_khoan columns ===\n";
$columns = \Illuminate\Support\Facades\DB::select("DESC tai_khoan");
foreach ($columns as $col) {
    echo $col->Field . " - " . $col->Type . "\n";
}

echo "\n=== cua_hang columns ===\n";
$columns = \Illuminate\Support\Facades\DB::select("DESC cua_hang");
foreach ($columns as $col) {
    echo $col->Field . " - " . $col->Type . "\n";
}
?>
