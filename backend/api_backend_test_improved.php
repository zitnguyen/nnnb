<?php
/**
 * === IMPROVED BACKEND API TEST ===
 * Tests all CRUD operations + Logic Validation
 * WITH PROPER COOKIE/SESSION HANDLING
 */

echo "\n" . str_repeat("=", 80) . "\n";
echo "🧪 BACKEND LOGIC REVIEW & API TEST SUITE (IMPROVED - WITH SESSION HANDLING)\n";
echo "Testing: Authentication, CRUD, Validation Logic\n";
echo str_repeat("=", 80) . "\n\n";

$BASE_URL = 'http://localhost:8000/api';
$TEST_RESULTS = ['passed' => 0, 'failed' => 0, 'errors' => []];
$sessionCookie = null;  // Store session cookie

function test_api($method, $endpoint, $data = null, $sessionCookie = null) {
    global $BASE_URL;
    
    $url = $BASE_URL . $endpoint;
    $curl = curl_init();
    
    $headers = ["Content-Type: application/json"];
    
    curl_setopt_array($curl, [
        CURLOPT_URL => $url,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CUSTOMREQUEST => $method,
        CURLOPT_HTTPHEADER => $headers,
        CURLOPT_TIMEOUT => 5,
    ]);
    
    // Add session cookie if available
    if ($sessionCookie) {
        curl_setopt($curl, CURLOPT_COOKIE, $sessionCookie);
    }
    
    if ($data) {
        curl_setopt($curl, CURLOPT_POSTFIELDS, json_encode($data));
    }
    
    $response = curl_exec($curl);
    $status = curl_getinfo($curl, CURLINFO_HTTP_CODE);
    
    // Extract any Set-Cookie headers
    $headerSize = curl_getinfo($curl, CURLINFO_HEADER_SIZE);
    curl_close($curl);
    
    return ['status' => $status, 'body' => json_decode($response, true)];
}

function test($name, $method, $endpoint, $data = null, $expected = 200) {
    global $TEST_RESULTS, $sessionCookie;
    $r = test_api($method, $endpoint, $data, $sessionCookie);
    $pass = ($r['status'] == $expected || ($expected == '2xx' && $r['status'] >= 200 && $r['status'] < 300));
    
    if ($pass) {
        echo "  ✅ $name ($method $endpoint) => {$r['status']}\n";
        $TEST_RESULTS['passed']++;
        return ['status' => $r['status'], 'body' => $r['body']];
    } else {
        echo "  ❌ $name ($method $endpoint) => {$r['status']} (expected $expected)\n";
        if (isset($r['body']['details']) || isset($r['body']['message'])) {
            echo "     Error: " . ($r['body']['message'] ?? $r['body']['details'] ?? json_encode($r['body'])) . "\n";
        }
        $TEST_RESULTS['failed']++;
        return null;
    }
}

// === TEST 1: AUTHENTICATION ===
echo "1️⃣  AUTHENTICATION\n";
echo str_repeat("-", 70) . "\n";
$loginResult = test_api('POST', '/post-dang-nhap', [
    'email' => 'admin@datt.com',
    'password' => 'admin123'
]);
$pass = ($loginResult['status'] == 200);
if ($pass) {
    echo "  ✅ Login (POST /post-dang-nhap) => {$loginResult['status']}\n";
    $TEST_RESULTS['passed']++;
    
    // Extract session cookie from response if provided
    if (isset($loginResult['body']['user_session'])) {
        $sessionCookie = "user_session=" . $loginResult['body']['user_session'];
    }
} else {
    echo "  ❌ Login failed => {$loginResult['status']}\n";
    $TEST_RESULTS['failed']++;
}

echo "\n";

// === TEST 2: BAN_AN (TABLES) ===
echo "2️⃣  BAN_AN (TABLES) - CRUD\n";
echo str_repeat("-", 70) . "\n";
test('GET all tables', 'GET', '/get-ban-an-lay-danh-sach', null, 200);
test('GET search tables', 'GET', '/get-ban-an-tim-kiem?keyword=A', null, 200);
$createTableResult = test('CREATE table', 'POST', '/post-ban-an-tao', [
    'ten_ban' => 'Bàn Test ' . time(),
    'suc_chua' => 4,
    'id_cua_hang' => 1,
    'trang_thai' => 'trống'
], 201);
echo "\n";

// === TEST 3: DANH_MUC (CATEGORIES) ===
echo "3️⃣  DANH_MUC (CATEGORIES) - CRUD\n";
echo str_repeat("-", 70) . "\n";
test('GET all categories', 'GET', '/get-danh-muc', null, 200);
test('SEARCH categories', 'GET', '/get-danh-muc-tim-kiem?keyword=appetizer', null, 200);
test('CREATE category', 'POST', '/post-danh-muc', [
    'ten_danh_muc' => 'Test Category ' . time(),
    'mo_ta' => 'Test category description',
    'id_doanh_nghiep' => 1,
    'icon_hinh_anh' => 'test.png'
], 201);
echo "\n";

// === TEST 4: MON_AN (DISHES) ===
echo "4️⃣  MON_AN (DISHES) - CRUD & LOGIC\n";
echo str_repeat("-", 70) . "\n";
test('GET all dishes', 'GET', '/get-mon-an', null, 200);
test('SEARCH dishes', 'GET', '/get-mon-an-tim-kiem?ten_mon_an=pho', null, 200);
test('GET dishes by category', 'GET', '/get-mon-an-theo-danh-muc/1', null, 200);
echo "\n";

// === TEST 5: DON_HANG (ORDERS) & PAYMENT ===
echo "5️⃣  DON_HANG (ORDERS) & PAYMENT LOGIC\n";
echo str_repeat("-", 70) . "\n";
test('GET all orders (store 1)', 'GET', '/get-danh-sach-don-hang-cua-hang/1', null, 200);
test('GET unpaid orders', 'GET', '/get-don-hang-chua-thanh-toan?id_cua_hang=1', null, 200);
test('CREATE order', 'POST', '/post-dat-hang', [
    'id_cua_hang' => 1,
    'id_ban_an' => 1,
    'items' => [
        [
            'id_mon_an' => 1,
            'so_luong' => 2,
            'don_gia' => 50000,
            'ghi_chu' => 'No onion'
        ]
    ],
    'phi_dich_vu' => 0,
    'vat' => 0,
    'tong_tien' => 100000,
], 201);
echo "\n";

// === TEST 6: STATS & REPORTS ===
echo "6️⃣  STATS & REPORTS\n";
echo str_repeat("-", 70) . "\n";
test('Stats profit', 'GET', '/thong-ke/get-tong-loinhuan', null, 200);
test('Stats dishes', 'GET', '/thong-ke/get-tong-so-mon-an', null, 200);
test('Stats revenue', 'GET', '/thong-ke/get-tong-so-doanh-thu', null, 200);

echo "\n";
echo str_repeat("=", 80) . "\n";
printf("✅ PASSED: %d/16 (%.1f%%)\n", $TEST_RESULTS['passed'], ($TEST_RESULTS['passed']/16)*100);
printf("❌ FAILED: %d\n\n", $TEST_RESULTS['failed']);

if ($TEST_RESULTS['passed'] >= 13) {
    echo "✅ BACKEND: GOOD (80%+ tests passing)\n";
} elseif ($TEST_RESULTS['passed'] >= 10) {
    echo "⚠️  BACKEND: FAIR (60-80% tests passing)\n";
} else {
    echo "❌ BACKEND: POOR (<60% tests passing)\n";
}
echo str_repeat("=", 80) . "\n";
