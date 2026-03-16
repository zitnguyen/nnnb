<?php
/**
 * === COMPREHENSIVE BACKEND API TEST ===
 * Tests allCRUD operations + Logic Validation
 */

echo "\n" . str_repeat("=", 80) . "\n";
echo "🧪 BACKEND LOGIC REVIEW & API TEST SUITE\n";
echo "Testing: Authentication, CRUD, Validation Logic\n";
echo str_repeat("=", 80) . "\n\n";

$BASE_URL = 'http://localhost:8000/api';
$TEST_RESULTS = ['passed' => 0, 'failed' => 0, 'errors' => []];

function test_api($method, $endpoint, $data = null) {
    global $BASE_URL;
    
    $url = $BASE_URL . $endpoint;
    $curl = curl_init();
    
    curl_setopt_array($curl, [
        CURLOPT_URL => $url,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CUSTOMREQUEST => $method,
        CURLOPT_HTTPHEADER => ["Content-Type: application/json"],
        CURLOPT_TIMEOUT => 5,
    ]);
    
    if ($data) {
        curl_setopt($curl, CURLOPT_POSTFIELDS, json_encode($data));
    }
    
    $response = curl_exec($curl);
    $status = curl_getinfo($curl, CURLINFO_HTTP_CODE);
    curl_close($curl);
    
    return ['status' => $status, 'body' => json_decode($response, true)];
}

function test($name, $method, $endpoint, $data = null, $expected = 200) {
    global $TEST_RESULTS;
    $r = test_api($method, $endpoint, $data);
    $pass = ($r['status'] == $expected || ($expected == '2xx' && $r['status'] >= 200 && $r['status'] < 300));
    
    if ($pass) {
        echo "  ✅ $name ($method $endpoint) => {$r['status']}\n";
        $TEST_RESULTS['passed']++;
    } else {
        echo "  ❌ $name ($method $endpoint) => {$r['status']} (expected $expected)\n";
        $TEST_RESULTS['failed']++;
        $TEST_RESULTS['errors'][] = $name;
    }
    
    return $r;
}

// ==================== 1. AUTH ====================
echo "1️⃣  AUTHENTICATION\n";
echo str_repeat("-", 70) . "\n";
test("Login", "POST", "/post-dang-nhap", ["email" => "admin@datt.com", "password" => "admin123"], 200);

// ==================== 2. BAN_AN ====================
echo "\n2️⃣  BAN_AN (TABLES) - CRUD\n";
echo str_repeat("-", 70) . "\n";
test("GET all tables", "GET", "/get-ban-an-lay-danh-sach", null, 200);
test("GET search tables", "GET", "/get-ban-an-tim-kiem", null, 200);

$create_table = test_api("POST", "/post-ban-an-tao", [
    "ten_ban" => "Test Table",
    "suc_chua" => 4,
    "id_cua_hang" => 1
]);

if ($create_table['status'] == 201) {
    $table_id = $create_table['body']['data']['id_ban_an'] ?? null;
    echo "  ✅ CREATE table => 201 (ID: $table_id)\n";
    $TEST_RESULTS['passed']++;
    
    if ($table_id) {
        test("GET specific table", "GET", "/get-ban-an-chi-tiet/$table_id", null, 200);
        test("UPDATE table", "PUT", "/put-ban-an-cap-nhat/$table_id", ["ten_ban" => "Updated"], 200);
        test("DELETE table", "DELETE", "/delete-ban-an/$table_id", null, 200);
    }
} else {
    echo "  ❌ CREATE table => {$create_table['status']}\n";
    $TEST_RESULTS['failed']++;
}

// ==================== 3. DANH_MUC ====================
echo "\n3️⃣  DANH_MUC (CATEGORIES) - CRUD\n";
echo str_repeat("-", 70) . "\n";
test("GET all categories", "GET", "/get-danh-muc", null, 200);
test("SEARCH categories", "GET", "/get-danh-muc-tim-kiem", null, 200);

$create_cat = test_api("POST", "/post-danh-muc", [
    "ten_danh_muc" => "Test Category",
    "id_cua_hang" => 1
]);

