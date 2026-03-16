<?php
// Complete Danh Mục CRUD Test with Read, Update, Delete

require 'vendor/autoload.php';

$base_url = 'http://localhost:8000/api';
$session_id = "2"; // Account 2 (admin)

function make_request($method, $endpoint, $data = null, $session_id) {
    $url = "http://localhost:8000/api$endpoint";
    
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_CUSTOMREQUEST, $method);
    
    if ($data) {
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
    }
    
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Content-Type: application/json',
        "Cookie: user_session=$session_id",
    ]);
    
    $response = curl_exec($ch);
    $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    return [
        'status' => $http_code,
        'response' => json_decode($response, true)
    ];
}

echo "========== DANH MỤC FULL CRUD TEST ==========\n\n";

// 1️⃣ LIST
echo "1️⃣ LIST: GET /get-danh-muc\n";
$list_result = make_request('GET', '/get-danh-muc', null, $session_id);
echo "Status: {$list_result['status']} " . ($list_result['status'] == 200 ? "✅" : "❌") . "\n";

// 2️⃣ CREATE
echo "\n2️⃣ CREATE: POST /post-danh-muc\n";
$test_name = "Test Category " . date('H:i:s');
$create_data = [
    'ten_danh_muc' => $test_name,
    'mo_ta' => 'Test category for full workflow'
];
echo "Request: " . json_encode($create_data) . "\n";
$create_result = make_request('POST', '/post-danh-muc', $create_data, $session_id);
echo "Status: {$create_result['status']} " . ($create_result['status'] == 201 ? "✅" : "❌") . "\n";

// Extract created ID
$created_id = null;
if ($create_result['response'] && isset($create_result['response']['du_lieu'])) {
    $created_id = $create_result['response']['du_lieu']['id_danh_muc'] ?? null;
    echo "Created ID: $created_id" . ($created_id ? " ✅" : " ❌") . "\n";
}

if (!$created_id) {
    echo "ERROR: Could not extract created ID from response\n";
    echo "Response: " . json_encode($create_result['response']) . "\n";
    exit(1);
}

// 3️⃣ READ (GET by ID)
echo "\n3️⃣ READ: GET /get-danh-muc/$created_id\n";
$read_result = make_request('GET', "/get-danh-muc/$created_id", null, $session_id);
echo "Status: {$read_result['status']} " . ($read_result['status'] == 200 ? "✅" : "❌") . "\n";
if ($read_result['response'] && isset($read_result['response']['du_lieu'])) {
    echo "Found: {$read_result['response']['du_lieu']['ten_danh_muc']} ✅\n";
}

// 4️⃣ UPDATE
echo "\n4️⃣ UPDATE: PUT /put-danh-muc/$created_id\n";
$update_data = [
    'ten_danh_muc' => 'Updated Category ' . date('H:i:s'),
    'mo_ta' => 'Updated description'
];
echo "Request: " . json_encode($update_data) . "\n";
$update_result = make_request('PUT', "/put-danh-muc/$created_id", $update_data, $session_id);
echo "Status: {$update_result['status']} " . ($update_result['status'] == 200 ? "✅" : "❌") . "\n";

// 5️⃣ DELETE (soft delete via active=0)
echo "\n5️⃣ DELETE: DELETE /delete-danh-muc/$created_id\n";
$delete_result = make_request('DELETE', "/delete-danh-muc/$created_id", null, $session_id);
echo "Status: {$delete_result['status']} " . ($delete_result['status'] == 200 ? "✅" : "❌") . "\n";

// Verify soft delete
echo "\n📋 Verify soft delete by checking active status:\n";
$verify_result = make_request('GET', "/get-danh-muc/$created_id", null, $session_id);
if ($verify_result['response'] && isset($verify_result['response']['du_lieu']['active'])) {
    $active = $verify_result['response']['du_lieu']['active'];
    echo "Active status: $active " . ($active == 0 ? "✅ (soft deleted)" : "❌ (should be 0)") . "\n";
}

echo "\n========== DANH MỤC FULL CRUD TEST COMPLETE ==========\n";
?>
