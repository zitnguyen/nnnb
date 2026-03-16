<?php
/**
 * Better login test using proper HTTP request handling
 */

$baseUrl = 'http://localhost:8000/api';
$endpoint = $baseUrl . '/post-dang-nhap';

// Test data
$loginData = [
    'email' => '0901234567',
    'password' => '123456'
];

$jsonData = json_encode($loginData);

echo "=== TESTING LOGIN ENDPOINT ===\n";
echo "URL: $endpoint\n";
echo "Data: $jsonData\n\n";

// Method 1: Using curl if available
echo "--- Method 1: Testing with stream context ---\n";
$options = [
    'http' => [
        'method' => 'POST',
        'header' => [
            'Content-Type: application/json; charset=utf-8',
            'Accept: application/json',
            'User-Agent: PHP/Test',
            'Content-Length: ' . strlen($jsonData)
        ],
        'content' => $jsonData,
        'timeout' => 10,
        'ignore_errors' => true // Don't fail on HTTP errors
    ]
];

$context = stream_context_create($options);
$response = @file_get_contents($endpoint, false, $context);

echo "Raw Response: " . (strlen($response) > 0 ? substr($response, 0, 200) : "[EMPTY]") . "\n";
echo "HTTP Status: " . $http_response_header[0] . "\n";
echo "Headers:\n";
foreach ($http_response_header as $i => $header) {
    if ($i > 0 && $i < 10) echo "  " . $header . "\n";
}

if ($response && strlen($response) > 0) {
    $decoded = json_decode($response, true);
    echo "\nDecoded Response:\n";
    echo json_encode($decoded, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) . "\n";
} else {
    echo "\n⚠️ EMPTY RESPONSE BODY - This suggests server-side issue\n";
}

// Check PHP version and available functions
echo "\n=== SYSTEM INFO ===\n";
echo "PHP Version: " . phpversion() . "\n";
echo "Stream Extensions: " . (extension_loaded('openssl') ? 'OpenSSL ✓' : 'OpenSSL ✗') . "\n";
?>
