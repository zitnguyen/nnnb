<?php
/**
 * === FINAL BACKEND API TEST - FULL CRUD ===
 * Uses CURLOPT_COOKIEJAR to maintain sessions. Tests Create, Read, Update, Delete for each resource.
 */

echo "\n" . str_repeat("=", 80) . "\n";
echo "🧪 BACKEND API TEST - FULL CRUD (Create, Read, Update, Delete)\n";
echo str_repeat("=", 80) . "\n\n";

$BASE_URL = 'http://localhost:8000/api';
$TEST_RESULTS = ['passed' => 0, 'failed' => 0];
$cookieFile = tempnam(sys_get_temp_dir(), 'curl_');

function test_api_with_cookies($method, $endpoint, $data = null, $multipart = false) {
    global $BASE_URL, $cookieFile;
    
    $url = $BASE_URL . $endpoint;
    $curl = curl_init();
    
    $headers = $multipart ? [] : ["Content-Type: application/json"];
    curl_setopt_array($curl, [
        CURLOPT_URL => $url,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CUSTOMREQUEST => $method,
        CURLOPT_HTTPHEADER => $headers,
        CURLOPT_TIMEOUT => 15,
        CURLOPT_CONNECTTIMEOUT => 10,
        CURLOPT_COOKIEJAR => $cookieFile,
        CURLOPT_COOKIEFILE => $cookieFile,
    ]);
    
    if ($data !== null) {
        if ($multipart && is_array($data)) {
            curl_setopt($curl, CURLOPT_POSTFIELDS, $data);
        } else {
            curl_setopt($curl, CURLOPT_POSTFIELDS, json_encode($data));
        }
    }
    
    $response = curl_exec($curl);
    $status = curl_getinfo($curl, CURLINFO_HTTP_CODE);
    $errno = curl_errno($curl);
    curl_close($curl);
    
    if ($errno != 0) {
        return ['status' => 0, 'body' => ['error' => 'Curl error: ' . $errno]];
    }
    return ['status' => $status, 'body' => json_decode($response, true)];
}

function test($name, $method, $endpoint, $data = null, $expected = 200, $multipart = false) {
    global $TEST_RESULTS;
    $r = test_api_with_cookies($method, $endpoint, $data, $multipart);
    $pass = ($r['status'] == $expected || ($expected == '2xx' && $r['status'] >= 200 && $r['status'] < 300));
    
    if ($pass) {
        echo "  ✅ $name => {$r['status']}\n";
        $TEST_RESULTS['passed']++;
    } else {
        echo "  ❌ $name => {$r['status']} (expected $expected)\n";
        if (isset($r['body']['message'])) echo "     " . substr($r['body']['message'], 0, 80) . "\n";
        if (isset($r['body']['thong_bao'])) echo "     " . substr($r['body']['thong_bao'], 0, 80) . "\n";
        if (!empty($r['body']['errors'])) echo "     errors: " . json_encode($r['body']['errors']) . "\n";
        $TEST_RESULTS['failed']++;
    }
    return $r;
}

// === TEST 1: AUTHENTICATION ===
echo "1️⃣  AUTHENTICATION\n";
echo str_repeat("-", 70) . "\n";
test('Login', 'POST', '/post-dang-nhap', [
    'email' => 'admin@datt.com',
    'password' => 'admin123'
], 200);
echo "\n";

// === TEST 2: BAN_AN (FULL CRUD) ===
echo "2️⃣  BAN_AN (TABLES) - CRUD\n";
echo str_repeat("-", 70) . "\n";
test('GET all tables', 'GET', '/get-ban-an-lay-danh-sach', null, 200);
test('Search tables', 'GET', '/get-ban-an-tim-kiem?keyword=B', null, 200);
$rCreate = test('CREATE table', 'POST', '/post-ban-an-tao', [
    'ten_ban' => 'Table_' . time(),
    'suc_chua' => 2,
    'id_cua_hang' => 1,
    'trang_thai' => 'Trống'
], 201);
$idBanAn = $rCreate['body']['data']['id_ban_an'] ?? null;
if ($idBanAn) {
    test('READ table by id', 'GET', "/get-ban-an-chi-tiet/{$idBanAn}", null, 200);
    test('UPDATE table', 'PUT', "/put-ban-an-cap-nhat/{$idBanAn}", [
        'ten_ban' => 'Table_Updated_' . time(),
        'suc_chua' => 4,
        'trang_thai' => 'Trống'
    ], 200);
    test('DELETE table', 'DELETE', "/delete-ban-an/{$idBanAn}", null, 200);
} else {
    echo "     (Skip READ/UPDATE/DELETE: no id from CREATE)\n";
}
echo "\n";

// === TEST 3: DANH_MUC (FULL CRUD) ===
echo "3️⃣  DANH_MUC (CATEGORIES) - CRUD\n";
echo str_repeat("-", 70) . "\n";
test('GET all categories', 'GET', '/get-danh-muc', null, 200);
test('Search categories', 'GET', '/get-danh-muc-tim-kiem?q=test', null, 200);
$rCat = test('CREATE category', 'POST', '/post-danh-muc', [
    'ten_danh_muc' => 'Category_' . time(),
    'mo_ta' => 'Test',
    'id_doanh_nghiep' => 1,
], 201);
$idDanhMuc = $rCat['body']['du_lieu']['id_danh_muc'] ?? null;
if ($idDanhMuc) {
    test('READ category by id', 'GET', "/get-danh-muc/{$idDanhMuc}", null, 200);
    test('UPDATE category', 'PUT', "/put-danh-muc/{$idDanhMuc}", [
        'ten_danh_muc' => 'Category_Updated_' . time(),
        'mo_ta' => 'Updated',
    ], 200);
    test('DELETE category', 'DELETE', "/delete-danh-muc/{$idDanhMuc}", null, 200);
} else {
    echo "     (Skip READ/UPDATE/DELETE: no id from CREATE)\n";
}
echo "\n";

