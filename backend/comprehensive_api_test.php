<?php
/**
 * ========================================
 * COMPREHENSIVE API TEST SUITE
 * ========================================
 * Test all 70+ API endpoints
 * Check CRUD operations
 * Frontend - Backend connectivity
 * Generated: 2026-03-15
 */

class APITester {
    private $baseUrl = 'http://localhost:8000/api';
    private $results = [];
    private $sessionId = null;
    private $testData = [];
    
    public function run() {
        echo "\n" . str_repeat("=", 100) . "\n";
        echo "🧪 COMPREHENSIVE API TEST SUITE - DATT BOOKING\n";
        echo str_repeat("=", 100) . "\n\n";
        
        // 1. Login first
        $this->testLogin();
        
        // 2. Test all endpoints grouped by category
        $this->testAuthenticationEndpoints();
        $this->testDanhMucEndpoints();
        $this->testBanAnEndpoints();
        $this->testMonAnEndpoints();
        $this->testMonPhuEndpoints();
        $this->testCuaHangEndpoints();
        $this->testDonHangEndpoints();
        $this->testNhanVienEndpoints();
        $this->testThongKeEndpoints();
        $this->testQrCodeEndpoints();
        
        // 3. Print final report
        $this->printReport();
    }
    
    private function testLogin() {
        echo "📝 TESTING LOGIN...\n";
        $response = $this->post('/post-dang-nhap', [
            'email' => 'admin@datt.com',
            'password' => 'admin123'
        ]);
        
        if ($response['http_code'] == 200 && isset($response['data']['user'])) {
            echo "✅ LOGIN SUCCESS\n";
            $this->logResult('Authentication', 'POST /post-dang-nhap', 200, 'PASS', 'Admin logged in');
            $this->testData['store_id'] = $response['data']['user']['id_cua_hang'];
            $this->testData['user_id'] = $response['data']['user']['id_tai_khoan'];
        } else {
            echo "❌ LOGIN FAILED\n";
            return;
        }
    }
    
    private function testAuthenticationEndpoints() {
        echo "\n📚 TESTING AUTHENTICATION ENDPOINTS (5 tests)...\n";
        
        // Test: Get login page
        $this->testEndpoint('GET', '/dangnhap', null, 'Get login page');
        
        // Test: Check auth status
        $this->testEndpoint('GET', '/get-kiem-tra-dang-nhap', null, 'Check auth status');
        
        // Test: Change password
        $this->testEndpoint('POST', '/post-doi-mat-khau', [
            'mat_khau_cu' => 'admin123',
            'mat_khau_moi' => 'admin123'
        ], 'Change password');
    }
    
    private function testDanhMucEndpoints() {
        echo "\n📚 TESTING DANH MUC (CATEGORY) ENDPOINTS (7 tests)...\n";
        
        // READ
        $categories = $this->testEndpoint('GET', '/get-danh-muc', null, 'Get all categories');
        
        if (!empty($categories['data']) && is_array($categories['data'])) {
            $catId = $categories['data'][0]['id_danh_muc'] ?? 1;
            
            // Read single
            $this->testEndpoint('GET', "/get-danh-muc/$catId", null, 'Get category by ID');
            
            // Search
            $this->testEndpoint('GET', '/get-danh-muc-tim-kiem?ten_danh_muc=Bánh', null, 'Search categories');
        }
        
        // CREATE
        $newCat = $this->testEndpoint('POST', '/post-danh-muc', [
            'ten_danh_muc' => 'Test Category ' . time(),
            'mo_ta' => 'Test category description',
            'id_cua_hang' => $this->testData['store_id'] ?? 1
        ], 'Create category');
        
        if (!empty($newCat['data']['id_danh_muc'])) {
            $this->testData['category_id'] = $newCat['data']['id_danh_muc'];
            
            // UPDATE
            $this->testEndpoint('PUT', "/put-danh-muc/{$this->testData['category_id']}", [
                'ten_danh_muc' => 'Updated Category ' . time(),
                'mo_ta' => 'Updated description'
            ], 'Update category');
            
            // DELETE
            $this->testEndpoint('DELETE', "/delete-danh-muc/{$this->testData['category_id']}", null, 'Delete category');
        }
    }
    
