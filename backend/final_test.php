<?php
/**
 * Final comprehensive API test after QrCodeController fixes
 */

$sessionCookie = null;
$passCount = 0;
$failCount = 0;

echo "========================================\n";
echo "FINAL API TEST - QrCodeController FIXED\n";
echo "========================================\n\n";

// 1. LOGIN
echo "Step 1: LOGIN\n";
$response = makeRequest('POST', '/api/post-dang-nhap', ['email' => '0901234567', 'password' => '123456']);
if ($response['status'] == 200 && isset($response['data']['message']) && strpos($response['data']['message'], 'thành công') !== false) {
    echo "✓ LOGIN successful\n";
    $passCount++;
} else {
    echo "✗ LOGIN failed: " . ($response['data']['message'] ?? 'No message') . "\n";
    $failCount++;
    exit(1);
}

// Extract session cookie
if (isset($GLOBALS['lastHeaders'])) {
    foreach ($GLOBALS['lastHeaders'] as $header) {
        if (strpos($header, 'Set-Cookie:') === 0) {
            if (preg_match('/(user_session|PHPSESSID)=([^;]+)/', $header, $matches)) {
                $sessionCookie = $matches[0];
                break;
            }
        }
    }
}

echo "Session: $sessionCookie\n\n";

// 2. TEST ENDPOINTS
$testEndpoints = [
    ['GET', '/api/get-danh-muc', null, 'Categories'],
    ['GET', '/api/get-cua-hang', null, 'Stores'],
    ['GET', '/api/get-mon-an', null, 'Dishes'],
    ['GET', '/api/get-don-hang-chua-thanh-toan', null, 'Unpaid Orders'],
    ['GET', '/api/get-tao-qr', null, 'QR Code'],
    ['GET', '/api/get-ngan-hang-ho-tro', null, 'Supported Banks'],
];

echo "Step 2: TESTING KEY ENDPOINTS\n";
echo "------------------------------\n";

foreach ($testEndpoints as [$method, $endpoint, $data, $name]) {
    $response = makeRequest($method, $endpoint, $data);
    if ($response['status'] == 200) {
        echo "✓ $name ($endpoint)\n";
        $passCount++;
    } else {
        echo "✗ $name ($endpoint) - Status: {$response['status']}\n";
        $failCount++;
    }
}

echo "\n========================================\n";
echo "RESULTS: ✓ $passCount  ✗ $failCount\n";
echo "========================================\n";

exit($failCount > 0 ? 1 : 0);

function makeRequest($method, $endpoint, $data = null) {
    static $sessionCookie = null;
    
    $url = 'http://localhost:8000' . $endpoint;
    
    $options = [
        'http' => [
            'method' => $method,
            'header' => [
                'Content-Type: application/json',
                $sessionCookie ? "Cookie: $sessionCookie" : "",
            ],
            'ignore_errors' => true,
            'timeout' => 5
        ]
    ];
    
    if ($data) {
        $options['http']['content'] = json_encode($data);
    }
    
    $response = @file_get_contents($url, false, stream_context_create($options));
    
    // Capture headers for cookie
    if (isset($http_response_header)) {
        $GLOBALS['lastHeaders'] = $http_response_header;
        foreach ($http_response_header as $header) {
            if (strpos($header, 'Set-Cookie:') === 0) {
                if (preg_match('/(user_session|PHPSESSID)=([^;]+)/', $header, $matches)) {
                    $sessionCookie = $matches[0];
                }
            }
        }
    }
    
    // Parse status code
    $statusCode = 500;
    if (isset($http_response_header) && isset($http_response_header[0])) {
        if (preg_match('/HTTP\/\d+\.\d+ (\d+)/', $http_response_header[0], $matches)) {
            $statusCode = (int)$matches[1];
        }
    }
    
    $data = [];
    if ($response !== false) {
        $data = json_decode($response, true);
    }
    
    return ['status' => $statusCode, 'data' => $data];
}
?>
