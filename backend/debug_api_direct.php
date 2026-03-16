<?php
// Debug the actual API response

require 'vendor/autoload.php';
require 'bootstrap/app.php';

use App\Models\TaiKhoan;
use App\Models\MonAn;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

echo "=== Testing Staff API Direct Response ===\n\n";

// Simulate authenticated request as account 2
$account2 = TaiKhoan::find(2);
if (!$account2) {
    echo "✗ Account 2 not found\n";
    exit(1);
}

// Manual auth
Auth::loginUsingId(2, false);
$user = Auth::user();

if (!$user) {
    echo "✗ Could not authenticate\n";
    exit(1);
}

echo "✓ Authenticated as account 2\n";
echo "  Email: " . $account2->email . "\n";
echo "  Store: " . $account2->id_cua_hang . "\n\n";

// Manually call the controller method
$request = new \Illuminate\Http\Request();
$request->merge(['page' => 1, 'per_page' => 15]);

$controller = new \App\Http\Controllers\MonAnController();

// Call the method
try {
    $response = $controller->laydanhsachmonantheocuahang($request);
    $status = $response->getStatusCode();
    $content = $response->getContent();
    
    echo "API Response Status: $status\n";
    echo "API Response Content:\n";
    
    $data = json_decode($content, true);
    
    if ($data === null) {
        echo "✗ Invalid JSON response\n";
        echo $content . "\n";
    } else {
        echo json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES) . "\n";
        
        echo "\n=== Response Analysis ===\n";
        if (isset($data['data'])) {
            echo "✓ Top-level 'data' exists\n";
            $innerData = $data['data'];
            
            if (is_array($innerData)) {
                echo "✓ 'data' is an array\n";
                
                if (isset($innerData['data'])) {
                    echo "✓ Inner 'data' exists\n";
                    if (is_array($innerData['data'])) {
                        echo "✓ Inner 'data' is an array\n";
                        echo "  Dishes count: " . count($innerData['data']) . "\n";
                    } else {
                        echo "✗ Inner 'data' is NOT an array: " . gettype($innerData['data']) . "\n";
                    }
                } else {
                    echo "✗ Inner 'data' does NOT exist\n";
                    echo "  Keys in data: " . json_encode(array_keys($innerData)) . "\n";
                }
                
                if (isset($innerData['total'])) {
                    echo "✓ 'total' exists: " . $innerData['total'] . "\n";
                } else {
                    echo "✗ 'total' missing\n";
                }
            } else {
                echo "✗ 'data' is NOT an array: " . gettype($innerData) . "\n";
            }
        } else {
            echo "✗ Top-level 'data' does NOT exist\n";
            echo "  Keys: " . json_encode(array_keys($data)) . "\n";
        }
    }
} catch (\Exception $e) {
    echo "✗ Exception: " . $e->getMessage() . "\n";
    echo $e->getTraceAsString() . "\n";
}
?>
