<?php
require 'vendor/autoload.php';

$session_id = "2"; // Account 2 (admin)
$results = [];

function test_crud($entity_name, $list_endpoint, $create_endpoint, $read_endpoint_pattern, $update_endpoint_pattern, $delete_endpoint_pattern, $create_data, $session_id) {
    global $results;
    
    echo "\n" . str_repeat("━", 60) . "\n";
    echo "🔍 Testing: $entity_name\n";
    echo str_repeat("━", 60) . "\n";
    
    $entity_results = [
        'name' => $entity_name,
        'list' => '❌',
        'create' => '❌',  
        'read' => '❌',
        'update' => '❌',
        'delete' => '❌',
        'id' => null
    ];
    
    // LIST
    echo "1️⃣ LIST: $list_endpoint\n";
    $response = make_request('GET', $list_endpoint, null, $session_id);
    if ($response['status'] == 200) {
        echo "✅ Status: 200\n";
        $entity_results['list'] = '✅';
    } else {
        echo "❌ Status: {$response['status']}\n";
    }
    
    // CREATE
    echo "\n2️⃣ CREATE: $create_endpoint\n";
    echo "  Data: " . substr(json_encode($create_data), 0, 80) . "...\n";
    $response = make_request('POST', $create_endpoint, $create_data, $session_id);
    if ($response['status'] == 201) {
        echo "✅ Status: 201\n";
        $entity_results['create'] = '✅';
        
        // Extract ID (try different possible ID field names)
        $id = null;
        if (isset($response['response']['du_lieu'])) {
            $id = $response['response']['du_lieu']['id_danh_muc'] 
                  ?? $response['response']['du_lieu']['id_mon_phu']
                  ?? $response['response']['du_lieu']['id_ban_an']
                  ?? $response['response']['du_lieu']['id_cua_hang']
                  ?? $response['response']['du_lieu']['id_doanh_nghiep']
                  ?? $response['response']['du_lieu']['id_tai_khoan']
                  ?? null;
        } elseif (isset($response['response']['data'])) {
            $id = $response['response']['data']['id_danh_muc']
                  ?? $response['response']['data']['id_mon_phu']
                  ?? $response['response']['data']['id_ban_an']
                  ?? $response['response']['data']['id_cua_hang']
                  ?? $response['response']['data']['id_doanh_nghiep']
                  ?? $response['response']['data']['id_tai_khoan']
                  ?? null;
        }
        
        if ($id) {
            $entity_results['id'] = $id;
            echo "  Created ID: $id\n";
            
            // READ
            echo "\n3️⃣ READ: " . str_replace('{id}', $id, $read_endpoint_pattern) . "\n";
            $read_endpoint = str_replace('{id}', $id, $read_endpoint_pattern);
            $response = make_request('GET', $read_endpoint, null, $session_id);
            if ($response['status'] == 200) {
                echo "✅ Status: 200\n";
                $entity_results['read'] = '✅';
                
                // UPDATE
                echo "\n4️⃣ UPDATE: " . str_replace('{id}', $id, $update_endpoint_pattern) . "\n";
                $update_endpoint = str_replace('{id}', $id, $update_endpoint_pattern);
                // Update data - just modify first string field
                $update_data = $create_data;
                foreach ($update_data as $k => $v) {
                    if (is_string($v) && !$k) {
                        $update_data[$k] = $v . " [UPDATED]";
                        break;
                    }
                }
                $response = make_request('PUT', $update_endpoint, $update_data, $session_id);
                if ($response['status'] == 200) {
                    echo "✅ Status: 200\n";
                    $entity_results['update'] = '✅';
                } else {
                    echo "❌ Status: {$response['status']}\n";
                }
                
                // DELETE
                echo "\n5️⃣ DELETE: " . str_replace('{id}', $id, $delete_endpoint_pattern) . "\n";
                $delete_endpoint = str_replace('{id}', $id, $delete_endpoint_pattern);
                $response = make_request('DELETE', $delete_endpoint, null, $session_id);
                if ($response['status'] == 200) {
                    echo "✅ Status: 200\n";
                    $entity_results['delete'] = '✅';
                } else {
                    echo "❌ Status: {$response['status']}\n";
                }
            } else {
                echo "❌ Status: {$response['status']}\n";
            }
        }
    } else {
        echo "❌ Status: {$response['status']}\n";
        if (isset($response['response']['details'])) {
            echo "  Error: " . json_encode($response['response']['details']) . "\n";
        }
    }
    
    $results[] = $entity_results;
}

