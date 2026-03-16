<?php
// Quick script to check and update admin user
require __DIR__ . '/bootstrap/app.php';

use App\Models\User;
use App\Models\DoanhNghiep;
use Illuminate\Support\Facades\DB;

// Get admin user
$admin = User::where('email', 'admin@datt.com')->first();

if (!$admin) {
    echo "❌ Admin user not found\n";
    exit(1);
}

echo "📋 ADMIN USER INFO:\n";
echo "- ID: " . $admin->id . "\n";
echo "- Email: " . $admin->email . "\n";
echo "- id_doanh_nghiep: " . ($admin->id_doanh_nghiep ?? 'NULL') . "\n";
echo "- id_cua_hang: " . ($admin->id_cua_hang ?? 'NULL') . "\n";
echo "- id_vai_tro: " . ($admin->id_vai_tro ?? 'NULL') . "\n\n";

// Check doanh_nghiep
$companies = DoanhNghiep::all();
echo "📋 AVAILABLE COMPANIES:\n";
foreach ($companies as $company) {
    echo "- ID: {$company->id_doanh_nghiep}, Name: {$company->ten_doanh_nghiep}\n";
}

if ($companies->count() > 0 && !$admin->id_doanh_nghiep) {
    echo "\n✨ ASSIGNING ADMIN TO FIRST COMPANY...\n";
    $admin->id_doanh_nghiep = $companies->first()->id_doanh_nghiep;
    $admin->save();
    echo "✅ Admin assigned to company: " . $companies->first()->ten_doanh_nghiep . "\n";
} elseif ($admin->id_doanh_nghiep) {
    echo "\n✅ Admin already assigned to company ID: " . $admin->id_doanh_nghiep . "\n";
} else {
    echo "\n⚠️  No companies found in database\n";
}
