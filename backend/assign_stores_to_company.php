<?php
require 'vendor/autoload.php';
$app = require './bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

echo "Updating cua_hang to assign all to company ID 1...\n";

$updated = \Illuminate\Support\Facades\DB::table('cua_hang')
    ->where('id_doanh_nghiep', '!=', 1)
    ->orWhereNull('id_doanh_nghiep')
    ->update(['id_doanh_nghiep' => 1]);

echo "Updated: $updated stores\n";

$stores = \Illuminate\Support\Facades\DB::table('cua_hang')->get();
echo "Total stores: " . count($stores) . "\n";
foreach ($stores as $store) {
    echo "- ID: {$store->id_cua_hang}, Name: {$store->ten_cua_hang}, Company: {$store->id_doanh_nghiep}\n";
}
?>
