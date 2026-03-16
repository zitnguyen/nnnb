<?php
echo "=== IMPORTING DATABASE ===\n\n";

$conn = new mysqli('localhost', 'root', '', 'datt_booking');

if ($conn->connect_error) {
    die("❌ Connection failed: " . $conn->connect_error);
}

// Read SQL file
$sql_file = '../DATT_Booking_Database.sql';
$sql_content = file_get_contents($sql_file);

if (!$sql_content) {
    die("❌ Could not read SQL file: $sql_file\n");
}

echo "📖 Read SQL file: $sql_file\n";
echo "📊 File size: " . strlen($sql_content) . " bytes\n\n";

// Split by semicolon and execute each statement
$statements = array_filter(array_map('trim', explode(';', $sql_content)));
$count = 0;
$errors = [];

foreach ($statements as $statement) {
    if (empty($statement) || strpos($statement, '--') === 0) {
        continue;
    }
    
    if (!$conn->query($statement)) {
        $errors[] = [
            'statement' => substr($statement, 0, 50) . '...',
            'error' => $conn->error
        ];
    } else {
        $count++;
    }
}

echo "✅ Executed: $count statements\n";

if (!empty($errors)) {
    echo "\n⚠️  Errors:\n";
    foreach ($errors as $err) {
        echo "  - " . $err['statement'] . "\n";
        echo "    Error: " . $err['error'] . "\n";
    }
}

// Verify accounts
echo "\n=== VERIFYING ACCOUNTS ===\n";
$result = $conn->query("SELECT id_tai_khoan, ho_ten, email, sdt FROM tai_khoan ORDER BY id_tai_khoan");

if ($result && $result->num_rows > 0) {
    echo "\n✅ Found " . $result->num_rows . " accounts:\n";
    echo str_repeat("-", 80) . "\n";
    while ($row = $result->fetch_assoc()) {
        printf("ID: %-2d | Name: %-30s | Email: %-25s | Phone: %s\n",
            $row['id_tai_khoan'],
            $row['ho_ten'],
            $row['email'],
            $row['sdt']
        );
    }
} else {
    echo "\n❌ No accounts found\n";
}

$conn->close();
?>
