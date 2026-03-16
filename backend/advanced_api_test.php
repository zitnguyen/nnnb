<?php
/**
 * ADVANCED API TEST SUITE WITH SESSION MANAGEMENT
 */

class AdvancedAPITester {
    private $baseUrl = 'http://localhost:8000/api';
    private $cookieJar = '/tmp/cookies.txt';
    private $results = [];
    
    public function __construct() {
        @unlink($this->cookieJar);
    }
    
    public function run() {
        echo "\n" . str_repeat("=", 100) . "\n";
        echo "🔥 ADVANCED API TEST WITH SESSION MANAGEMENT\n";
        echo str_repeat("=", 100) . "\n\n";
        
        // 1. Test without auth - should fail
        echo "📌 PHASE 1: Testing WITHOUT authentication...\n";
        $this->testEndpoint('GET', '/get-mon-an', null, 'Get dishes (no auth)');
        
        // 2. Login and get session
        echo "\n📌 PHASE 2: LOGIN AND GET SESSION...\n";
        $loginResult = $this->testEndpoint('POST', '/post-dang-nhap', [
            'email' => 'admin@datt.com',
            'password' => 'admin123'
        ], 'Login', true);
        
        // 3. Test with auth - should work
        echo "\n📌 PHASE 3: Testing WITH authentication (session cookies)...\n";
        $this->testEndpointWithCookie('GET', '/get-mon-an', null, 'Get dishes (with auth)');
        $this->testEndpointWithCookie('GET', '/get-cua-hang', null, 'Get stores');
        $this->testEndpointWithCookie('GET', '/get-danh-muc', null, 'Get categories');
        $this->testEndpointWithCookie('GET', '/get-ban-an-lay-danh-sach', null, 'Get tables');
        
        // 4. Test statistics (should work without auth)
        echo "\n📌 PHASE 4: Testing STATISTICS (public endpoints)...\n";
        $this->testEndpoint('GET', '/thong-ke/get-tong-so-mon-an', null, 'Total dishes', false);
        $this->testEndpoint('GET', '/thong-ke/get-tong-doanh-thu', null, 'Total revenue', false);
        
        // 5. Test CRUD operations
        echo "\n📌 PHASE 5: Testing CRUD OPERATIONS...\n";
        
        // CREATE category
        $createCat = $this->testEndpointWithCookie('POST', '/post-danh-muc', [
            'ten_danh_muc' => 'Test Cat ' . time(),
            'mo_ta' => 'Test',
            'id_cua_hang' => 1
        ], 'CREATE Category');
        
        if ($createCat['success'] && !empty($createCat['data']['id_danh_muc'])) {
            $catId = $createCat['data']['id_danh_muc'];
            
            // READ
            $this->testEndpointWithCookie('GET', "/get-danh-muc/$catId", null, "READ Category #$catId");
            
            // UPDATE
            $this->testEndpointWithCookie('PUT', "/put-danh-muc/$catId", [
                'ten_danh_muc' => 'Updated Cat ' . time(),
                'mo_ta' => 'Updated'
            ], "UPDATE Category #$catId");
            
            // DELETE
            $this->testEndpointWithCookie('DELETE', "/delete-danh-muc/$catId", null, "DELETE Category #$catId");
        }
        
        // CREATE table
        $createTable = $this->testEndpointWithCookie('POST', '/post-ban-an-tao', [
            'ten_ban' => 'Test Table ' . time(),
            'suc_chua' => 4,
            'id_cua_hang' => 1
        ], 'CREATE Table');
        
        if ($createTable['success'] && !empty($createTable['data']['id_ban_an'])) {
            $tableId = $createTable['data']['id_ban_an'];
            
            // READ
            $this->testEndpointWithCookie('GET', "/get-ban-an-chi-tiet/$tableId", null, "READ Table #$tableId");
            
            // UPDATE
            $this->testEndpointWithCookie('PUT', "/put-ban-an-cap-nhat/$tableId", [
                'ten_ban' => 'Updated Table ' . time()
            ], "UPDATE Table #$tableId");
            
            // DELETE
            $this->testEndpointWithCookie('DELETE', "/delete-ban-an/$tableId", null, "DELETE Table #$tableId");
        }
        
        // 6. Test complex flows
        echo "\n📌 PHASE 6: Testing COMPLEX FLOWS...\n";
        $this->testEndpointWithCookie('GET', '/get-gio-hang/1', null, 'Get shopping cart for table 1');
        $this->testEndpointWithCookie('GET', '/get-danh-sach-cho-dang-goi', null, 'Get call-to-pay list');
        
        // 7. Print summary
        $this->printSummary();
    }
    