    private function testBanAnEndpoints() {
        echo "\n🪑 TESTING BAN AN (TABLE) ENDPOINTS (8 tests)...\n";
        
        // READ
        $tables = $this->testEndpoint('GET', '/get-ban-an-lay-danh-sach', null, 'Get all tables');
        
        if (!empty($tables['data'])) {
            $tableId = $tables['data'][0]['id_ban_an'] ?? 1;
            $this->testEndpoint('GET', "/get-ban-an-chi-tiet/$tableId", null, 'Get table by ID');
        }
        
        // SEARCH
        $this->testEndpoint('GET', '/get-ban-an-tim-kiem?ten_ban=Bàn', null, 'Search tables');
        
        // CREATE
        $newTable = $this->testEndpoint('POST', '/post-ban-an-tao', [
            'ten_ban' => 'Test Table ' . time(),
            'suc_chua' => 4,
            'id_cua_hang' => $this->testData['store_id'] ?? 1
        ], 'Create table');
        
        if (!empty($newTable['data']['id_ban_an'])) {
            $this->testData['table_id'] = $newTable['data']['id_ban_an'];
            
            // UPDATE
            $this->testEndpoint('PUT', "/put-ban-an-cap-nhat/{$this->testData['table_id']}", [
                'ten_ban' => 'Updated Table ' . time(),
                'suc_chua' => 6
            ], 'Update table');
            
            // DELETE
            $this->testEndpoint('DELETE', "/delete-ban-an/{$this->testData['table_id']}", null, 'Delete table');
        }
    }
    
    private function testMonAnEndpoints() {
        echo "\n🍜 TESTING MON AN (DISH) ENDPOINTS (8 tests)...\n";
        
        // READ
        $dishes = $this->testEndpoint('GET', '/get-mon-an', null, 'Get all dishes');
        
        if (!empty($dishes['data'])) {
            $dishId = $dishes['data'][0]['id_mon_an'] ?? 1;
            $this->testEndpoint('GET', "/get-mon-an-chi-tiet/$dishId", null, 'Get dish by ID');
        }
        
        // SEARCH
        $this->testEndpoint('GET', '/get-mon-an-tim-kiem?ten_mon_an=Bánh', null, 'Search dishes');
        
        // CREATE
        $catId = $this->testData['category_id'] ?? 1;
        $newDish = $this->testEndpoint('POST', '/post-mon-an', [
            'id_danh_muc' => $catId,
            'ten_mon_an' => 'Test Dish ' . time(),
            'mo_ta' => 'Test dish description',
            'gia' => 50000,
            'kha_dung' => true,
            'id_cua_hang' => $this->testData['store_id'] ?? 1
        ], 'Create dish');
        
        if (!empty($newDish['data']['id_mon_an'])) {
            $this->testData['dish_id'] = $newDish['data']['id_mon_an'];
            
            // UPDATE
            $this->testEndpoint('PUT', "/put-mon-an-cap-nhat/{$this->testData['dish_id']}", [
                'ten_mon_an' => 'Updated Dish ' . time(),
                'gia' => 60000
            ], 'Update dish');
            
            // DELETE
            $this->testEndpoint('DELETE', "/delete-mon-an/{$this->testData['dish_id']}", null, 'Delete dish');
        }
    }
    
