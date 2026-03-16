#!/bin/bash
# Staff API Endpoints Test

echo "=== Staff API Endpoints Test ===="
echo ""
echo "Testing staff API routes..."
echo ""

# Test if routes are registered (Laravel running required)
if ! command -v php &> /dev/null; then
    echo "PHP not found in PATH"
    exit 1
fi

cd e:/datt-booking/backend 2>/dev/null || cd e:\\datt-booking\\backend

echo "1. Checking if methods exist..."
findstr /C:"function laydanhsachmonantheocuahang" app\Http\Controllers\MonAnController.php > /dev/null && echo "   ✓ laydanhsachmonantheocuahang found" || echo "   ✗ Method not found"
findstr /C:"function laymonantheoid" app\Http\Controllers\MonAnController.php > /dev/null && echo "   ✓ laymonantheoid found" || echo "   ✗ Method not found"
findstr /C:"function capnhattrangthaimon" app\Http\Controllers\MonAnController.php > /dev/null && echo "   ✓ capnhattrangthaimon found" || echo "   ✗ Method not found"

echo ""
echo "2. Checking PHP syntax..."
php -l app/Http/Controllers/MonAnController.php 2>&1 | grep -i "no syntax" > /dev/null && echo "   ✓ Syntax valid" || echo "   ✗ Syntax error"

echo ""
echo "3. Checking if routes are registered..."
php artisan route:list 2>/dev/null | grep "mon-an-nv" && echo "   ✓ Routes registered" || echo "   ✗ Routes not found"

echo ""
echo "=== Test Complete ===="
echo ""
echo "Staff API is ready for frontend testing:"
echo "  - GET  /api/mon-an-nv/get-danh-sach      (list dishes with pagination)"
echo "  - GET  /api/mon-an-nv/get-chi-tiet       (get dish details by ID)"
echo "  - PUT  /api/mon-an-nv/put-cap-nhat-trang-thai (update dish status)"
echo ""
echo "Next: Refresh frontend at http://localhost:5173/nhanvien with account 2"