    private function testEndpoint($method, $path, $data, $desc, $saveCookie = false) {
        $curl = curl_init();
        $url = $this->baseUrl . $path;
        
        $options = [
            CURLOPT_URL => $url,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => 5,
            CURLOPT_CUSTOMREQUEST => $method,
            CURLOPT_HTTPHEADER => ["Content-Type: application/json"],
        ];
        
        if ($data) {
            $options[CURLOPT_POSTFIELDS] = json_encode($data);
        }
        
        if ($saveCookie) {
            $options[CURLOPT_COOKIEJAR] = $this->cookieJar;
        }
        
        curl_setopt_array($curl, $options);
        $response = curl_exec($curl);
        $http_code = curl_getinfo($curl, CURLINFO_HTTP_CODE);
        curl_close($curl);
        
        $data = json_decode($response, true);
        $success = ($http_code >= 200 && $http_code < 300);
        
        $status = $success ? '✅' : '❌';
        echo "  [$status] $method $path - HTTP $http_code - $desc\n";
        if (!$success && !empty($data['message'])) {
            echo "     Error: {$data['message']}\n";
        }
        
        $section = explode('/', $path)[1] ?? 'Other';
        $this->logResult($section, $method, $http_code, $success, $desc);
        
        return ['success' => $success, 'data' => $data, 'http_code' => $http_code];
    }
    
    private function testEndpointWithCookie($method, $path, $data, $desc) {
        $curl = curl_init();
        $url = $this->baseUrl . $path;
        
        $options = [
            CURLOPT_URL => $url,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => 5,
            CURLOPT_CUSTOMREQUEST => $method,
            CURLOPT_HTTPHEADER => ["Content-Type: application/json"],
            CURLOPT_COOKIEFILE => $this->cookieJar,
            CURLOPT_COOKIEJAR => $this->cookieJar,
        ];
        
        if ($data) {
            $options[CURLOPT_POSTFIELDS] = json_encode($data);
        }
        
        curl_setopt_array($curl, $options);
        $response = curl_exec($curl);
        $http_code = curl_getinfo($curl, CURLINFO_HTTP_CODE);
        curl_close($curl);
        
        $data = json_decode($response, true);
        $success = ($http_code >= 200 && $http_code < 300);
        
        $status = $success ? '✅' : '❌';
        echo "  [$status] $method $path - HTTP $http_code - $desc\n";
        if (!$success && !empty($data['message'])) {
            echo "     Error: {$data['message']}\n";
        }
        
        $section = 'Authenticated';
        $this->logResult($section, $method, $http_code, $success, $desc);
        
        return ['success' => $success, 'data' => $data, 'http_code' => $http_code];
    }
    
    private function logResult($section, $method, $code, $success, $desc) {
        if (!isset($this->results[$section])) {
            $this->results[$section] = ['pass' => 0, 'fail' => 0];
        }
        
        if ($success) {
            $this->results[$section]['pass']++;
        } else {
            $this->results[$section]['fail']++;
        }
    }
    
    private function printSummary() {
        echo "\n" . str_repeat("=", 100) . "\n";
        echo "📊 FINAL REPORT\n";
        echo str_repeat("=", 100) . "\n\n";
        
        $totalPass = 0;
        $totalFail = 0;
        
        foreach ($this->results as $section => $stats) {
            $total = $stats['pass'] + $stats['fail'];
            $percent = round(($stats['pass'] / max($total, 1)) * 100, 1);
            echo "[$section] Total: $total | ✅ {$stats['pass']} | ❌ {$stats['fail']} | $percent%\n";
            
            $totalPass += $stats['pass'];
            $totalFail += $stats['fail'];
        }
        
        echo "\n" . str_repeat("-", 100) . "\n";
        $total = $totalPass + $totalFail;
        $percent = round(($totalPass / max($total, 1)) * 100, 1);
        echo "TOTAL: $total | ✅ $totalPass PASSED | ❌ $totalFail FAILED | Success Rate: $percent%\n";
        echo str_repeat("=", 100) . "\n\n";
        
        if ($percent >= 80) {
            echo "🎉 EXCELLENT - System is working well!\n";
        } elseif ($percent >= 60) {
            echo "👍 GOOD - Most features working, some issues to fix\n";
        } elseif ($percent >= 40) {
            echo "⚠️  FAIR - Significant issues need attention\n";
        } else {
            echo "🔴 CRITICAL - Major system failures\n";
        }
    }
}

$tester = new AdvancedAPITester();
$tester->run();
?>
