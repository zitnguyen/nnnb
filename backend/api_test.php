#!/usr/bin/env php
<?php
/**
 * DATT Booking API Test Suite
 * Test tất cả endpoints của hệ thống
 */

// Colors for output
class Color {
    const GREEN = "\033[32m";
    const RED = "\033[31m";
    const YELLOW = "\033[33m";
    const BLUE = "\033[34m";
    const RESET = "\033[0m";
}

// Configuration
$baseUrl = 'http://localhost:8000/api';
$testData = [
    'test_phone' => '0999999999',
    'test_email' => 'test@datt.local',
];

// Test Results Counter
$results = ['passed' => 0, 'failed' => 0];

function printHeader($title) {
    echo "\n" . str_repeat("=", 60) . "\n";
    echo Color::BLUE . $title . Color::RESET . "\n";
    echo str_repeat("=", 60) . "\n";
}

function printTest($name, $method, $endpoint) {
    echo "\n" . Color::YELLOW . "TEST: $name" . Color::RESET;
    echo "\n  Method: $method | Endpoint: $endpoint";
}

function printResult($success, $message = '', $response = null) {
    global $results;
    if ($success) {
        echo "\n  " . Color::GREEN . "✓ PASS" . Color::RESET;
        $results['passed']++;
    } else {
        echo "\n  " . Color::RED . "✗ FAIL" . Color::RESET;
        $results['failed']++;
    }
    if ($message) {
        echo " - $message";
    }
    if ($response) {
        echo "\n  Response: " . json_encode($response, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    }
}

$sessionCookie = null; // Global cookie storage

function makeRequest($method, $url, $data = null, $headers = []) {
    global $sessionCookie;
    
    $options = [
        'http' => [
            'method' => $method,
            'header' => array_merge([
                'Content-Type: application/json',
                'Accept: application/json'
            ], $headers),
            'timeout' => 10
        ]
    ];
    
    // Add session cookie if available
    if ($sessionCookie) {
        $options['http']['header'][] = "Cookie: $sessionCookie";
    }
    
    if ($data) {
        $options['http']['content'] = json_encode($data);
    }
    
    $context = stream_context_create($options);
    
    try {
        $response = @file_get_contents($url, false, $context);
        
        if ($response === false) {
            if (isset($http_response_header)) {
                preg_match('/HTTP\/\d+\.\d+ (\d+)/', $http_response_header[0], $matches);
                $statusCode = $matches[1] ?? 500;
            } else {
                $statusCode = 0;
            }
            return ['success' => false, 'status' => $statusCode, 'data' => null];
        }
        
        // Extract Set-Cookie header for session persistence
        if (isset($http_response_header)) {
            foreach ($http_response_header as $header) {
                if (strpos($header, 'Set-Cookie:') === 0) {
                    preg_match('/PHPSESSID=([^;]+)/', $header, $matches);
                    if (isset($matches[1])) {
                        $sessionCookie = "PHPSESSID=" . $matches[1];
                    }
                    // Also extract user_session cookie
                    preg_match('/user_session=([^;]+)/', $header, $matches);
                    if (isset($matches[1])) {
                        $sessionCookie = "user_session=" . $matches[1];
                    }
                }
            }
        }
        
        $data = json_decode($response, true);
        return ['success' => true, 'status' => 200, 'data' => $data];
    } catch (Exception $e) {
        return ['success' => false, 'status' => 0, 'error' => $e->getMessage()];
    }
}

// ========================================
// START TESTS
// ========================================

echo Color::BLUE . "\n╔════════════════════════════════════════════════════════════╗\n";
echo "║        DATT BOOKING API TEST SUITE - 2026-03-11        ║\n";
echo "╚════════════════════════════════════════════════════════════╝" . Color::RESET;

// Test 1: Connection Test
printHeader("1. BASIC CONNECTION TEST");
printTest("Server Connection", "GET", "/test-route");
$response = makeRequest('GET', $baseUrl . '/test-route');
printResult($response['success'], $response['status'] === 200 ? 'Server online' : 'Server error');

// Test 2: Authentication Endpoints
printHeader("2. AUTHENTICATION ENDPOINTS");

// Test 2.1: Login
printTest("User Login", "POST", "/post-dang-nhap");
$loginData = [
    'email' => '0901234567',  // Phone or email from tai_khoan table
    'password' => '123456'     // Test password
];
$response = makeRequest('POST', $baseUrl . '/post-dang-nhap', $loginData);
$loginSuccess = $response['success'] && $response['data'] && isset($response['data']['message']);
printResult($loginSuccess, 
    $loginSuccess ? 'Login successful' : 'Check credentials in database',
    $response['data'] ?? $response);

// If login failed, reset session
if (!$loginSuccess) {
    global $sessionCookie;
    $sessionCookie = null;
}

// Test 2.2: Check Login Status
printTest("Check Login Status", "GET", "/get-kiem-tra-dang-nhap");
$response = makeRequest('GET', $baseUrl . '/get-kiem-tra-dang-nhap');
printResult($response['success'], $response['data']['message'] ?? 'Status retrieved');

// Test 3: Danh Muc (Categories) Endpoints
printHeader("3. DANH MỤC (CATEGORIES) ENDPOINTS");

// Test 3.1: Get all categories
printTest("Get All Categories", "GET", "/get-danh-muc");
$response = makeRequest('GET', $baseUrl . '/get-danh-muc');
printResult($response['success'], 'Categories retrieved: ' . (isset($response['data']['tong_so']) ? $response['data']['tong_so'] : 'unknown'));

// Test 3.2: Get categories by store
printTest("Get Categories by Store", "GET", "/get-danh-muc-theo-doanh-nghiep/1");
$response = makeRequest('GET', $baseUrl . '/get-danh-muc-theo-doanh-nghiep/1');
printResult($response['success'], 'Categories by business retrieved');

// Test 3.3: Search categories
printTest("Search Categories", "GET", "/get-danh-muc-tim-kiem?keyword=Bánh");
$response = makeRequest('GET', $baseUrl . '/get-danh-muc-tim-kiem?keyword=Bánh');
printResult($response['success'], 'Search completed');

// Test 4: Món Ăn (Dishes) Endpoints
printHeader("4. MÓN ĂN (DISHES) ENDPOINTS");

// Test 4.1: Get all dishes
printTest("Get All Dishes", "GET", "/get-mon-an");
$response = makeRequest('GET', $baseUrl . '/get-mon-an');
printResult($response['success'], 'Dishes retrieved');

// Test 4.2: Get dish by ID
printTest("Get Dish by ID", "GET", "/get-mon-an-chi-tiet/1");
$response = makeRequest('GET', $baseUrl . '/get-mon-an-chi-tiet/1');
printResult($response['success'], 'Dish detail retrieved');

// Test 4.3: Get dishes by category
printTest("Get Dishes by Category", "GET", "/get-mon-an-theo-danh-muc/1");
$response = makeRequest('GET', $baseUrl . '/get-mon-an-theo-danh-muc/1');
printResult($response['success'], 'Dishes by category retrieved');

// Test 4.4: Search dishes
printTest("Search Dishes", "GET", "/get-mon-an-tim-kiem?keyword=gà");
$response = makeRequest('GET', $baseUrl . '/get-mon-an-tim-kiem?keyword=gà');
printResult($response['success'], 'Dish search completed');

// Test 5: Bàn Ăn (Tables) Endpoints
printHeader("5. BÀN ĂN (TABLES) ENDPOINTS");

// Test 5.1: Get all tables
printTest("Get All Tables", "GET", "/get-ban-an-lay-danh-sach");
$response = makeRequest('GET', $baseUrl . '/get-ban-an-lay-danh-sach');
printResult($response['success'], 'Tables retrieved');

// Test 5.2: Search tables
printTest("Search Tables", "GET", "/get-ban-an-tim-kiem?keyword=Bàn");
$response = makeRequest('GET', $baseUrl . '/get-ban-an-tim-kiem?keyword=Bàn');
printResult($response['success'], 'Table search completed');

// Test 5.3: Get table by ID
printTest("Get Table by ID", "GET", "/get-ban-an-chi-tiet/1");
$response = makeRequest('GET', $baseUrl . '/get-ban-an-chi-tiet/1');
printResult($response['success'], 'Table detail retrieved');

// Test 5.4: Get orders by table
printTest("Get Orders by Table", "GET", "/get-don-hang-theo-ban");
$response = makeRequest('GET', $baseUrl . '/get-don-hang-theo-ban');
printResult($response['success'], 'Orders by table retrieved');

// Test 6: Đơn Hàng (Orders) Endpoints
printHeader("6. ĐƠN HÀNG (ORDERS) ENDPOINTS");

// Test 6.1: Get all orders
printTest("Get All Orders", "GET", "/get-danh-sach-don-hang-cua-hang/1");
$response = makeRequest('GET', $baseUrl . '/get-danh-sach-don-hang-cua-hang/1');
printResult($response['success'], 'Orders retrieved');

// Test 6.2: Get order by ID
printTest("Get Order by ID", "GET", "/get-don-hang/1");
$response = makeRequest('GET', $baseUrl . '/get-don-hang/1');
printResult($response['success'], 'Order detail retrieved');

// Test 6.3: Get unpaid orders
printTest("Get Unpaid Orders", "GET", "/get-don-hang-chua-thanh-toan");
$response = makeRequest('GET', $baseUrl . '/get-don-hang-chua-thanh-toan');
printResult($response['success'], 'Unpaid orders retrieved');

// Test 6.4: Get order status
printTest("Get Order Status", "GET", "/get-trang-thai-mon-an/1");
$response = makeRequest('GET', $baseUrl . '/get-trang-thai-mon-an/1');
printResult($response['success'], 'Order status retrieved');

// Test 7: Món Phụ (Add-ons) Endpoints
printHeader("7. MÓN PHỤ (ADD-ONS) ENDPOINTS");

// Test 7.1: Get add-ons
printTest("Get All Add-ons", "GET", "/get-mon-phu");
$response = makeRequest('GET', $baseUrl . '/get-mon-phu');
printResult($response['success'], 'Add-ons retrieved');

// Test 7.2: Get add-on by ID
printTest("Get Add-on by ID", "GET", "/get-mon-phu-chi-tiet/1");
$response = makeRequest('GET', $baseUrl . '/get-mon-phu-chi-tiet/1');
printResult($response['success'], 'Add-on detail retrieved');

// Test 8: Nhân Viên (Staff) Endpoints
printHeader("8. NHÂN VIÊN (STAFF) ENDPOINTS");

// Test 8.1: Get all staff
printTest("Get All Staff", "GET", "/get-staff");
$response = makeRequest('GET', $baseUrl . '/get-staff');
printResult($response['success'], 'Staff retrieved');

// Test 8.2: Get staff by ID
printTest("Get Staff by ID", "GET", "/get-staff-theo-id/1");
$response = makeRequest('GET', $baseUrl . '/get-staff-theo-id/1');
printResult($response['success'], 'Staff detail retrieved');

// Test 8.3: Search staff
printTest("Search Staff", "GET", "/get-nhan-vien-tim-kiem?keyword=Quản");
$response = makeRequest('GET', $baseUrl . '/get-nhan-vien-tim-kiem?keyword=Quản');
printResult($response['success'], 'Staff search completed');

// Test 9: Cửa Hàng (Stores) Endpoints
printHeader("9. CỬA HÀNG (STORES) ENDPOINTS");

// Test 9.1: Get all stores
printTest("Get All Stores", "GET", "/get-cua-hang");
$response = makeRequest('GET', $baseUrl . '/get-cua-hang');
printResult($response['success'], 'Stores retrieved');

// Test 9.2: Get store by ID
printTest("Get Store by ID", "GET", "/get-cua-hang-chi-tiet/1");
$response = makeRequest('GET', $baseUrl . '/get-cua-hang-chi-tiet/1');
printResult($response['success'], 'Store detail retrieved');

// Test 9.3: Get stores by business
printTest("Get Stores by Business", "GET", "/get-cua-hang-theo-doanh-nghiep/1");
$response = makeRequest('GET', $baseUrl . '/get-cua-hang-theo-doanh-nghiep/1');
printResult($response['success'], 'Stores by business retrieved');

// Test 10: QR Code Endpoints
printHeader("10. QR CODE ENDPOINTS");

// Test 10.1: Get QR code
printTest("Get QR Code", "GET", "/get-tao-qr");
$response = makeRequest('GET', $baseUrl . '/get-tao-qr');
printResult($response['success'], 'QR code generated');

// Test 10.2: Get supported banks
printTest("Get Supported Banks", "GET", "/get-ngan-hang-ho-tro");
$response = makeRequest('GET', $baseUrl . '/get-ngan-hang-ho-tro');
printResult($response['success'], 'Supported banks retrieved');

// Test 11: Thống Kê (Statistics) Endpoints
printHeader("11. THỐNG KÊ (STATISTICS) ENDPOINTS");

// Test 11.1: Get total dishes
printTest("Get Total Dishes", "GET", "/get-mon-an-tong-so/1");
$response = makeRequest('GET', $baseUrl . '/get-mon-an-tong-so/1');
printResult($response['success'], 'Total dishes retrieved');

// Test 11.2: Get total revenue
printTest("Get Total Revenue", "GET", "/get-don-hang-tong-doanh-thu/1");
$response = makeRequest('GET', $baseUrl . '/get-don-hang-tong-doanh-thu/1');
printResult($response['success'], 'Total revenue retrieved');

// Test 11.3: Get total orders
printTest("Get Total Orders", "GET", "/get-don-hang-tong-so/1");
$response = makeRequest('GET', $baseUrl . '/get-don-hang-tong-so/1');
printResult($response['success'], 'Total orders retrieved');

// Test 11.4: Get trending dishes
printTest("Get Trending Dishes", "GET", "/thong-ke/get-mon-an-thinh-hanh");
$response = makeRequest('GET', $baseUrl . '/thong-ke/get-mon-an-thinh-hanh');
printResult($response['success'], 'Trending dishes retrieved');

// Test 12: Doanh Nghiệp (Business) Endpoints
printHeader("12. DOANH NGHIỆP (BUSINESS) ENDPOINTS");

// Test 12.1: Get all businesses
printTest("Get All Businesses", "GET", "/get-doanh-nghiep");
$response = makeRequest('GET', $baseUrl . '/get-doanh-nghiep');
printResult($response['success'], 'Businesses retrieved');

// Test 12.2: Get business by ID
printTest("Get Business by ID", "GET", "/get-doanh-nghiep-chi-tiet/1");
$response = makeRequest('GET', $baseUrl . '/get-doanh-nghiep-chi-tiet/1');
printResult($response['success'], 'Business detail retrieved');

// Test 12.3: Search businesses
printTest("Search Businesses", "GET", "/get-doanh-nghiep-tim-kiem?keyword=DATT");
$response = makeRequest('GET', $baseUrl . '/get-doanh-nghiep-tim-kiem?keyword=DATT');
printResult($response['success'], 'Business search completed');

// Test 13: System Health
printHeader("13. SYSTEM HEALTH CHECK");

// Test 13.1: Database connection
printTest("Database Connection", "GET", "/kiem-tra-ket-noi");
$response = makeRequest('GET', $baseUrl . '/kiem-tra-ket-noi');
printResult($response['success'], 'Database connected');

// ========================================
// FINAL REPORT
// ========================================

printHeader("TEST SUMMARY REPORT");
echo "\n";
echo Color::GREEN . "✓ Passed: " . Color::RESET . $results['passed'] . "\n";
echo Color::RED . "✗ Failed: " . Color::RESET . $results['failed'] . "\n";
$total = $results['passed'] + $results['failed'];
$percentage = $total > 0 ? round(($results['passed'] / $total) * 100, 2) : 0;
echo Color::BLUE . "Total Tests: " . Color::RESET . $total . "\n";
echo Color::YELLOW . "Success Rate: " . Color::RESET . $percentage . "%\n";

if ($results['failed'] === 0) {
    echo "\n" . Color::GREEN . "🎉 ALL TESTS PASSED! 🎉" . Color::RESET . "\n";
} else {
    echo "\n" . Color::YELLOW . "⚠️  Some tests failed. Please review the results above." . Color::RESET . "\n";
}

echo "\n" . str_repeat("=", 60) . "\n";
echo Color::BLUE . "Test completed at: " . date('Y-m-d H:i:s') . Color::RESET . "\n";
echo "API Base URL: $baseUrl\n";
echo str_repeat("=", 60) . "\n\n";
?>
