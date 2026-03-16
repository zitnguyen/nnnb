<?php
require 'vendor/autoload.php';
$app = require './bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$columns = \Illuminate\Support\Facades\DB::select("DESC don_hang");
foreach ($columns as $col) {
    if ($col->Field === 'trang_thai_thanh_toan') {
        echo "Field: " . $col->Field . "\n";
        echo "Type: " . $col->Type . "\n";
        break;
    }
}
?>
