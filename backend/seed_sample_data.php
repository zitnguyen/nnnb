<?php
// Insert sample categories and dishes for testing
$env = parse_ini_file('.env');
$pdo = new PDO(
    "mysql:host=" . ($env['DB_HOST'] ?? 'localhost') . ";dbname=" . ($env['DB_DATABASE'] ?? 'datt_booking'),
    $env['DB_USERNAME'] ?? 'root',
    $env['DB_PASSWORD'] ?? ''
);

echo "📋 SEEDING SAMPLE DATA:\n\n";

// Get first store and company
$stmt = $pdo->query("SELECT id_cua_hang FROM cua_hang LIMIT 1");
$store = $stmt->fetch(PDO::FETCH_ASSOC);
$storeId = $store['id_cua_hang'] ?? 1;

$stmt = $pdo->query("SELECT id_doanh_nghiep FROM doanh_nghiep LIMIT 1");
$company = $stmt->fetch(PDO::FETCH_ASSOC);
$companyId = $company['id_doanh_nghiep'] ?? 1;

echo "Using Store ID: $storeId, Company ID: $companyId\n\n";

// Insert categories with active = true
$categories = [
    ['Appetizers', 'Khai Vị', 'Các món khai vị ngon'],
    ['Main Courses', 'Món Chính', 'Các món chính'],
    ['Seafood', 'Hải Sản', 'Các món hải sản tươi'],
    ['Beverages', 'Thức Uống', 'Nước uống đa dạng'],
];

foreach ($categories as $cat) {
    $stmt = $pdo->prepare("INSERT IGNORE INTO danh_muc (ten_danh_muc, mo_ta, ngay_tao, ngay_cap_nhat, id_cua_hang, id_doanh_nghiep, active, created_at, updated_at) VALUES (?, ?, NOW(), NOW(), ?, ?, 1, NOW(), NOW())");
    $stmt->execute([$cat[0], $cat[2], $storeId, $companyId]);
}
echo "✅ Inserted categories\n";

// Get category ID
$stmt = $pdo->query("SELECT id_danh_muc FROM danh_muc LIMIT 1");
$catResult = $stmt->fetch(PDO::FETCH_ASSOC);
$catId = $catResult['id_danh_muc'] ?? 1;

// Insert dishes with active = true
$dishes = [
    ['Spring Rolls', 'Traditional appetizer', 25000],
    ['Grilled Chicken', 'Fresh grilled chicken', 85000],
    ['Shrimp Fried Rice', 'Delicious fried rice', 45000],
    ['Fresh Orange Juice', 'Freshly squeezed', 15000],
];

foreach ($dishes as $dish) {
    $stmt = $pdo->prepare("INSERT IGNORE INTO mon_an (id_danh_muc, ten_mon_an, mo_ta, gia, ngay_tao, ngay_cap_nhat, id_cua_hang, active, created_at, updated_at) VALUES (?, ?, ?, ?, NOW(), NOW(), ?, 1, NOW(), NOW())");
    $stmt->execute([$catId, $dish[0], $dish[1], $dish[2], $storeId]);
}
echo "✅ Inserted dishes\n\n";

// Count totals
$stmt = $pdo->query("SELECT COUNT(*) as cnt FROM danh_muc");
$catCount = $stmt->fetch(PDO::FETCH_ASSOC)['cnt'];

$stmt = $pdo->query("SELECT COUNT(*) as cnt FROM mon_an");
$dishCount = $stmt->fetch(PDO::FETCH_ASSOC)['cnt'];

echo "📊 FINAL COUNT:\n";
echo "- Categories: $catCount\n";
echo "- Dishes: $dishCount\n";