// === TEST 4: MON_AN (FULL CRUD) ===
echo "4️⃣  MON_AN (DISHES) - CRUD\n";
echo str_repeat("-", 70) . "\n";
test('GET all dishes', 'GET', '/get-mon-an', null, 200);
test('GET dishes by category', 'GET', '/get-mon-an-theo-danh-muc/1', null, 200);
$idDanhMucForMon = $idDanhMuc ?? 1;
$tmpPng = tempnam(sys_get_temp_dir(), 'img') . '.png';
file_put_contents($tmpPng, base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='));
$multipartMon = [
    'id_danh_muc' => $idDanhMucForMon,
    'ten_mon_an' => 'Mon_Test_' . time(),
    'gia' => 30000,
    'mo_ta' => 'Test',
    'image' => new CURLFile($tmpPng, 'image/png', 'test.png'),
];
$rMonCreate = test_api_with_cookies('POST', '/post-mon-an', $multipartMon, true);
@unlink($tmpPng);
$idMonCreated = null;
if ($rMonCreate['status'] == 201 && isset($rMonCreate['body']['data']['id_mon_an'])) {
    $idMonCreated = $rMonCreate['body']['data']['id_mon_an'];
    echo "  ✅ CREATE dish (multipart) => 201\n";
    $TEST_RESULTS['passed']++;
} else {
    echo "  ❌ CREATE dish => " . ($rMonCreate['status'] ?? 0) . " (expected 201)\n";
    $TEST_RESULTS['failed']++;
}
if ($idMonCreated) {
    test('READ dish by id', 'GET', "/get-mon-an-chi-tiet/{$idMonCreated}", null, 200);
    test('UPDATE dish', 'PUT', "/put-mon-an-cap-nhat/{$idMonCreated}", [
        'ten_mon_an' => 'Mon_Updated_' . time(),
        'gia' => 35000,
        'mo_ta' => 'Updated by test',
    ], 200);
    test('DELETE dish', 'DELETE', "/delete-mon-an/{$idMonCreated}", null, 200);
}
echo "\n";

// === TEST 5: DON_HANG (FULL CRUD) ===
echo "5️⃣  DON_HANG (ORDERS) - CRUD\n";
echo str_repeat("-", 70) . "\n";
test('GET all orders', 'GET', '/get-danh-sach-don-hang-cua-hang/1', null, 200);
test('GET unpaid orders', 'GET', '/get-don-hang-chua-thanh-toan?id_cua_hang=1', null, 200);
$rTempBan = test_api_with_cookies('POST', '/post-ban-an-tao', [
    'ten_ban' => 'Ban_OrderTest_' . time(),
    'suc_chua' => 2,
    'id_cua_hang' => 1,
    'trang_thai' => 'Trống',
], false);
$idBanForOrder = $rTempBan['body']['data']['id_ban_an'] ?? null;
if (!$idBanForOrder) {
    echo "  ⏭️ CREATE order (skip: need a table first)\n";
} else {
    $rOrder = test('CREATE order', 'POST', '/post-dat-hang', [
        'id_cua_hang' => 1,
        'id_ban_an' => $idBanForOrder,
        'items' => [],
        'phi_dich_vu' => 0,
        'vat' => 0,
        'tong_tien' => 0,
    ], 201);
    $idDonHang = $rOrder['body']['du_lieu']['id_don_hang'] ?? null;
    if ($idDonHang) {
        test('READ order by id', 'GET', "/get-don-hang/{$idDonHang}", null, 200);
        test('UPDATE order status', 'PUT', "/put-don-hang-cap-nhat-trang-thai/{$idDonHang}", [
            'status_code' => 1,
        ], 200);
        test('CANCEL order (huy)', 'PUT', "/put-huy-don-hang/{$idDonHang}", [
            'li_do_huy' => 'Test CRUD - huy don',
        ], 200);
    }
    test_api_with_cookies('DELETE', "/delete-ban-an/{$idBanForOrder}", null, false);
}
echo "\n";

// === TEST 6: STATS ===
echo "6️⃣  STATS\n";
echo str_repeat("-", 70) . "\n";
test('Stats revenue', 'GET', '/thong-ke/get-tong-so-doanh-thu', null, 200);
test('Stats dishes', 'GET', '/thong-ke/get-tong-so-mon-an', null, 200);
test('Stats profit', 'GET', '/thong-ke/get-tong-loinhuan', null, 200);

$totalTests = $TEST_RESULTS['passed'] + $TEST_RESULTS['failed'];
echo "\n" . str_repeat("=", 80) . "\n";
printf("RESULT: %d/%d passed (%.1f%%)\n\n",
    $TEST_RESULTS['passed'],
    $totalTests,
    $totalTests ? ($TEST_RESULTS['passed'] / $totalTests) * 100 : 0
);

if (file_exists($cookieFile)) {
    unlink($cookieFile);
}

if ($TEST_RESULTS['passed'] >= (int)(0.8 * $totalTests)) {
    echo "✅ BACKEND STATUS: GOOD (80%+ passing)\n";
} elseif ($TEST_RESULTS['passed'] >= (int)(0.6 * $totalTests)) {
    echo "⚠️  BACKEND STATUS: FAIR (60-80% passing)\n";
} else {
    echo "❌ BACKEND STATUS: NEEDS WORK (<60% passing)\n";
}
echo str_repeat("=", 80) . "\n";
