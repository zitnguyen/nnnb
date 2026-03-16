<?php
/**
 * Debug script to test failing endpoints individually
 */

// Set up Laravel
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

echo "=== DEBUGGING FAILING ENDPOINTS ===\n\n";

// First, login to establish auth
$user = \App\Models\User::find(1);
Auth::login($user);
echo "✓ Authenticated as: " . Auth::user()->email . "\n\n";

// Test 1: Get All Categories
echo "--- Test 1: GET /api/get-danh-muc ---\n";
try {
    $categories = DB::table('danh_muc')->get();
    echo "Categories in DB: " . $categories->count() . "\n";
    if ($categories->count() > 0) {
        echo "Sample: " . $categories->first()->ten_danh_muc ?? 'N/A' . "\n";
    } else {
        echo "⚠️ NO CATEGORIES IN DATABASE\n";
    }
} catch (\Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}

// Test 2: Get All Stores
echo "\n--- Test 2: GET /api/get-cua-hang ---\n";
try {
    $stores = DB::table('cua_hang')->get();
    echo "Stores in DB: " . $stores->count() . "\n";
    if ($stores->count() > 0) {
        echo "Sample: " . ($stores->first()->ten_cua_hang ?? 'N/A') . "\n";
    } else {
        echo "⚠️ NO STORES IN DATABASE\n";
    }
} catch (\Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}

// Test 3: Get All Dishes
echo "\n--- Test 3: GET /api/get-mon-an ---\n";
try {
    $dishes = DB::table('mon_an')->get();
    echo "Dishes in DB: " . $dishes->count() . "\n";
    if ($dishes->count() > 0) {
        echo "Sample: " . ($dishes->first()->ten_mon_an ?? 'N/A') . "\n";
    } else {
        echo "⚠️ NO DISHES IN DATABASE\n";
    }
} catch (\Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}

// Test 4: Check Unpaid Orders
echo "\n--- Test 4: GET /api/get-don-hang-chua-thanh-toan ---\n";
try {
    $orders = DB::table('don_hang')
        ->where('trang_thai_thanh_toan', '!=', 'Đã thanh toán')
        ->get();
    echo "Unpaid orders in DB: " . $orders->count() . "\n";
} catch (\Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}

// Test 5: Check QR Endpoint  
echo "\n--- Test 5: GET /api/get-tao-qr ---\n";
$qrController = new \App\Http\Controllers\QrCodeController();
try {
    $result = $qrController->taoQRCode();
    echo "QR endpoint response status: " . $result->status() . "\n";
    echo "Response: " . $result->getContent() . "\n";
} catch (\Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}

// Test 6: Database table existence
echo "\n--- TABLE STATUS ---\n";
$tables = ['danh_muc', 'cua_hang', 'mon_an', 'don_hang', 'nhan_vien', 'mon_phu'];
foreach ($tables as $table) {
    $exists = DB::select("SELECT 1 FROM information_schema.TABLES WHERE TABLE_SCHEMA = 'datt_booking' AND TABLE_NAME = '$table'");
    echo ($exists ? "✓" : "✗") . " Table: $table\n";
}
?>
