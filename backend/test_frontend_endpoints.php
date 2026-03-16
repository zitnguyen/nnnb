<?php
$cookieFile = tempnam(sys_get_temp_dir(), 'curl_');

// Login first
$curl = curl_init();
curl_setopt_array($curl, [
    CURLOPT_URL => 'http://localhost:8000/api/post-dang-nhap',
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST => true,
    CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
    CURLOPT_TIMEOUT => 10,
    CURLOPT_COOKIEJAR => $cookieFile,
    CURLOPT_COOKIEFILE => $cookieFile,
]);

$loginData = ['email' => 'admin@datt.com', 'password' => 'admin123'];
curl_setopt($curl, CURLOPT_POSTFIELDS, json_encode($loginData));
curl_exec($curl);
curl_close($curl);

// Test get-staff
echo "=== Testing get-staff ===\n";
$curl = curl_init();
curl_setopt_array($curl, [
    CURLOPT_URL => 'http://localhost:8000/api/get-staff',
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 10,
    CURLOPT_COOKIEJAR => $cookieFile,
    CURLOPT_COOKIEFILE => $cookieFile,
]);
$response = curl_exec($curl);
$status = curl_getinfo($curl, CURLINFO_HTTP_CODE);
curl_close($curl);
echo "Status: $status\n";
echo "Response: " . print_r(json_decode($response, true), true) . "\n\n";

// Test get-cua-hang  
echo "=== Testing get-cua-hang ===\n";
$curl = curl_init();
curl_setopt_array($curl, [
    CURLOPT_URL => 'http://localhost:8000/api/get-cua-hang',
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 10,
    CURLOPT_COOKIEJAR => $cookieFile,
    CURLOPT_COOKIEFILE => $cookieFile,
]);
$response = curl_exec($curl);
$status = curl_getinfo($curl, CURLINFO_HTTP_CODE);
curl_close($curl);
echo "Status: $status\n";
echo "Response: " . print_r(json_decode($response, true), true) . "\n";

unlink($cookieFile);
?>
