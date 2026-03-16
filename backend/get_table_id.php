<?php
require 'vendor/autoload.php';
$app = require './bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$tables = \Illuminate\Support\Facades\DB::table('ban_an')->limit(1)->get();
foreach ($tables as $t) {
    echo 'Found table ID: ' . $t->id_ban_an . "\n";
}
?>
