<?php
// Simple database check without Dotenv
$host = 'localhost';
$user = 'root';
$password = '';
$db = 'datt_booking';

$conn = new mysqli($host, $user, $password, $db);

if ($conn->connect_error) {
    die("❌ Connection failed: " . $conn->connect_error);
}

echo "=== TAI KHOAN (Accounts) in Database ===\n\n";

$sql = "SELECT id, email, ten_tai_khoan, vai_tro FROM tai_khoan ORDER BY id";
$result = $conn->query($sql);

if (!$result) {
    die("❌ Error: " . $conn->error);
}

if ($result->num_rows == 0) {
    echo "❌ NO ACCOUNTS FOUND IN DATABASE!\n\n";
    echo "⚠️  Need to create admin account...\n";
} else {
    echo sprintf("%-4s | %-30s | %-25s | %-15s\n", "ID", "Email", "Name", "Role");
    echo str_repeat("-", 80) . "\n";
    
    while ($row = $result->fetch_assoc()) {
        echo sprintf("%-4d | %-30s | %-25s | %-15s\n", 
            $row['id'],
            $row['email'],
            $row['ten_tai_khoan'],
            $row['vai_tro']
        );
    }
    
    echo "\n✅ Total: " . $result->num_rows . " accounts found\n";
}

$conn->close();
?>
