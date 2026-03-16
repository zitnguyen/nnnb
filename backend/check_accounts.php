<?php
require 'vendor/autoload.php';

$dotenv = new Dotenv\Dotenv('.');
$dotenv->load();

$mysqli = new mysqli(
    $_ENV['DB_HOST'],
    $_ENV['DB_USERNAME'],
    $_ENV['DB_PASSWORD'],
    $_ENV['DB_DATABASE']
);

if ($mysqli->connect_error) {
    die('❌ Database connection error: ' . $mysqli->connect_error);
}

// Check existing accounts
echo "=== TAI KHOAN (Accounts) in Database ===\n";
$result = $mysqli->query('SELECT id, email, ten_tai_khoan, vai_tro FROM tai_khoan ORDER BY id;');

if (!$result) {
    die('Error: ' . $mysqli->error);
}

$count = 0;
while ($row = $result->fetch_assoc()) {
    $count++;
    echo sprintf("ID: %d | Email: %-25s | Name: %-20s | Role: %s\n", 
        $row['id'], 
        $row['email'], 
        $row['ten_tai_khoan'], 
        $row['vai_tro']
    );
}

echo "\nTotal: $count accounts found\n";

if ($count == 0) {
    echo "\n⚠️  NO ACCOUNTS FOUND! Need to create admin account...\n";
}

$result->free();
$mysqli->close();
?>
