<?php
// Update password hash directly via PHP
$db = new PDO('mysql:host=127.0.0.1;dbname=datt_booking;charset=utf8mb4', 'root', '');
$newHash = '$2y$12$ocSifnzxlsP9P4b1/J8lQuoo2x/I2YiOO8bUWLheanrBPqcWRTaaK';
$stmt = $db->prepare('UPDATE tai_khoan SET mat_khau = ? WHERE id_tai_khoan = 1');
$result = $stmt->execute([$newHash]);

echo "Update result: " . ($result ? "SUCCESS" : "FAILED") . "\n";

// Verify
$stmt = $db->prepare('SELECT id_tai_khoan, SUBSTRING(mat_khau, 1, 80) as hash FROM tai_khoan WHERE id_tai_khoan = 1');
$stmt->execute();
$row = $stmt->fetch(PDO::FETCH_ASSOC);

echo "Saved hash: " . $row['hash'] . "\n";
echo "Length: " . strlen($row['hash']) . "\n";
echo "Starts with \$2y\$: " . (strpos($row['hash'], '$2y$') === 0 ? 'YES ✓' : 'NO ✗') . "\n";

// Test password
$testPassword = '123456';
$isValid = password_verify($testPassword, $row['hash']);
echo "Password '123456' valid: " . ($isValid ? 'YES ✓' : 'NO ✗') . "\n";
?>