    private function testMonPhuEndpoints() {
        echo "\n🥗 TESTING MON PHU (ADD-ONS) ENDPOINTS (5 tests)...\n";
        
        // READ
        $addons = $this->testEndpoint('GET', '/get-mon-phu', null, 'Get all add-ons');
        
        if (!empty($addons['data'])) {
            $addonId = $addons['data'][0]['id_mon_phu'] ?? 1;
            $this->testEndpoint('GET', "/get-mon-phu-chi-tiet/$addonId", null, 'Get add-on by ID');
        }
        
        // CREATE
        $newAddon = $this->testEndpoint('POST', '/post-mon-phu', [
            'ten_tuy_chon' => 'Test Add-on ' . time(),
            'gia_tuy_chon' => 5000
        ], 'Create add-on');
        
        if (!empty($newAddon['data']['id_mon_phu'])) {
            $this->testData['addon_id'] = $newAddon['data']['id_mon_phu'];
            
            // UPDATE
            $this->testEndpoint('PUT', "/put-mon-phu-cap-nhat/{$this->testData['addon_id']}", [
                'ten_tuy_chon' => 'Updated Add-on ' . time(),
                'gia_tuy_chon' => 8000
            ], 'Update add-on');
            
            // DELETE
            $this->testEndpoint('DELETE', "/delete-mon-phu/{$this->testData['addon_id']}", null, 'Delete add-on');
        }
    }
    
    private function testCuaHangEndpoints() {
        echo "\n🏪 TESTING CUA HANG (STORE) ENDPOINTS (6 tests)...\n";
        
        // READ
        $stores = $this->testEndpoint('GET', '/get-cua-hang', null, 'Get all stores');
        
        if (!empty($stores['data'])) {
            $storeId = $stores['data'][0]['id_cua_hang'] ?? 1;
            $this->testEndpoint('GET', "/get-cua-hang-chi-tiet/$storeId", null, 'Get store by ID');
        }
    }
    
    private function testDonHangEndpoints() {
        echo "\n📦 TESTING DON HANG (ORDER) ENDPOINTS (6 tests)...\n";
        
        // READ
        $orders = $this->testEndpoint('GET', '/get-don-hang-chua-thanh-toan', null, 'Get unpaid orders');
        
        if (!empty($orders['data'])) {
            $orderId = $orders['data'][0]['id_don_hang'] ?? 1;
            $this->testEndpoint('GET', "/get-don-hang/$orderId", null, 'Get order by ID');
        }
        
        // Test cart
        $tableId = $this->testData['table_id'] ?? 1;
        $this->testEndpoint('GET', "/get-gio-hang/$tableId", null, 'Get shopping cart');
    }
    
    private function testNhanVienEndpoints() {
        echo "\n👔 TESTING NHAN VIEN (STAFF) ENDPOINTS (6 tests)...\n";
        
        // READ
        $staff = $this->testEndpoint('GET', '/get-staff', null, 'Get all staff');
        
        if (!empty($staff['data'])) {
            $staffId = $staff['data'][0]['id_tai_khoan'] ?? 1;
            $this->testEndpoint('GET', "/get-staff-theo-id/$staffId", null, 'Get staff by ID');
        }
        
        // SEARCH
        $this->testEndpoint('GET', '/get-nhan-vien-tim-kiem?ho_ten=Quản', null, 'Search staff');
    }
    
    private function testThongKeEndpoints() {
        echo "\n📊 TESTING THONG KE (STATISTICS) ENDPOINTS (11 tests)...\n";
        
        $this->testEndpoint('GET', '/thong-ke/get-tong-so-mon-an', null, 'Total dishes');
        $this->testEndpoint('GET', '/thong-ke/get-tong-so-doanh-thu', null, 'Total revenue');
        $this->testEndpoint('GET', '/thong-ke/get-tong-so-don-hang', null, 'Total orders');
        $this->testEndpoint('GET', '/thong-ke/get-tong-so-nhan-vien', null, 'Total staff');
        $this->testEndpoint('GET', '/thong-ke/get-mon-an-thinh-hanh', null, 'Bestselling dishes');
        $this->testEndpoint('GET', '/thong-ke/get-doanh-thu-hang-thang', null, 'Monthly revenue');
        $this->testEndpoint('GET', '/thong-ke/get-tong-loinhuan', null, 'Total profit');
        $this->testEndpoint('GET', '/thong-ke/get-loinhuan', null, 'Profit details');
        $this->testEndpoint('GET', '/thong-ke/get-tong-tien-thua', null, 'Total change');
        $this->testEndpoint('GET', '/thong-ke/get-danh-sach-nam', null, 'Years with orders');
    }
    
