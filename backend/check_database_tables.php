<?php
echo "=== CHECKING DATABASE TABLES ===\n\n";

$conn = new mysqli('localhost', 'root', '', 'datt_booking');

if ($conn->connect_error) {
    die("❌ Connection failed: " . $conn->connect_error);
}

$result = $conn->query("SHOW TABLES");
$tables = [];

while ($row = $result->fetch_row()) {
    $tables[] = $row[0];
}

echo "📊 Tables in database (" . count($tables) . "):\n";
echo str_repeat("-", 50) . "\n";

foreach ($tables as $table) {
    echo "  - $table\n";
}

// Check for missing table
if (!in_array('doanh_nghiep', $tables)) {
    echo "\n❌ ERROR: 'doanh_nghiep' table is MISSING!\n";
    echo "\nNeed to create this table. Running simplified setup...\n";
} else {
    echo "\n✅ All required tables exist\n";
}

$conn->close();
?>
