<?php
// Test Danh Mục CRUD Workflow after fix

$baseUrl = 'http://localhost:8000/api';
$sessionCookie = 'user_session=1';

function request($method, $path, $data = null) {
    global $baseUrl, $sessionCookie;
    
    $ch = curl_init($baseUrl . $path);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_CUSTOMREQUEST, $method);
    curl_setopt($ch, CURLOPT_TIMEOUT, 5);
    curl_setopt($ch, CURLOPT_COOKIE, $sessionCookie);
    
    if ($data) {
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
        curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
    }
    
    $response = curl_exec($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    return ['code' => $code, 'data' => json_decode($response, true)];
}

echo "========== DANH MỤC CRUD WORKFLOW TEST ==========\n\n";

// LIST
echo "1️⃣ LIST: GET /get-danh-muc\n";
$listResp = request('GET', '/get-danh-muc');
echo "   Status: {$listResp['code']} " . ($listResp['code'] == 200 ? "✅" : "❌") . "\n";
$count = count($listResp['data']['data'] ?? []);
echo "   Found: $count categories\n\n";

// CREATE
echo "2️⃣ CREATE: POST /post-danh-muc\n";
$newData = [
    'ten_danh_muc' => 'Test Category ' . date('H:i:s'),
    'mo_ta' => 'Test category for workflow'
];
echo "   Request: " . json_encode($newData, JSON_PRETTY_PRINT) . "\n";
$createResp = request('POST', '/post-danh-muc', $newData);
echo "   Status: {$createResp['code']} " . (in_array($createResp['code'], [200, 201]) ? "✅" : "❌") . "\n";
if (isset($createResp['data']['data'])) {
    echo "   Response: " . json_encode($createResp['data']['data'], JSON_PRETTY_PRINT) . "\n";
}
$createdId = $createResp['data']['data']['id_danh_muc'] ?? $createResp['data']['id_danh_muc'] ?? null;
echo "   Created ID: " . ($createdId ?? "Not found") . "\n\n";

if ($createdId) {
    // READ
    echo "3️⃣ READ: GET /get-danh-muc/{$createdId}\n";
    $readResp = request('GET', '/get-danh-muc/' . $createdId);
    echo "   Status: {$readResp['code']} " . ($readResp['code'] == 200 ? "✅" : "❌") . "\n";
    if (isset($readResp['data']['data'])) {
        echo "   Name: {$readResp['data']['data']['ten_danh_muc']}\n";
    }
    echo "\n";

    // UPDATE
    echo "4️⃣ UPDATE: PUT /put-danh-muc/{$createdId}\n";
    $updateData = [
        'ten_danh_muc' => 'Updated ' . date('H:i:s'),
        'mo_ta' => 'Updated description'
    ];
    $updateResp = request('PUT', '/put-danh-muc/' . $createdId, $updateData);
    echo "   Status: {$updateResp['code']} " . (in_array($updateResp['code'], [200, 201]) ? "✅" : "❌") . "\n";
    if (isset($updateResp['data']['data'])) {
        echo "   Updated Name: {$updateResp['data']['data']['ten_danh_muc']}\n";
    }
    echo "\n";

    // DELETE
    echo "5️⃣ DELETE: DELETE /delete-danh-muc/{$createdId}\n";
    $deleteResp = request('DELETE', '/delete-danh-muc/' . $createdId);
    echo "   Status: {$deleteResp['code']} " . (in_array($deleteResp['code'], [200, 201, 204]) ? "✅" : "❌") . "\n";
    echo "   Message: {$deleteResp['data']['message']}\n\n";

    // VERIFY deletion
    echo "6️⃣ VERIFY: GET /get-danh-muc/{$createdId} (should return 404 or empty)\n";
    $verifyResp = request('GET', '/get-danh-muc/' . $createdId);
    if ($verifyResp['code'] == 404 || !isset($verifyResp['data']['data'])) {
        echo "   ✅ Deletion confirmed\n";
    } else {
        echo "   ⚠️ Item still exists (soft delete)\n";
    }
}

echo "\n========== DANH MỤC WORKFLOW COMPLETE ==========\n";
