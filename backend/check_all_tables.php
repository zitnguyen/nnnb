<?php
$conn = new mysqli('localhost', 'root', '', 'datt_booking');

if ($conn->connect_error) {
    die("❌ Connection failed: " . $conn->connect_error);
}

echo "=== CUA_HANG TABLE STRUCTURE ===\n\n";

$result = $conn->query("SHOW COLUMNS FROM cua_hang");
if ($result) {
    while ($row = $result->fetch_assoc()) {
        echo sprintf("%-25s | %-15s\n", $row['Field'], $row['Type']);
    }
}

echo "\n\n=== VAI_TRO TABLE STRUCTURE ===\n\n";

$result = $conn->query("SHOW COLUMNS FROM vai_tro");
if ($result) {
    while ($row = $result->fetch_assoc()) {
        echo sprintf("%-25s | %-15s\n", $row['Field'], $row['Type']);
    }
}

echo "\n\n=== DOANH_NGHIEP TABLE STRUCTURE ===\n\n";

$result = $conn->query("SHOW COLUMNS FROM doanh_nghiep");
if ($result) {
    while ($row = $result->fetch_assoc()) {
        echo sprintf("%-25s | %-15s\n", $row['Field'], $row['Type']);
    }
} else {
    echo "❌ Table not found or error: " . $conn->error . "\n";
}

$conn->close();
?>
