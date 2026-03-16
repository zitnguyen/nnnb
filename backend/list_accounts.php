<?php
$conn = mysqli_connect('localhost', 'root', '', 'datt_booking');

echo "=== AVAILABLE TEST ACCOUNTS ===\n\n";

$query = "SELECT id_tai_khoan, email, sdt, ho_ten, id_vai_tro FROM tai_khoan ORDER BY id_tai_khoan";
$result = mysqli_query($conn, $query);

$roles = [
    1 => 'Quản trị hệ thống',
    2 => 'Nhân viên quán',
    3 => 'Khách hàng',
    4 => 'Doanh nghiệp',
    5 => 'Quản lý',
    6 => 'Doanh nghiệp 2'
];

$count = 0;
while($row = mysqli_fetch_assoc($result)) {
    $count++;
    echo "Tài khoản #$count:\n";
    echo "  ID: {$row['id_tai_khoan']}\n";
    echo "  Email: {$row['email']}\n";
    echo "  Điện thoại: {$row['sdt']}\n";
    echo "  Họ tên: {$row['ho_ten']}\n";
    echo "  Vai trò: " . ($roles[$row['id_vai_tro']] ?? 'Không xác định') . "\n";
    echo "  Mật khẩu: 123456 (default)\n";
    echo "\n";
}

echo "=== HƯỚNG DẪN ĐĂNG NHẬP ===\n";
echo "Chọn một trong những tài khoản trên\n";
echo "Nhập Email hoặc Điện thoại\n";
echo "Nhập mật khẩu: 123456\n";
?>
