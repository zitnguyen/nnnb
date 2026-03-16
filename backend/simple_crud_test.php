<?php
// Simple CRUD test for admin endpoints

$baseUrl = 'http://localhost:8000/api';

function test($method, $path, $expectedStatus = 200, $data = null) {
    global $baseUrl;
    
    $ch = curl_init($baseUrl . $path);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_CUSTOMREQUEST, $method);
    curl_setopt($ch, CURLOPT_TIMEOUT, 5);
    curl_setopt($ch, CURLOPT_COOKIE, 'user_session=1');
    
    if ($data) {
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
        curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
    }
    
    $response = curl_exec($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    $status = $code == $expectedStatus ? "✓" : "✗";
    return " $status $method $path => $code";
}

echo "========== ADMIN CRUD OPERATIONS TEST ==========\n\n";

echo "DANH MỤC (Categories):\n";
echo test('GET', '/get-danh-muc', 200) . "\n";
echo test('GET', '/get-danh-muc/1', 200) . "\n";
echo test('GET', '/get-danh-muc/999', 404) . "\n";

echo "\nBÀN ĂN (Tables):\n";
echo test('GET', '/get-ban-an-lay-danh-sach', 200) . "\n";
echo test('GET', '/get-ban-an-chi-tiet/1', 200) . "\n";

echo "\nMÓN PHỤ (Sides):\n";
echo test('GET', '/get-mon-phu', 200) . "\n";
echo test('GET', '/get-mon-phu-chi-tiet/1') . "\n";

echo "\nNHÂN VIÊN (Staff):\n";
echo test('GET', '/get-staff', 200) . "\n";
echo test('GET', '/get-staff-theo-id/1', 200) . "\n";

echo "\nCỬA HÀNG (Stores):\n";
echo test('GET', '/get-cua-hang', 200) . "\n";
echo test('GET', '/get-cua-hang-chi-tiet/1') . "\n";

echo "\nMÓN ĂN (Dishes):\n";
echo test('GET', '/get-mon-an', 200) . "\n";
echo test('GET', '/get-mon-an-chi-tiet/1') . "\n";

echo "\nDOANH NGHIỆP (Enterprise):\n";
echo test('GET', '/get-doanh-nghiep', 200) . "\n";
echo test('GET', '/get-doanh-nghiep-chi-tiet/1', 200) . "\n";

echo "\n========== GET BY ID Status ==========\n";
echo "Check which GET by ID endpoints return errors\n";
