<?php
$conn = mysqli_connect('localhost', 'root', '', 'datt_booking');

echo "=== ACCOUNT 2 DETAILS ===\n";
$query = "SELECT * FROM tai_khoan WHERE id_tai_khoan = 2";
$result = mysqli_query($conn, $query);
$account = mysqli_fetch_assoc($result);

echo "ID: " . $account['id_tai_khoan'] . "\n";
echo "Name: " . $account['ho_ten'] . "\n";
echo "Email: " . $account['email'] . "\n";
echo "Phone: " . $account['sdt'] . "\n";
echo "Role ID: " . $account['id_vai_tro'] . "\n";
echo "Store ID: " . $account['id_cua_hang'] . "\n";
echo "Enterprise ID: " . $account['id_doanh_nghiep'] . "\n";

$role_names = [1 => 'Quản trị hệ thống', 2 => 'Nhân viên quán', 3 => 'Khách hàng', 4 => 'Doanh nghiệp', 5 => 'Quản lý', 6 => 'Doanh nghiệp 2'];
echo "Role: " . ($role_names[$account['id_vai_tro']] ?? 'Unknown') . "\n\n";

// Check store info
if ($account['id_cua_hang']) {
    echo "=== STORE INFO ===\n";
    $store_query = "SELECT * FROM cua_hang WHERE id_cua_hang = " . $account['id_cua_hang'];
    $store_result = mysqli_query($conn, $store_query);
    $store = mysqli_fetch_assoc($store_result);
    echo "Store: " . $store['ten_cua_hang'] . "\n";
    echo "Address: " . $store['dia_chi'] . "\n";
    echo "Enterprise: " . $store['id_doanh_nghiep'] . "\n\n";
    
    // Check dishes for this store
    echo "=== DISHES FOR THIS STORE ===\n";
    $dish_query = "SELECT * FROM mon_an WHERE id_cua_hang = " . $account['id_cua_hang'];
    $dish_result = mysqli_query($conn, $dish_query);
    $dish_count = mysqli_num_rows($dish_result);
    echo "Total dishes: $dish_count\n";
    while ($dish = mysqli_fetch_assoc($dish_result)) {
        echo "  - " . $dish['ten_mon_an'] . " (ID: " . $dish['id_mon_an'] . ")\n";
    }
} else {
    echo "⚠ Account 2 has NO STORE ASSIGNED\n";
}

echo "\n=== ALL STORES IN DATABASE ===\n";
$all_stores = mysqli_query($conn, "SELECT id_cua_hang, ten_cua_hang FROM cua_hang");
while ($s = mysqli_fetch_assoc($all_stores)) {
    echo "Store ID " . $s['id_cua_hang'] . ": " . $s['ten_cua_hang'] . "\n";
}
?>
