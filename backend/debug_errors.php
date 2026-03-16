<?php
/**
 * Debug failing endpoints
 */

echo "Testing failing endpoints with detailed error output\n";
echo "===================================================\n\n";

// Login first
$loginResp = makeRequest('POST', '/api/post-dang-nhap', ['email' => '0901234567', 'password' => '123456']);
$globals['sessionCookie'] = null;

if (isset($GLOBALS['lastHeaders'])) {
    foreach ($GLOBALS['lastHeaders'] as $header) {
        if (strpos($header, 'Set-Cookie:') === 0 && preg_match('/(user_session|PHPSESSID)=([^;]+)/', $header, $matches)) {
            $globals['sessionCookie'] = $matches[0];
        }
    }
}

echo "1. Categories - GET /api/get-danh-muc\n";
$resp = makeRequest('GET', '/api/get-danh-muc', null);
echo "Status: {$resp['status']}\n";
echo "Response:\n" . json_encode($resp['data'], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) . "\n\n";

echo "2. Stores - GET /api/get-cua-hang\n";
$resp = makeRequest('GET', '/api/get-cua-hang', null);
echo "Status: {$resp['status']}\n";
echo "Response:\n" . json_encode($resp['data'], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) . "\n\n";

echo "3. Unpaid Orders - GET /api/get-don-hang-chua-thanh-toan\n";
$resp = makeRequest('GET', '/api/get-don-hang-chua-thanh-toan', null);
echo "Status: {$resp['status']}\n";
echo "Response:\n" . json_encode($resp['data'], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) . "\n\n";

function makeRequest($method, $endpoint, $data = null) {
    global $globals;
    
    $url = 'http://localhost:8000' . $endpoint;
    
    $headers = [
        'Content-Type: application/json',
    ];
    
    if ($globals['sessionCookie'] ?? false) {
        $headers[] = "Cookie: {$globals['sessionCookie']}";
    }
    
    $options = [
        'http' => [
            'method' => $method,
            'header' => $headers,
            'ignore_errors' => true,
            'timeout' => 5
        ]
    ];
    
    if ($data) {
        $options['http']['content'] = json_encode($data);
    }
    
    $response = @file_get_contents($url, false, stream_context_create($options));
    
    if (isset($http_response_header)) {
        $GLOBALS['lastHeaders'] = $http_response_header;
    }
    
    $statusCode = 500;
    if (isset($http_response_header) && isset($http_response_header[0])) {
        if (preg_match('/HTTP\/\d+\.\d+ (\d+)/', $http_response_header[0], $matches)) {
            $statusCode = (int)$matches[1];
        }
    }
    
    $data = [];
    if ($response !== false) {
        $data = json_decode($response, true);
        if (!is_array($data)) {
            $data = ['raw' => (string)$response];
        }
    }
    
    return ['status' => $statusCode, 'data' => $data];
}

$globals = ['sessionCookie' => null];
?>
