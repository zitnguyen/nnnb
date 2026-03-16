<?php
// Simple database query without full Laravel bootstrap
$envPath = __DIR__ . '/.env';
$env = parse_ini_file($envPath);

$pdo = new PDO(
    "mysql:host=" . ($env['DB_HOST'] ?? 'localhost') . ";dbname=" . ($env['DB_DATABASE'] ?? 'datt_booking'),
    $env['DB_USERNAME'] ?? 'root',
    $env['DB_PASSWORD'] ?? '',
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
);

echo "📋 CHECKING USER SETUP:\n\n";

// Check admin user
$stmt = $pdo->query("SELECT id, email, id_doanh_nghiep, id_cua_hang FROM users WHERE email='admin@datt.com' LIMIT 1");
$admin = $stmt->fetch(PDO::FETCH_ASSOC);

if ($admin) {
    echo "Admin user found:\n";
    echo "- ID: " . $admin['id'] . "\n";
    echo "- Email: " . $admin['email'] . "\n";
    echo "- id_doanh_nghiep: " . ($admin['id_doanh_nghiep'] ?? '[NULL]') . "\n";
    echo "- id_cua_hang: " . ($admin['id_cua_hang'] ?? '[NULL]') . "\n\n";
} else {
    echo "❌ Admin user not found\n";
}

// Check companies
$stmt = $pdo->query("SELECT id_doanh_nghiep, ten_doanh_nghiep FROM doanh_nghiep LIMIT 1");
$company = $stmt->fetch(PDO::FETCH_ASSOC);

if ($company) {
    echo "Company available:\n";
    echo "- ID: " . $company['id_doanh_nghiep'] . "\n";
    echo "- Name: " . $company['ten_doanh_nghiep'] . "\n\n";
    
    // Assign company to admin if not assigned
    if ($admin && !$admin['id_doanh_nghiep']) {
        $stmt = $pdo->prepare("UPDATE users SET id_doanh_nghiep = ? WHERE id = ?");
        $stmt->execute([$company['id_doanh_nghiep'], $admin['id']]);
        echo "✅ Assigned admin to company: " . $company['ten_doanh_nghiep'] . "\n";
    }
} else {
    echo "❌ No companies found\n";
}