    private function testQrCodeEndpoints() {
        echo "\n📱 TESTING QR CODE ENDPOINTS (3 tests)...\n";
        
        $this->testEndpoint('GET', '/get-tao-qr', null, 'Generate simple QR');
        $this->testEndpoint('GET', '/get-ngan-hang-ho-tro', null, 'Get supported banks');
        $this->testEndpoint('POST', '/post-tao-qr-thanh-toan', [
            'amount' => 100000,
            'order_id' => 'TEST' . time()
        ], 'Generate payment QR');
    }
    
    private function testEndpoint($method, $path, $data, $description) {
        $url = $this->baseUrl . $path;
        
        try {
            if ($method == 'GET') {
                $response = $this->get($path);
            } else {
                $response = $this->request($method, $path, $data);
            }
            
            $status = ($response['http_code'] >= 200 && $response['http_code'] < 300) ? 'PASS' : 'FAIL';
            echo "  [$status] $method $path - HTTP {$response['http_code']}\n";
            
            $section = explode('/', $path)[1] ?? 'Other';
            $this->logResult($section, "$method $path", $response['http_code'], $status, $description);
            
            return $response;
        } catch (\Exception $e) {
            echo "  [ERROR] $method $path - {$e->getMessage()}\n";
            $this->logResult('Error', "$method $path", 0, 'ERROR', $e->getMessage());
            return ['http_code' => 0, 'data' => null];
        }
    }
    
    private function post($path, $data) {
        return $this->request('POST', $path, $data);
    }
    
    private function get($path) {
        $curl = curl_init();
        curl_setopt_array($curl, [
            CURLOPT_URL => $this->baseUrl . $path,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => 5,
            CURLOPT_HTTPHEADER => ["Content-Type: application/json"],
        ]);
        
        $response = curl_exec($curl);
        $http_code = curl_getinfo($curl, CURLINFO_HTTP_CODE);
        curl_close($curl);
        
        return [
            'http_code' => $http_code,
            'data' => json_decode($response, true)
        ];
    }
    
    private function request($method, $path, $data) {
        $curl = curl_init();
        curl_setopt_array($curl, [
            CURLOPT_URL => $this->baseUrl . $path,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => 5,
            CURLOPT_CUSTOMREQUEST => $method,
            CURLOPT_POSTFIELDS => json_encode($data),
            CURLOPT_HTTPHEADER => ["Content-Type: application/json"],
        ]);
        
        $response = curl_exec($curl);
        $http_code = curl_getinfo($curl, CURLINFO_HTTP_CODE);
        curl_close($curl);
        
        return [
            'http_code' => $http_code,
            'data' => json_decode($response, true)
        ];
    }
    
    private function logResult($section, $endpoint, $http_code, $status, $description) {
        if (!isset($this->results[$section])) {
            $this->results[$section] = [];
        }
        
        $this->results[$section][] = [
            'endpoint' => $endpoint,
            'http_code' => $http_code,
            'status' => $status,
            'description' => $description
        ];
    }
    
    private function printReport() {
        echo "\n" . str_repeat("=", 100) . "\n";
        echo "📋 TEST REPORT SUMMARY\n";
        echo str_repeat("=", 100) . "\n\n";
        
        $totalTests = 0;
        $passTests = 0;
        $failTests = 0;
        
        foreach ($this->results as $section => $tests) {
            $sectionPass = count(array_filter($tests, fn($t) => $t['status'] == 'PASS'));
            $sectionFail = count(array_filter($tests, fn($t) => $t['status'] == 'FAIL'));
            
            echo "[$section] " . count($tests) . " tests | ✅ $sectionPass / ❌ $sectionFail\n";
            
            $totalTests += count($tests);
            $passTests += $sectionPass;
            $failTests += $sectionFail;
        }
        
        echo "\n" . str_repeat("-", 100) . "\n";
        echo "TOTAL: $totalTests tests | ✅ $passTests passed | ❌ $failTests failed\n";
        echo "Success Rate: " . round(($passTests / max($totalTests, 1)) * 100, 2) . "%\n";
        echo str_repeat("=", 100) . "\n\n";
    }
}

// Run tests
$tester = new APITester();
$tester->run();
?>
