<?php
echo "=== CHECKING DATABASE & INSERTING TEST DATA ===\n\n";

$conn = new mysqli('localhost', 'root', '', 'datt_booking');

if ($conn->connect_error) {
    die("❌ Connection failed: " . $conn->connect_error);
}

echo "1️⃣  Checking for existing accounts...\n";
$result = $conn->query("SELECT COUNT(*) as cnt FROM tai_khoan");
$row = $result->fetch_assoc();
$account_count = $row['cnt'];

if ($account_count > 0) {
    echo "✅ Database already has $account_count accounts\n";
} else {
    echo "⚠️  No accounts found, inserting test data...\n\n";
    
    // Insert roles
    echo "2️⃣  Creating roles...\n";
    $conn->query("INSERT INTO vai_tro (ten_vai_tro, ghi_chu) VALUES 
        ('Quản Lý', 'Người quản lý'),
        ('Nhân Viên', 'Nhân viên phục vụ'),
        ('Đầu Bếp', 'Người chế biến'),
        ('Admin', 'Quản trị viên')
    ");
    echo "✅ Roles created\n\n";
    
    // Insert enterprise
    echo "3️⃣  Creating enterprises...\n";
    // Skip -  doanh_nghiep table doesn't exist in migrations
    echo "⏭️  Skipped (not in migrations)\n\n";
    
    // Insert store
    echo "4️⃣  Creating stores...\n";
    $conn->query("INSERT INTO cua_hang (ten_cua_hang, dia_chi, mo_ta) VALUES 
        ('DATT Saigon', '123 Đường Nguyễn Huệ, Quận 1', 'Nhà hàng chính')
    ");
    echo "✅ Stores created\n\n";
    
    // Insert accounts with bcrypt passwords
    echo "5️⃣  Creating test accounts...\n";
    $accounts = [
        ['Admin DATT', '0901234567', 'admin@datt.com', 'admin123', 4],
        ['Quản Lý Saigon', '0912345678', 'manager1@datt.com', 'password123', 1],
        ['Nhân Viên 1', '0923456789', 'staff1@datt.com', 'password123', 2],
        ['Đầu Bếp', '0934567890', 'chef@datt.com', 'password123', 3],
    ];
    
    foreach ($accounts as $acc) {
        $name = $acc[0];
        $phone = intval($acc[1]);
        $email = $acc[2];
        $password = password_hash($acc[3], PASSWORD_BCRYPT);
        $role = $acc[4];
        
        $sql = "INSERT INTO tai_khoan (ho_ten, sdt, email, mat_khau, ngay_tao, id_cua_hang, id_vai_tro, hien_thi) 
                VALUES ('$name', $phone, '$email', '$password', '2026-03-15', 1, $role, 1)";
        
        if ($conn->query($sql)) {
            echo "  ✅ Created: $email\n";
        } else {
            echo "  ❌ Error: " . $conn->error . "\n";
        }
    }
}

// Display all accounts
echo "\n" .str_repeat("=", 70) . "\n";
echo "=== DATABASE ACCOUNTS ===\n";
echo str_repeat("=", 70) . "\n";

$result = $conn->query("SELECT id_tai_khoan, ho_ten, email, sdt FROM tai_khoan ORDER BY id_tai_khoan");

if ($result && $result->num_rows > 0) {
    printf("%-3s | %-30s | %-25s | %-12s\n", "ID", "Name", "Email", "Phone");
    echo str_repeat("-", 70) . "\n";
    
    while ($row = $result->fetch_assoc()) {
        printf("%-3d | %-30s | %-25s | %-12s\n",
            $row['id_tai_khoan'],
            substr($row['ho_ten'], 0, 28),
            substr($row['email'], 0, 23),
            $row['sdt']
        );
    }
}

// Summary
echo "\n" . str_repeat("=", 70) . "\n";
echo "📊 DATABASE SUMMARY:\n";
echo str_repeat("=", 70) . "\n";

$tables = ['tai_khoan', 'vai_tro', 'cua_hang', 'ban_an', 'danh_muc', 'mon_an', 'don_hang', 'chi_tiet_don_hang'];

foreach ($tables as $table) {
    $r = $conn->query("SELECT COUNT(*) as cnt FROM $table");
    $row = $r->fetch_assoc();
    printf("%-25s: %3d records\n", $table, $row['cnt']);
}

$conn->close();
echo "\n✅ SETUP COMPLETE!\n";
?>
