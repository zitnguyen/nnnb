<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use Illuminate\Support\Facades\DB;

try {
    echo "=== Fixing ban_an Table Charset ===\n\n";
    
    // Backup current data
    echo "STEP 1: Check data before fix\n";
    $data = DB::table('ban_an')->get();
    echo "Current rows: " . count($data) . "\n";
    foreach ($data as $row) {
        echo "  ID: {$row->id_ban_an}, Name: {$row->ten_ban}, Status: {$row->trang_thai}\n";
    }
    
    // Convert table charset
    echo "\nSTEP 2: Convert table charset to utf8mb4\n";
    DB::statement("ALTER TABLE ban_an CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    echo "✅ Charset converted\n";
    
    // Modify ENUM column to fix corrupted values
    echo "\nSTEP 3: Modify ENUM column\n";
    DB::statement("ALTER TABLE ban_an MODIFY COLUMN trang_thai ENUM('Trống', 'Đang sử dụng') DEFAULT 'Trống'");
    echo "✅ ENUM fixed\n";
    
    // Verify
    echo "\nSTEP 4: Verify\n";
    $result = DB::select("SHOW CREATE TABLE ban_an");
    echo "ENUM definition: " . substr($result[0]->{'Create Table'}, strpos($result[0]->{'Create Table'}, 'trang_thai'), 100) . "\n";
    
    echo "\n✅ Table fixed successfully!\n";
    
} catch (\Throwable $e) {
    echo "❌ ERROR: " . $e->getMessage() . "\n";
    exit(1);
}
?>
