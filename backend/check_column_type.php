<?php
$pdo = new PDO('mysql:host=localhost;dbname=datt_booking;charset=utf8mb4', 'datt_user', 'datt_password');
$result = $pdo->query("DESC don_hang")->fetchAll(PDO::FETCH_ASSOC);

foreach ($result as $row) {
    if ($row['Field'] === 'trang_thai_thanh_toan') {
        echo "Field: " . $row['Field'] . "\n";
        echo "Type: " . $row['Type'] . "\n";
        echo "Null: " . $row['Null'] . "\n";
        echo "Key: " . $row['Key'] . "\n";
        echo "Default: " . $row['Default'] . "\n";
        echo "Extra: " . $row['Extra'] . "\n";
        break;
    }
}
?>