function make_request($method, $endpoint, $data = null, $session_id) {
    $url = "http://localhost:8000/api$endpoint";
    
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_CUSTOMREQUEST, $method);
    curl_setopt($ch, CURLOPT_TIMEOUT, 5);
    
    if ($data) {
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
    }
    
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Content-Type: application/json',
        "Cookie: user_session=$session_id",
    ]);
    
    $response = curl_exec($ch);
    $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $err = curl_error($ch);
    curl_close($ch);
    
    return [
        'status' => $http_code,
        'response' => $response ? json_decode($response, true) : ['error' => 'No response'],
        'curl_error' => $err
    ];
}

echo "\n╔════════════════════════════════════════════════════════╗";
echo "\n║        FULL BACKEND CRUD TEST - ALL ENTITIES          ║";
echo "\n╚════════════════════════════════════════════════════════╝";

$timestamp = date('H:i:s');

// Test each entity
test_crud(
    '📂 Danh Mục (Categories)',
    '/get-danh-muc',
    '/post-danh-muc',
    '/get-danh-muc/{id}',
    '/put-danh-muc/{id}',
    '/delete-danh-muc/{id}',
    ['ten_danh_muc' => "Test Cat $timestamp", 'mo_ta' => 'Test category'],
    $session_id
);

test_crud(
    '🥘 Mon Phu (Sides)',
    '/get-mon-phu',
    '/post-mon-phu',
    '/get-mon-phu-chi-tiet/{id}',
    '/put-mon-phu-cap-nhat/{id}',
    '/delete-mon-phu/{id}',
    ['ten_tuy_chon' => "Test Side $timestamp", 'gia_tuy_chon' => 5000],
    $session_id
);

test_crud(
    '🪑 Ban An (Tables)',
    '/get-ban-an-lay-danh-sach',
    '/post-ban-an-tao',
    '/get-ban-an-chi-tiet/{id}',
    '/put-ban-an-cap-nhat/{id}',
    '/delete-ban-an/{id}',
    ['so_ban' => "T-$timestamp", 'id_cua_hang' => 1, 'trang_thai' => 'Trống', 'ten_ban' => 'Test', 'suc_chua' => 4],
    $session_id
);

test_crud(
    '🏪 Cua Hang (Stores)',
    '/get-cua-hang',
    '/post-cua-hang',
    '/get-cua-hang-chi-tiet/{id}',
    '/put-cua-hang-cap-nhat/{id}',
    '/delete-cua-hang/{id}',
    ['ten_cua_hang' => "Store $timestamp", 'dia_chi' => 'Test address', 'id_doanh_nghiep' => 1],
    $session_id
);

test_crud(
    '👥 Nhan Vien (Staff)',
    '/get-staff',
    '/post-staff-tao-nhan-vien-moi',
    '/get-staff-theo-id/{id}',
    '/put-staff/{id}',
    '/delete-staff/{id}',
    ['ho_ten' => "Staff $timestamp", 'email' => "staff$timestamp@test.com", 'sdt' => '0123456789', 'id_vai_tro' => 3],
    $session_id
);

test_crud(
    '🏢 Doanh Nghiep (Enterprises)',
    '/get-doanh-nghiep',
    '/post-doanh-nghiep',
    '/get-doanh-nghiep-chi-tiet/{id}',
    '/put-doanh-nghiep-cap-nhat/{id}',
    '/delete-doanh-nghiep/{id}',
    ['ten_doanh_nghiep' => "Enterprise $timestamp", 'email' => "ent$timestamp@test.com", 'sdt' => '0987654321'],
    $session_id
);

// Summary Report
echo "\n\n" . str_repeat("═", 70) . "\n";
echo "📊 SUMMARY REPORT\n";
echo str_repeat("═", 70) . "\n";
echo sprintf("%-30s | %s | %s | %s | %s | %s\n", "Entity", "LIST", "CREATE", "READ", "UPDATE", "DELETE");
echo str_repeat("─", 70) . "\n";

$total_pass = 0;
$total_ops = 0;

foreach ($results as $r) {
    printf("%-30s | %s | %s | %s | %s | %s\n", 
        substr($r['name'], 0, 30),
        $r['list'],
        $r['create'],
        $r['read'],
        $r['update'],
        $r['delete']
    );
    
    $total_ops += 5;
    if ($r['list'] === '✅') $total_pass++;
    if ($r['create'] === '✅') $total_pass++;
    if ($r['read'] === '✅') $total_pass++;
    if ($r['update'] === '✅') $total_pass++;
    if ($r['delete'] === '✅') $total_pass++;
}

echo str_repeat("═", 70) . "\n";
$percentage = round(($total_pass / $total_ops) * 100);
echo "✓ Passed: $total_pass/$total_ops operations ($percentage%)\n";
echo str_repeat("═", 70) . "\n";
?>