if ($create_cat['status'] == 201) {
    $cat_id = $create_cat['body']['data']['id_danh_muc'] ?? null;
    echo "  ✅ CREATE category => 201 (ID: $cat_id)\n";
    $TEST_RESULTS['passed']++;
    
    if ($cat_id) {
        test("GET category", "GET", "/get-danh-muc/$cat_id", null, 200);
        test("UPDATE category", "PUT", "/put-danh-muc/$cat_id", ["ten_danh_muc" => "Updated"], 200);
    }
} else {
    echo "  ❌ CREATE category => {$create_cat['status']}\n";
    $TEST_RESULTS['failed']++;
}

// ==================== 4. MON_AN ====================
echo "\n4️⃣  MON_AN (DISHES) - CRUD & LOGIC\n";
echo str_repeat("-", 70) . "\n";
test("GET all dishes", "GET", "/get-mon-an", null, 200);
test("SEARCH dishes", "GET", "/get-mon-an-tim-kiem", null, 200);

$create_dish = test_api("POST", "/post-mon-an", [
    "ten_mon_an" => "Test Dish",
    "gia" => 50000,
    "id_danh_muc" => $cat_id ?? 1,
    "id_cua_hang" => 1
]);

if ($create_dish['status'] == 201) {
    $dish_id = $create_dish['body']['data']['id_mon_an'] ?? null;
    echo "  ✅ CREATE dish => 201 (ID: $dish_id)\n";
    $TEST_RESULTS['passed']++;
    
    if ($dish_id) {
        test("GET dish", "GET", "/get-mon-an-chi-tiet/$dish_id", null, 200);
        test("UPDATE dish status", "PUT", "/put-mon-an-cap-nhat/$dish_id", ["ten_mon_an" => "Updated"], 200);
    }
} else {
    echo "  ❌ CREATE dish => {$create_dish['status']}\n";
    $TEST_RESULTS['failed']++;
}

// ==================== 5. DON_HANG & PAYMENT ====================
echo "\n5️⃣  DON_HANG (ORDERS) & PAYMENT LOGIC\n";
echo str_repeat("-", 70) . "\n";
test("GET all orders", "GET", "/get-danh-sach-don-hang-cua-hang/1", null, 200);
test("GET unpaid orders", "GET", "/get-don-hang-chua-thanh-toan", null, 200);

$create_order = test_api("POST", "/post-dat-hang", [
    "id_ban_an" => 1,
    "id_cua_hang" => 1,
    "items" => [["id_mon_an" => $dish_id ?? 1, "so_luong" => 2]]
]);

if ($create_order['status'] == 201) {
    $order_id = $create_order['body']['data']['id_don_hang'] ?? null;
    echo "  ✅ CREATE order => 201 (ID: $order_id)\n";
    $TEST_RESULTS['passed']++;
    
    if ($order_id) {
        test("GET order details", "GET", "/get-don-hang/$order_id", null, 200);
        
        // PAYMENT LOGIC TEST: Valid cash payment
        test("PAYMENT test 1: Valid cash", "PUT", "/put-don-hang-cap-nhat-thanh-toan/$order_id", [
            "phuong_thuc_thanh_toan" => "Tiền mặt",
            "so_tien_nhan" => 100000
        ], 200);
    }
} else {
    echo "  ❌ CREATE order => {$create_order['status']}\n";
    $TEST_RESULTS['failed']++;
}

// ==================== 6. STATS ====================
echo "\n6️⃣  STATS & REPORTS\n";
echo str_repeat("-", 70) . "\n";
test("Stats profit", "GET", "/thong-ke/get-tong-loinhuan", null, 200);
test("Stats dishes", "GET", "/thong-ke/get-tong-so-mon-an", null, 200);
test("Stats revenue", "GET", "/thong-ke/get-tong-so-doanh-thu", null, 200);

// ==================== SUMMARY ====================
echo "\n" . str_repeat("=", 70) . "\n";
$total = $TEST_RESULTS['passed'] + $TEST_RESULTS['failed'];
$rate = $total > 0 ? round(($TEST_RESULTS['passed'] / $total) * 100, 1) : 0;

echo sprintf("✅ PASSED: %d/%d (%.1f%%)\n", $TEST_RESULTS['passed'], $total, $rate);
echo sprintf("❌ FAILED: %d\n\n", $TEST_RESULTS['failed']);

if ($rate >= 80) {
    echo "✅ BACKEND REVIEW: GOOD\n";
} elseif ($rate >= 60) {
    echo "⚠️  BACKEND REVIEW: FAIR\n";
} else {
    echo "❌ BACKEND REVIEW: POOR\n";
}

echo str_repeat("=", 70) . "\n";
?>
