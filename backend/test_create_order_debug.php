<?php
// Test CREATE order with proper cookie jar for session
$cookieFile = tempnam(sys_get_temp_dir(), 'curl_');

// First, login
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
$response = curl_exec($curl);
$status = curl_getinfo($curl, CURLINFO_HTTP_CODE);
curl_close($curl);

echo "Login Status: $status\n\n";

// Now test CREATE order
$curl = curl_init();
curl_setopt_array($curl, [
    CURLOPT_URL => 'http://localhost:8000/api/post-dat-hang',
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST => true,
    CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
    CURLOPT_TIMEOUT => 10,
    CURLOPT_COOKIEJAR => $cookieFile,
    CURLOPT_COOKIEFILE => $cookieFile,
]);

$data = [
    'id_cua_hang' => 1,
    'id_ban_an' => null,
    'items' => [['id_mon_an' => 1, 'so_luong' => 1, 'don_gia' => 50000]],
    'phi_dich_vu' => 0,
    'vat' => 0,
    'tong_tien' => 50000,
];

curl_setopt($curl, CURLOPT_POSTFIELDS, json_encode($data));
$response = curl_exec($curl);
$status = curl_getinfo($curl, CURLINFO_HTTP_CODE);
curl_close($curl);

echo "CREATE Order Status: $status\n";
echo "Response: " . print_r(json_decode($response, true), true) . "\n";

unlink($cookieFile);
?>
