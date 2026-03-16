<?php
// Test Admin CRUD endpoints

$baseUrl = 'http://localhost:8000/api';

$testResults = [];

function testEndpoint($method, $url, $data = null) {
    global $baseUrl;
    $fullUrl = $baseUrl . $url;
    
    $ch = curl_init($fullUrl);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_CUSTOMREQUEST, $method);
    curl_setopt($ch, CURLOPT_TIMEOUT, 5);
    curl_setopt($ch, CURLOPT_COOKIE, 'user_session=2');
    
    if ($data) {
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
        curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
    }
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    return ['status' => $httpCode, 'response' => json_decode($response, true)];
}

echo "========== ADMIN CRUD ENDPOINTS TEST ==========\n\n";

// Test 1: DANH MỤC (Categories)
echo "1. DANH MỤC (Categories)\n";
$result = testEndpoint('GET', '/get-danh-muc');
echo "   GET /get-danh-muc: " . $result['status'] . " " . ($result['status'] == 200 ? "✓" : "✗") . "\n";
$testResults['danh_muc_get'] = $result['status'] == 200;

// Test 2: BÀN ĂN (Tables)
echo "\n2. BÀN ĂN (Tables)\n";
$result = testEndpoint('GET', '/get-ban-an-lay-danh-sach');
echo "   GET /get-ban-an-lay-danh-sach: " . $result['status'] . " " . ($result['status'] == 200 ? "✓" : "✗") . "\n";
$testResults['ban_an_get'] = $result['status'] == 200;

// Test 3: MÓN PHỤ (Sides)
echo "\n3. MÓN PHỤ (Sides)\n";
$result = testEndpoint('GET', '/get-mon-phu');
echo "   GET /get-mon-phu: " . $result['status'] . " " . ($result['status'] == 200 ? "✓" : "✗") . "\n";
$testResults['mon_phu_get'] = $result['status'] == 200;

// Test 4: NHÂN VIÊN (Staff)
echo "\n4. NHÂN VIÊN (Staff)\n";
$result = testEndpoint('GET', '/get-staff');
echo "   GET /get-staff: " . $result['status'] . " " . ($result['status'] == 200 ? "✓" : "✗") . "\n";
$testResults['staff_get'] = $result['status'] == 200;

// Test 5: CỬA HÀNG (Stores)
echo "\n5. CỬA HÀNG (Stores)\n";
$result = testEndpoint('GET', '/get-cua-hang');
echo "   GET /get-cua-hang: " . $result['status'] . " " . ($result['status'] == 200 ? "✓" : "✗") . "\n";
$testResults['cua_hang_get'] = $result['status'] == 200;

// Test 6: MÓN ĂN (Dishes)
echo "\n6. MÓN ĂN (Dishes)\n";
$result = testEndpoint('GET', '/get-mon-an');
echo "   GET /get-mon-an: " . $result['status'] . " " . ($result['status'] == 200 ? "✓" : "✗") . "\n";
$testResults['mon_an_get'] = $result['status'] == 200;

// Test 7: DOANH NGHIỆP (Enterprise)
echo "\n7. DOANH NGHIỆP (Enterprise)\n";
$result = testEndpoint('GET', '/get-doanh-nghiep');
echo "   GET /get-doanh-nghiep: " . $result['status'] . " " . ($result['status'] == 200 ? "✓" : "✗") . "\n";
$testResults['doanh_nghiep_get'] = $result['status'] == 200;

// Test 8: Check specific GET by ID endpoints
echo "\n8. CHECK GET BY ID ENDPOINTS\n";
$idTests = [
    'Danh Mục' => '/get-danh-muc/1',
    'Bàn Ăn' => '/get-ban-an-chi-tiet/1',
    'Món Phụ' => '/get-mon-phu-chi-tiet/1',
    'Nhân Viên' => '/get-staff-theo-id/1',
    'Cửa Hàng' => '/get-cua-hang-chi-tiet/1',
    'Món Ăn' => '/get-mon-an-chi-tiet/1',
    'Doanh Nghiệp' => '/get-doanh-nghiep-chi-tiet/1',
];

foreach ($idTests as $name => $url) {
    $result = testEndpoint('GET', $url);
    $status = ($result['status'] == 200 || $result['status'] == 404) ? "✓" : "✗";
    echo "   " . $name . " ($url): " . $result['status'] . " " . $status . "\n";
    $testResults[$name] = $result['status'] == 200 || $result['status'] == 404;
}

// Test 9: Check controller methods exist
echo "\n9. CHECKING CONTROLLER METHODS\n";

require 'bootstrap/app.php';

$controllers = [
    'DanhMucController' => ['laydanhsachdanhmuc', 'laydanhmuctheoid', 'taodanhmuc', 'capnhatdanhmuc', 'xoadanhmuc'],
    'BanAnController' => ['laydanhsachbanan', 'laybanantheoid', 'taoban', 'capnhatbanan', 'xoabanan'],
    'MonPhuController' => ['laydanhsachmonphu', 'laychitietmonphu', 'taomonphu', 'capnhatmonphu', 'xoamonphu'],
    'NhanVienController' => ['laytatcanhanvien', 'laynhanvientheoid', 'taonhanvien', 'capnhatnhanvien', 'xoanhanvien'],
    'CuaHangController' => ['laydanhsachcuahang', 'laychitietcuahang', 'taocuahang', 'capnhatcuahang', 'xoacuahang'],
    'MonAnController' => ['laydanhsachmonan', 'laychitietmonan', 'taomonan', 'capnhatmonan', 'xoamonan'],
    'DoanhNghiepController' => ['laydanhsachdoanhnghiep', 'laychitietdoanhnghiep', 'taodoanhnghiep', 'capnhatdoanhnghiep', 'xoadoanhnghiep'],
];

foreach ($controllers as $controller => $methods) {
    $className = 'App\\Http\\Controllers\\' . $controller;
    echo "\n   " . $controller . ":\n";
    
    if (!class_exists($className)) {
        echo "      ✗ Controller not found\n";
        continue;
    }
    
    $class = new ReflectionClass($className);
    foreach ($methods as $method) {
        $methodExists = $class->hasMethod($method);
        $symbol = $methodExists ? "✓" : "✗";
        echo "      $symbol $method\n";
        $testResults[$controller . '::' . $method] = $methodExists;
    }
}

// Summary
echo "\n========== SUMMARY ==========\n";
$passed = array_sum($testResults);
$total = count($testResults);
$percentage = ($passed / $total) * 100;
echo "Passed: $passed/$total (" . round($percentage, 1) . "%)\n";

if ($percentage == 100) {
    echo "✓ All checks passed!\n";
} else {
    echo "✗ Some checks failed. Please review the output above.\n";
}
