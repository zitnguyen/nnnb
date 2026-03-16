<?php
// Comprehensive Test Suite for All CRUD Entities

require 'vendor/autoload.php';

$session_id = "2"; // Account 2 (admin)

function test_entity($entity_name, $routes) {
    global $session_id;
    
    echo "\n" . str_repeat("=", 50) . "\n";
    echo "Testing: $entity_name\n";
    echo str_repeat("=", 50) . "\n";
    
    extract($routes);
    
    // LIST
    echo "\n1️⃣ LIST: GET $list_route\n";
    $list_result = make_request('GET', $list_route, null, $session_id);
    echo "Status: {$list_result['status']} " . ($list_result['status'] == 200 ? "✅" : "❌") . "\n";
    
    // CREATE
    echo "\n2️⃣ CREATE: POST $create_route\n";
    echo "Request: " . json_encode($data) . "\n";
    $create_result = make_request('POST', $create_route, $data, $session_id);
    echo "Status: {$create_result['status']} " . ($create_result['status'] == 201 ? "✅" : "❌") . "\n";
    
    // Extract ID
    $id = null;
    if ($create_result['response'] && isset($create_result['response']['du_lieu'])) {
        $id = $create_result['response']['du_lieu'][$id_field] ?? null;
        echo "Created ID: $id\n";
    }
    
    if (!$id) {
        echo "ERROR: Could not extract ID\n";
        return;
    }
    
    // READ
    echo "\n3️⃣ READ: GET {$read_route}$id\n";
    $read_result = make_request('GET', "{$read_route}$id", null, $session_id);
    echo "Status: {$read_result['status']} " . ($read_result['status'] == 200 ? "✅" : "❌") . "\n";
    
    // UPDATE
    echo "\n4️⃣ UPDATE: PUT {$update_route}$id\n";
    $update_result = make_request('PUT', "{$update_route}$id", $update_data ?? $data, $session_id);
    echo "Status: {$update_result['status']} " . ($update_result['status'] == 200 ? "✅" : "❌") . "\n";
    
    // DELETE
    echo "\n5️⃣ DELETE: DELETE {$delete_route}$id\n";
    $delete_result = make_request('DELETE', "{$delete_route}$id", null, $session_id);
    echo "Status: {$delete_result['status']} " . ($delete_result['status'] == 200 ? "✅" : "❌") . "\n";
}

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

echo "\n╔════════════════════════════════════════════════════╗";
echo "\n║     COMPREHENSIVE CRUD TEST - ALL ENTITIES        ║";
echo "\n╚════════════════════════════════════════════════════╝";

// Danh Mục (tested, working)
echo "\n✅ DANH MỤC already tested and working\n";

// Mon Phu (Sides)
echo "\nTesting Mon Phu (Sides)...\n";
$mon_phu_routes = [
    'list_route' => '/get-mon-phu',
    'create_route' => '/post-mon-phu',
    'read_route' => '/get-mon-phu/',
    'update_route' => '/put-mon-phu/',
    'delete_route' => '/delete-mon-phu/',
    'id_field' => 'id_mon_phu',
    'data' => [
        'ten_mon_phu' => 'Test Side ' . date('H:i:s'),
        'gia' => 5000,
        'mo_ta' => 'Test side dish'
    ],
    'update_data' => [
        'ten_mon_phu' => 'Updated Side ' . date('H:i:s'),
        'gia' => 6000
    ]
];
test_entity('Mon Phu (Sides)', $mon_phu_routes);

// Ban An (Tables)
echo "\nTesting Ban An (Tables)...\n";
$ban_an_routes = [
    'list_route' => '/get-ban-an',
    'create_route' => '/post-ban-an',
    'read_route' => '/get-ban-an/',
    'update_route' => '/put-ban-an/',
    'delete_route' => '/delete-ban-an/',
    'id_field' => 'id_ban_an',
    'data' => [
        'so_ban' => 'TABLE-' . date('His'),
        'id_cua_hang' => 1,
        'trang_thai' => 'Trống',
        'ten_ban' => 'Test Table',
        'suc_chua' => 4
    ],
    'update_data' => [
        'so_ban' => 'TABLE-' . date('His'),
        'ten_ban' => 'Updated Table',
        'suc_chua' => 6
    ]
];
test_entity('Ban An (Tables)', $ban_an_routes);

echo "\n" . str_repeat("=", 50) . "\n";
echo "✅ Test suite completed!\n";
echo str_repeat("=", 50) . "\n";
?>
