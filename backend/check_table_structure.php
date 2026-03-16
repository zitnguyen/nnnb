<?php
$host = 'localhost';
$user = 'root';
$password = '';
$db = 'datt_booking';

$conn = new mysqli($host, $user, $password, $db);

if ($conn->connect_error) {
    die("❌ Connection failed: " . $conn->connect_error);
}

echo "=== CHECKING TAI_KHOAN TABLE STRUCTURE ===\n\n";

// Check if table exists
$sql = "SHOW COLUMNS FROM tai_khoan";
$result = $conn->query($sql);

if (!$result) {
    echo "❌ Table tai_khoan does not exist!\n";
    echo "\nAvailable tables:\n";
    $tables = $conn->query("SHOW TABLES");
    while ($row = $tables->fetch_row()) {
        echo "  - " . $row[0] . "\n";
    }
} else {
    echo "Table columns:\n";
    echo str_repeat("-", 80) . "\n";
    while ($row = $result->fetch_assoc()) {
        echo sprintf("%-25s | %-15s | %-10s | %-15s\n",
            $row['Field'],
            $row['Type'],
            $row['Null'] ?? '',
            $row['Key'] ?? ''
        );
    }
    
    echo "\n" . str_repeat("-", 80) . "\n";
    echo "\nAttempting to read all data from table:\n";
    
    // Try to select all data without specifying columns
    $data_result = $conn->query("SELECT * FROM tai_khoan LIMIT 5");
    if ($data_result) {
        echo "\n✅ Found " . $data_result->num_rows . " records\n";
        while ($row = $data_result->fetch_assoc()) {
            print_r($row);
        }
    }
}

$conn->close();
?>
