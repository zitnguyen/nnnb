<?php
echo "=== TESTING LOGIN API ===\n\n";

$curl = curl_init();

curl_setopt_array($curl, [
    CURLOPT_URL => "http://localhost:8000/api/post-dang-nhap",
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_ENCODING => "",
    CURLOPT_MAXREDIRS => 10,
    CURLOPT_TIMEOUT => 0,
    CURLOPT_FOLLOWLOCATION => true,
    CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
    CURLOPT_CUSTOMREQUEST => "POST",
    CURLOPT_POSTFIELDS => json_encode([
        "email" => "admin@datt.com",
        "password" => "admin123"
    ]),
    CURLOPT_HTTPHEADER => [
        "Content-Type: application/json"
    ],
]);

$response = curl_exec($curl);
$err = curl_error($curl);
$http_code = curl_getinfo($curl, CURLINFO_HTTP_CODE);

curl_close($curl);

if ($err) {
    echo "❌ CURL Error: $err\n";
    exit(1);
}

echo "HTTP Status: " . $http_code . "\n\n";

$data = json_decode($response, true);

if (json_last_error()) {
    echo "Response (raw):\n";
    echo $response;
} else {
    echo "Response (JSON):\n";
    echo json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
}

echo "\n\n" . str_repeat("=", 60) . "\n";

if ($http_code == 200 && isset($data['status']) && $data['status'] == 'success') {
    echo "✅ LOGIN SUCCESS!\n";
    if (isset($data['data'])) {
        echo "User: " . ($data['data']['ten_tai_khoan'] ?? $data['data']['ho_ten'] ?? 'Unknown') . "\n";
        if (isset($data['data']['session_id'])) {
            echo "Session ID: " . $data['data']['session_id'] . "\n";
        }
    }
} else {
    echo "❌ LOGIN FAILED!\n";
    if (isset($data['message'])) {
        echo "Message: " . $data['message'] . "\n";
    }
}
?>
