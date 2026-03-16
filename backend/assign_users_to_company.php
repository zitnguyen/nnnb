<?php
// Simple script to assign users to companies
$env = parse_ini_file('.env');
$pdo = new PDO(
    "mysql:host=" . ($env['DB_HOST'] ?? 'localhost') . ";dbname=" . ($env['DB_DATABASE'] ?? 'datt_booking'),
    $env['DB_USERNAME'] ?? 'root',
    $env['DB_PASSWORD'] ?? ''
);

echo "📋 ASSIGNING USERS TO COMPANIES:\n\n";

// Get first company
$stmt = $pdo->query("SELECT id_doanh_nghiep, ten_doanh_nghiep FROM doanh_nghiep LIMIT 1");
$company = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$company) {
    echo "❌ No companies found. Creating one...\n";
    $stmt = $pdo->prepare("INSERT INTO doanh_nghiep (ten_doanh_nghiep, created_at, updated_at) VALUES (?, NOW(), NOW())");
    $stmt->execute(['DATT Booking Co.']);
    $companyId = $pdo->lastInsertId();
    echo "✅ Created company ID: $companyId\n\n";
} else {
    $companyId = $company['id_doanh_nghiep'];
    echo "Found company: " . $company['ten_doanh_nghiep'] . "\n\n";
}

// Assign all users to this company
$stmt = $pdo->prepare("UPDATE tai_khoan SET id_doanh_nghiep = ? WHERE id_doanh_nghiep IS NULL");
$stmt->execute([$companyId]);
$count = $stmt->rowCount();
echo "✅ Assigned $count users to company ID: $companyId\n";

// Show users
$stmt = $pdo->query("SELECT id_tai_khoan, email, id_doanh_nghiep FROM tai_khoan ORDER BY email");
echo "\nUsers:\n";
while ($user = $stmt->fetch(PDO::FETCH_ASSOC)) {
    echo "- " . $user['email'] . " => DN ID: " . ($user['id_doanh_nghiep'] ?? 'NULL') . "\n";
}
