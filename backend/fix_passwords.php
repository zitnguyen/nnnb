<?php
// Generate hash for password '123456'
$password_hash = password_hash('123456', PASSWORD_BCRYPT, ['cost' => 12]);
echo "Hashes for all accounts (password: 123456):\n";
echo $password_hash . "\n\n";

$conn = mysqli_connect('localhost', 'root', '', 'datt_booking');

// Update all non-admin accounts with valid hash
echo "Updating accounts...\n";
for ($id = 2; $id <= 6; $id++) {
    $query = "UPDATE tai_khoan SET mat_khau = ? WHERE id_tai_khoan = ?";
    $stmt = $conn->prepare($query);
    $stmt->bind_param("si", $password_hash, $id);
    if ($stmt->execute()) {
        echo "✓ Updated account ID $id\n";
    } else {
        echo "✗ Failed to update account ID $id\n";
    }
}

echo "\n✓ All accounts updated!\n";
echo "Password: 123456\n";
?>
