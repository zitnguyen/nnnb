<?php
$host = 'localhost';
$user = 'root';
$password = '';
$db = 'datt_booking';

$conn = new mysqli($host, $user, $password, $db);

if ($conn->connect_error) {
    die("❌ Connection failed: " . $conn->connect_error);
}

echo "=== CREATE ADMIN ACCOUNT ===\n\n";

// Step 1: Check vai_tro (roles)
echo "1️⃣  Checking vai_tro (roles)...\n";
$roles_result = $conn->query("SELECT id_vai_tro, ten_vai_tro FROM vai_tro");
if (!$roles_result || $roles_result->num_rows == 0) {
    echo "   ❌ No roles found. Creating role...\n";
    $conn->query("INSERT INTO vai_tro (ten_vai_tro) VALUES ('Quản lý')");
    $admin_role_id = $conn->insert_id;
    echo "   ✅ Created role: Quản lý (ID: $admin_role_id)\n";
} else {
    $role = $roles_result->fetch_assoc();
    $admin_role_id = $role['id_vai_tro'];
    echo "   ✅ Found role: " . $role['ten_vai_tro'] . " (ID: $admin_role_id)\n";
}

// Step 2: Check cua_hang (stores)
echo "\n2️⃣  Checking cua_hang (stores)...\n";
$stores_result = $conn->query("SELECT id_cua_hang, ten_cua_hang FROM cua_hang");
if (!$stores_result || $stores_result->num_rows == 0) {
    echo "   ❌ No stores found. Creating store...\n";
    $conn->query("INSERT INTO cua_hang (ten_cua_hang, dia_chi) VALUES ('Cửa hàng chính', 'Địa chỉ mặc định')");
    $store_id = $conn->insert_id;
    echo "   ✅ Created store: Cửa hàng chính (ID: $store_id)\n";
} else {
    $store = $stores_result->fetch_assoc();
    $store_id = $store['id_cua_hang'];
    echo "   ✅ Found store: " . $store['ten_cua_hang'] . " (ID: $store_id)\n";
}

// Step 3: Create admin account
echo "\n3️⃣  Creating admin account...\n";
$email = 'admin@datt.com';
$password_plain = 'admin123';
$password_hash = password_hash($password_plain, PASSWORD_BCRYPT);
$full_name = 'Quản lý hệ thống';
$phone = '0987654321';
$today = date('Y-m-d');

$check = $conn->query("SELECT id_tai_khoan FROM tai_khoan WHERE email = '$email'");
if ($check && $check->num_rows > 0) {
    echo "   ⚠️  Account already exists\n";
} else {
    $sql = "INSERT INTO tai_khoan 
            (ho_ten, sdt, email, mat_khau, ngay_tao, id_cua_hang, id_vai_tro, hien_thi, created_at, updated_at) 
            VALUES 
            ('$full_name', $phone, '$email', '$password_hash', '$today', $store_id, $admin_role_id, 1, NOW(), NOW())";
    
    if ($conn->query($sql)) {
        echo "   ✅ Admin account created successfully!\n";
        echo "   📧 Email: $email\n";
        echo "   🔐 Password: $password_plain\n";
    } else {
        echo "   ❌ Error: " . $conn->error . "\n";
    }
}

// Step 4: Verify
echo "\n4️⃣  Verifying...\n";
$verify = $conn->query("SELECT id_tai_khoan, ho_ten, email FROM tai_khoan");
echo "   Total accounts: " . $verify->num_rows . "\n";
while ($row = $verify->fetch_assoc()) {
    echo "   - " . $row['ho_ten'] . " (" . $row['email'] . ")\n";
}

echo "\n✅ DONE! Try login again with:\n";
echo "   Email: admin@datt.com\n";
echo "   Password: admin123\n";

$conn->close();
?>
