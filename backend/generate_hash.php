<?php
// Generate bcrypt hash for "123456"
$password = '123456';
$hash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);

echo "Password: $password\n";
echo "Hash: $hash\n";
echo "\nUse this SQL to update admin account:\n";
echo "UPDATE tai_khoan SET mat_khau='$hash' WHERE id_tai_khoan=1;\n";
?>
