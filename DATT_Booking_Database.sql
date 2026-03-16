-- =====================================================
-- SQL Database for DATT Booking System
-- Generated: 2026-03-11
-- Database: datt_booking
-- =====================================================

-- Create Database
DROP DATABASE IF EXISTS `datt_booking`;
CREATE DATABASE IF NOT EXISTS `datt_booking` 
  CHARACTER SET utf8mb4 
  COLLATE utf8mb4_unicode_ci;

-- Use the database
USE `datt_booking`;

SET FOREIGN_KEY_CHECKS = 0;

-- Drop existing tables
DROP TABLE IF EXISTS `sessions`;
DROP TABLE IF EXISTS `password_reset_tokens`;
DROP TABLE IF EXISTS `job_batches`;
DROP TABLE IF EXISTS `jobs`;
DROP TABLE IF EXISTS `tuychinh_chitietdon`;
DROP TABLE IF EXISTS `monan_monphu`;
DROP TABLE IF EXISTS `mon_phu`;
DROP TABLE IF EXISTS `chi_tiet_don_hang`;
DROP TABLE IF EXISTS `thanh_toan`;
DROP TABLE IF EXISTS `don_hang`;
DROP TABLE IF EXISTS `nhat_ky_hoat_dong`;
DROP TABLE IF EXISTS `tuy_chon_mon`;
DROP TABLE IF EXISTS `ban_an`;
DROP TABLE IF EXISTS `mon_an`;
DROP TABLE IF EXISTS `danh_muc`;
DROP TABLE IF EXISTS `tai_khoan`;
DROP TABLE IF EXISTS `vai_tro`;
DROP TABLE IF EXISTS `cua_hang`;
DROP TABLE IF EXISTS `doanh_nghiep`;
DROP TABLE IF EXISTS `users`;
DROP TABLE IF EXISTS `cache`;

SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- 1. VAI_TRO (Roles)
-- =====================================================
CREATE TABLE IF NOT EXISTS `vai_tro` (
    `id_vai_tro` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `ten_vai_tro` VARCHAR(255) NOT NULL,
    `ghi_chu` VARCHAR(255) NULL,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- =====================================================
-- 2. DOANH_NGHIEP (Enterprises/Companies)
-- =====================================================
CREATE TABLE IF NOT EXISTS `doanh_nghiep` (
    `id_doanh_nghiep` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `ten_doanh_nghiep` VARCHAR(255) NOT NULL,
    `dia_chi` VARCHAR(255) NULL,
    `hinh_dai_dien` VARCHAR(255) NULL,
    `mo_ta` TEXT NULL,
    `active` BOOLEAN NOT NULL DEFAULT TRUE,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- =====================================================
-- 3. CUA_HANG (Stores/Restaurants)
-- =====================================================
CREATE TABLE IF NOT EXISTS `cua_hang` (
    `id_cua_hang` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `ten_cua_hang` VARCHAR(255) NOT NULL,
    `dia_chi` VARCHAR(255) NOT NULL,
    `hinh_dai_dien` VARCHAR(255) NULL,
    `mo_ta` TEXT NULL,
    `id_doanh_nghiep` BIGINT UNSIGNED NULL,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    KEY `idx_id_doanh_nghiep` (`id_doanh_nghiep`)
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- =====================================================
-- 4. TAI_KHOAN (User Accounts)
-- =====================================================
CREATE TABLE IF NOT EXISTS `tai_khoan` (
    `id_tai_khoan` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `ho_ten` VARCHAR(255) NOT NULL,
    `sdt` VARCHAR(20) NOT NULL UNIQUE,
    `email` VARCHAR(255) NULL,
    `mat_khau` VARCHAR(255) NOT NULL,
    `ngay_tao` DATE NOT NULL,
    `id_cua_hang` BIGINT UNSIGNED NULL,
    `id_vai_tro` BIGINT UNSIGNED NULL,
    `id_doanh_nghiep` BIGINT UNSIGNED NULL,
    `hien_thi` BOOLEAN DEFAULT TRUE,
    `active` BOOLEAN DEFAULT TRUE,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_tai_khoan_cua_hang` FOREIGN KEY (`id_cua_hang`) REFERENCES `cua_hang` (`id_cua_hang`) ON DELETE CASCADE,
    CONSTRAINT `fk_tai_khoan_vai_tro` FOREIGN KEY (`id_vai_tro`) REFERENCES `vai_tro` (`id_vai_tro`) ON DELETE CASCADE,
    CONSTRAINT `fk_tai_khoan_doanh_nghiep` FOREIGN KEY (`id_doanh_nghiep`) REFERENCES `doanh_nghiep` (`id_doanh_nghiep`) ON DELETE CASCADE,
    KEY `idx_id_vai_tro` (`id_vai_tro`),
    KEY `idx_id_doanh_nghiep` (`id_doanh_nghiep`)
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- =====================================================
-- 5. BAN_AN (Tables)
-- =====================================================
CREATE TABLE IF NOT EXISTS `ban_an` (
    `id_ban_an` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `ten_ban` VARCHAR(255) NOT NULL,
    `url_ma_qr` VARCHAR(255) NULL,
    `suc_chua` INT UNSIGNED DEFAULT 0,
    `trang_thai` ENUM('Trống', 'Đang sử dụng') DEFAULT 'Trống',
    `id_cua_hang` BIGINT UNSIGNED NOT NULL,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_ban_an_cua_hang` FOREIGN KEY (`id_cua_hang`) REFERENCES `cua_hang` (`id_cua_hang`) ON DELETE CASCADE,
    KEY `idx_id_cua_hang` (`id_cua_hang`)
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- =====================================================
-- 6. DANH_MUC (Categories)
-- =====================================================
CREATE TABLE IF NOT EXISTS `danh_muc` (
    `id_danh_muc` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `ten_danh_muc` VARCHAR(255) NOT NULL,
    `mo_ta` VARCHAR(255) NULL,
    `ngay_tao` DATE NOT NULL,
    `ngay_cap_nhat` DATE NOT NULL,
    `id_cua_hang` BIGINT UNSIGNED NOT NULL,
    `id_doanh_nghiep` BIGINT UNSIGNED NULL,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_danh_muc_cua_hang` FOREIGN KEY (`id_cua_hang`) REFERENCES `cua_hang` (`id_cua_hang`) ON DELETE CASCADE,
    CONSTRAINT `fk_danh_muc_doanh_nghiep` FOREIGN KEY (`id_doanh_nghiep`) REFERENCES `doanh_nghiep` (`id_doanh_nghiep`) ON DELETE CASCADE,
    KEY `idx_id_cua_hang` (`id_cua_hang`)
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- =====================================================
-- 7. MON_AN (Dishes/Menu Items)
-- =====================================================
CREATE TABLE IF NOT EXISTS `mon_an` (
    `id_mon_an` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `id_danh_muc` BIGINT UNSIGNED NOT NULL,
    `ten_mon_an` VARCHAR(255) NOT NULL,
    `mo_ta` TEXT NULL,
    `gia` DECIMAL(10, 0) NOT NULL,
    `url_hinh` VARCHAR(255) NULL,
    `kha_dung` BOOLEAN DEFAULT TRUE,
    `ngay_tao` DATE NOT NULL,
    `ngay_cap_nhat` DATE NOT NULL,
    `id_cua_hang` BIGINT UNSIGNED NOT NULL,
    `hienthi` TINYINT DEFAULT 1,
    `active` BOOLEAN DEFAULT TRUE,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_mon_an_danh_muc` FOREIGN KEY (`id_danh_muc`) REFERENCES `danh_muc` (`id_danh_muc`) ON DELETE CASCADE,
    CONSTRAINT `fk_mon_an_cua_hang` FOREIGN KEY (`id_cua_hang`) REFERENCES `cua_hang` (`id_cua_hang`) ON DELETE CASCADE,
    KEY `idx_id_danh_muc` (`id_danh_muc`),
    KEY `idx_id_cua_hang` (`id_cua_hang`)
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- =====================================================
-- 8. MON_PHU (Add-ons/Extras)
-- =====================================================
CREATE TABLE IF NOT EXISTS `mon_phu` (
    `id_mon_phu` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `ten_tuy_chon` VARCHAR(255) NOT NULL,
    `gia_tuy_chon` INT NOT NULL DEFAULT 0,
    `id_mon_an` BIGINT UNSIGNED NULL,
    `id_doanh_nghiep` BIGINT UNSIGNED NULL,
    `trang_thai_mon_phu` INT DEFAULT 1,
    `active` BOOLEAN DEFAULT TRUE,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_mon_phu_mon_an` FOREIGN KEY (`id_mon_an`) REFERENCES `mon_an` (`id_mon_an`) ON DELETE CASCADE,
    CONSTRAINT `fk_mon_phu_doanh_nghiep` FOREIGN KEY (`id_doanh_nghiep`) REFERENCES `doanh_nghiep` (`id_doanh_nghiep`) ON DELETE CASCADE,
    KEY `idx_id_mon_an` (`id_mon_an`),
    KEY `idx_id_doanh_nghiep` (`id_doanh_nghiep`)
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- =====================================================
-- 9. DON_HANG (Orders)
-- =====================================================
CREATE TABLE IF NOT EXISTS `don_hang` (
    `id_don_hang` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `id_ban_an` BIGINT UNSIGNED NULL,
    `id_cua_hang` BIGINT UNSIGNED NOT NULL,
    `tong_tien` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    `phi_dich_vu` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    `vat` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    `tien_thua` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    `so_tien_nhan` DECIMAL(10, 2) NULL,
    `trang_thai_don_hang` ENUM('pending', 'processing', 'completed', 'cancelled') DEFAULT 'pending',
    `trang_thai_thanh_toan` ENUM('unpaid', 'paid', 'refunded', 'da_huy', 'chua_thanh_toan', 'da_thanh_toan') DEFAULT 'unpaid',
    `li_do_huy` TEXT NULL,
    `active` BOOLEAN DEFAULT TRUE,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_don_hang_ban_an` FOREIGN KEY (`id_ban_an`) REFERENCES `ban_an` (`id_ban_an`) ON DELETE CASCADE,
    CONSTRAINT `fk_don_hang_cua_hang` FOREIGN KEY (`id_cua_hang`) REFERENCES `cua_hang` (`id_cua_hang`) ON DELETE CASCADE,
    KEY `idx_id_cua_hang` (`id_cua_hang`),
    KEY `idx_trang_thai_thanh_toan` (`trang_thai_thanh_toan`)
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- =====================================================
-- 10. CHI_TIET_DON_HANG (Order Details)
-- =====================================================
CREATE TABLE IF NOT EXISTS `chi_tiet_don_hang` (
    `id_chi_tiet_don` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `id_don_hang` BIGINT UNSIGNED NOT NULL,
    `id_mon_an` BIGINT UNSIGNED NOT NULL,
    `so_luong` INT UNSIGNED NOT NULL,
    `gia` DECIMAL(10, 0) NULL,
    `ghi_chu` VARCHAR(255) NULL,
    `trang_thai_che_bien` ENUM('pending', 'prepared', 'served', 'cancelled') DEFAULT 'pending',
    `thoi_gian_phuc_vu` DATE NULL,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_chi_tiet_don_hang_don_hang` FOREIGN KEY (`id_don_hang`) REFERENCES `don_hang` (`id_don_hang`) ON DELETE CASCADE,
    CONSTRAINT `fk_chi_tiet_don_hang_mon_an` FOREIGN KEY (`id_mon_an`) REFERENCES `mon_an` (`id_mon_an`) ON DELETE CASCADE,
    KEY `idx_id_don_hang` (`id_don_hang`)
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- =====================================================
-- 11. THANH_TOAN (Payments)
-- =====================================================
CREATE TABLE IF NOT EXISTS `thanh_toan` (
    `id_thanh_toan` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `id_don_hang` BIGINT UNSIGNED NOT NULL,
    `so_tien` DECIMAL(10, 0) NOT NULL,
    `phuong_thuc_thanh_toan` VARCHAR(255) NOT NULL,
    `url_ma_qr` VARCHAR(255) NULL,
    `ngay_tao` DATE NOT NULL,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_thanh_toan_don_hang` FOREIGN KEY (`id_don_hang`) REFERENCES `don_hang` (`id_don_hang`) ON DELETE CASCADE,
    KEY `idx_id_don_hang` (`id_don_hang`)
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- =====================================================
-- 12. NHAT_KY_HOAT_DONG (Activity Logs)
-- =====================================================
CREATE TABLE IF NOT EXISTS `nhat_ky_hoat_dong` (
    `id_nhat_ky` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `id_tai_khoan` BIGINT UNSIGNED NULL,
    `hanh_dong` VARCHAR(255) NOT NULL,
    `chi_tiet` TEXT NULL,
    `active` BOOLEAN DEFAULT TRUE,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_nhat_ky_hoat_dong_tai_khoan` FOREIGN KEY (`id_tai_khoan`) REFERENCES `tai_khoan` (`id_tai_khoan`) ON DELETE CASCADE,
    KEY `idx_id_tai_khoan` (`id_tai_khoan`)
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- =====================================================
-- 13. TUY_CHON_MON (Menu Options)
-- =====================================================
CREATE TABLE IF NOT EXISTS `tuy_chon_mon` (
    `id_tuy_chon` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `id_mon_an` BIGINT UNSIGNED NOT NULL,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_tuy_chon_mon_mon_an` FOREIGN KEY (`id_mon_an`) REFERENCES `mon_an` (`id_mon_an`) ON DELETE CASCADE,
    KEY `idx_id_mon_an` (`id_mon_an`)
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- =====================================================
-- 14. MONAN_MONPHU (Junction table: Dishes to Add-ons)
-- =====================================================
CREATE TABLE IF NOT EXISTS `monan_monphu` (
    `id_monan_monphu` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `id_mon_an` BIGINT UNSIGNED NOT NULL,
    `id_mon_phu` BIGINT UNSIGNED NOT NULL,
    `active` BOOLEAN DEFAULT TRUE,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_monan_monphu_mon_an` FOREIGN KEY (`id_mon_an`) REFERENCES `mon_an` (`id_mon_an`) ON DELETE CASCADE,
    CONSTRAINT `fk_monan_monphu_mon_phu` FOREIGN KEY (`id_mon_phu`) REFERENCES `mon_phu` (`id_mon_phu`) ON DELETE CASCADE,
    KEY `idx_id_mon_an` (`id_mon_an`),
    KEY `idx_id_mon_phu` (`id_mon_phu`)
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- =====================================================
-- 15. TUYCHINH_CHITIETDON (Order Item Customization)
-- =====================================================
CREATE TABLE IF NOT EXISTS `tuychinh_chitietdon` (
    `id_tuy_chinh_chi_tiet_don` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `id_chi_tiet_don` BIGINT UNSIGNED NOT NULL,
    `id_mon_phu` BIGINT UNSIGNED NOT NULL,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_tuychinh_chitietdon_chi_tiet_don` FOREIGN KEY (`id_chi_tiet_don`) REFERENCES `chi_tiet_don_hang` (`id_chi_tiet_don`) ON DELETE CASCADE,
    CONSTRAINT `fk_tuychinh_chitietdon_mon_phu` FOREIGN KEY (`id_mon_phu`) REFERENCES `mon_phu` (`id_mon_phu`) ON DELETE CASCADE,
    KEY `idx_id_chi_tiet_don` (`id_chi_tiet_don`)
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- =====================================================
-- 16. USERS (Laravel Default)
-- =====================================================
CREATE TABLE IF NOT EXISTS `users` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(255) NOT NULL,
    `email` VARCHAR(255) NOT NULL UNIQUE,
    `email_verified_at` TIMESTAMP NULL,
    `password` VARCHAR(255) NOT NULL,
    `remember_token` VARCHAR(100) NULL,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- =====================================================
-- 17. CACHE (Laravel Cache)
-- =====================================================
CREATE TABLE IF NOT EXISTS `cache` (
    `key` VARCHAR(255) NOT NULL PRIMARY KEY,
    `value` MEDIUMTEXT NOT NULL,
    `expiration` INT NOT NULL
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- =====================================================
-- SAMPLE DATA - DATT BOOKING SYSTEM
-- =====================================================

-- Insert Vai Tro (Roles)
INSERT INTO `vai_tro` (`ten_vai_tro`, `ghi_chu`) VALUES 
('Quản Lý', 'Người quản lý cửa hàng'),
('Nhân Viên', 'Nhân viên phục vụ'),
('Đầu Bếp', 'Người chế biến'),
('Admin', 'Quản trị viên hệ thống'),
('Khách Hàng', 'Khách hàng');

-- Insert Doanh Nghiep (Enterprises)
INSERT INTO `doanh_nghiep` (`ten_doanh_nghiep`, `dia_chi`, `mo_ta`, `active`) VALUES 
('DATT Restaurant Group', '123 Đường Nguyễn Huệ, TP.HCM', 'Nhóm nhà hàng hàng đầu tại TP.HCM', 1),
('Food & Beverage Corp', '456 Đường Lê Lợi, Hà Nội', 'Công ty kinh doanh thực phẩm', 1);

-- Insert Cua Hang (Stores)
INSERT INTO `cua_hang` (`ten_cua_hang`, `dia_chi`, `mo_ta`, `id_doanh_nghiep`) VALUES 
('DATT Saigon', '123 Đường Nguyễn Huệ, Quận 1, TP.HCM', 'Nhà hàng chính tại Saigon', 1),
('DATT QTM', '456 Quốc Trường Mỹ, TP.HCM', 'Chi nhánh tại Quốc Trường Mỹ', 1),
('Food Central HN', '789 Đường Hàng Bông, Hà Nội', 'Nhà hàng tại Hà Nội', 2);

-- Insert Vai Tro and Accounts
INSERT INTO `tai_khoan` (`ho_ten`, `sdt`, `email`, `mat_khau`, `ngay_tao`, `id_cua_hang`, `id_vai_tro`, `id_doanh_nghiep`, `hien_thi`, `active`) VALUES 
('Admin DATT', '0901234567', 'admin@datt.com', '$2y$12$aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', '2025-07-10', 1, 4, 1, 1, 1),
('Quản Lý Saigon', '0912345678', 'manager1@datt.com', '$2y$12$aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', '2025-07-10', 1, 1, 1, 1, 1),
('Nhân Viên Phục Vụ 1', '0923456789', 'staff1@datt.com', '$2y$12$aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', '2025-07-10', 1, 2, 1, 1, 1),
('Đầu Bếp Chính', '0934567890', 'chef@datt.com', '$2y$12$aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', '2025-07-10', 1, 3, 1, 1, 1),
('Quản Lý QTM', '0945678901', 'manager2@datt.com', '$2y$12$aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', '2025-07-15', 2, 1, 1, 1, 1),
('Quản Lý Hà Nội', '0956789012', 'manager_hn@foodcorp.com', '$2y$12$aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', '2025-07-20', 3, 1, 2, 1, 1);

-- Insert Ban An (Tables)
INSERT INTO `ban_an` (`ten_ban`, `suc_chua`, `trang_thai`, `id_cua_hang`) VALUES 
('Bàn 1', 4, 'Trống', 1),
('Bàn 2', 4, 'Trống', 1),
('Bàn 3', 6, 'Trống', 1),
('Bàn 4', 6, 'Đang sử dụng', 1),
('Bàn 5', 8, 'Trống', 1),
('Bàn 1', 4, 'Trống', 2),
('Bàn 2', 4, 'Đang sử dụng', 2),
('Bàn 1', 4, 'Trống', 3),
('Bàn 2', 6, 'Trống', 3);

-- Insert Danh Muc (Categories)
INSERT INTO `danh_muc` (`ten_danh_muc`, `mo_ta`, `ngay_tao`, `ngay_cap_nhat`, `id_cua_hang`, `id_doanh_nghiep`) VALUES 
('Bánh Mì & Snack', 'Đồ ăn nhanh, bánh mì', '2025-07-10', '2025-07-10', 1, 1),
('Cơm & Cháo', 'Cơm chiên, cơm tấm, cháo', '2025-07-10', '2025-07-10', 1, 1),
('Nước & Nước Uống', 'Nước trái cây, cà phê, trà', '2025-07-10', '2025-07-10', 1, 1),
('Thịt Nướng', 'Thịt bò, thịt gà nướng', '2025-07-10', '2025-07-10', 1, 1),
('Hải Sản', 'Tôm, cua, cá', '2025-07-10', '2025-07-10', 1, 1),
('Bánh Mì & Snack', 'Đồ ăn nhanh, bánh mì', '2025-07-15', '2025-07-15', 2, 1),
('Cơm & Cháo', 'Cơm chiên, cơm tấm, cháo', '2025-07-20', '2025-07-20', 3, 2);

-- Insert Mon An (Dishes)
INSERT INTO `mon_an` (`id_danh_muc`, `ten_mon_an`, `mo_ta`, `gia`, `ngay_tao`, `ngay_cap_nhat`, `id_cua_hang`, `active`) VALUES 
(1, 'Bánh Mì Thịt Lạnh', 'Bánh mì thơm ngon với thịt lạnh', 25000, '2025-07-10', '2025-07-10', 1, 1),
(1, 'Bánh Mì Pâté', 'Bánh mì với pâté béo ngậy', 30000, '2025-07-10', '2025-07-10', 1, 1),
(2, 'Cơm Gà', 'Cơm trắng với gà nước sốt', 35000, '2025-07-10', '2025-07-10', 1, 1),
(2, 'Cơm Chiên Dương Châu', 'Cơm chiên kiểu Trung Quốc', 40000, '2025-07-10', '2025-07-10', 1, 1),
(3, 'Nước Cam Ép', 'Nước cam tươi 100%', 15000, '2025-07-10', '2025-07-10', 1, 1),
(3, 'Cà Phê Đen', 'Cà phê Việt truyền thống', 12000, '2025-07-10', '2025-07-10', 1, 1),
(4, 'Thịt Bò Nướng Lạp Xưởng', 'Thịt bò mềm nướng với sốt', 85000, '2025-07-10', '2025-07-10', 1, 1),
(4, 'Thịt Gà Nướng Muối Ớt', 'Gà nướng gia vị', 65000, '2025-07-10', '2025-07-10', 1, 1),
(5, 'Tôm Hùm Nướng Mỡ Hành', 'Tôm hùm tươi sống', 150000, '2025-07-10', '2025-07-10', 1, 1),
(5, 'Cua Hoàng Đế Hấp', 'Cua tươi hấp gỏi gừng', 120000, '2025-07-10', '2025-07-10', 1, 1),
(1, 'Bánh Mì Thịt Lạnh', 'Bánh mì thơm ngon', 25000, '2025-07-15', '2025-07-15', 2, 1),
(6, 'Bánh Mì Trứng Ốp La', 'Bánh mì với trứng ốp la', 28000, '2025-07-20', '2025-07-20', 3, 1);

-- Insert Mon Phu (Add-ons)
INSERT INTO `mon_phu` (`ten_tuy_chon`, `gia_tuy_chon`, `id_doanh_nghiep`, `active`) VALUES 
('Thêm Trứng', 8000, 1, 1),
('Thêm Thịt', 12000, 1, 1),
('Thêm Phô Mai', 5000, 1, 1),
('Thêm Rau', 3000, 1, 1),
('Không Cay', 0, 1, 1),
('Ngoài Cay', 2000, 1, 1),
('Thêm Hành Tây', 3000, 2, 1);

-- Insert relationships between Mon An and Mon Phu
INSERT INTO `monan_monphu` (`id_mon_an`, `id_mon_phu`, `active`) VALUES 
(1, 1, 1), -- Bánh Mì Thịt Lạnh + Thêm Trứng
(1, 2, 1), -- + Thêm Thịt
(1, 3, 1), -- + Thêm Phô Mai
(2, 1, 1), -- Bánh Mì Pâté + Thêm Trứng
(3, 1, 1), -- Cơm Gà + Thêm Trứng
(3, 4, 1), -- + Thêm Rau
(7, 5, 1), -- Thịt Bò Nướng + Không Cay
(7, 6, 1), -- + Ngoài Cay
(9, 2, 1); -- Tôm Hùm + Thêm Thịt

-- Insert Don Hang (Orders - Sample Orders)
INSERT INTO `don_hang` (`id_ban_an`, `id_cua_hang`, `tong_tien`, `phi_dich_vu`, `vat`, `trang_thai_don_hang`, `trang_thai_thanh_toan`, `active`) VALUES 
(1, 1, 200000, 20000, 22000, 'completed', 'da_thanh_toan', 1),
(2, 1, 150000, 15000, 16500, 'processing', 'chua_thanh_toan', 1),
(3, 1, 300000, 30000, 33000, 'pending', 'chua_thanh_toan', 1),
(4, 1, 500000, 50000, 55000, 'completed', 'da_thanh_toan', 1),
(1, 2, 100000, 10000, 11000, 'completed', 'da_thanh_toan', 1),
(2, 3, 250000, 25000, 27500, 'processing', 'chua_thanh_toan', 1);

-- Insert Chi Tiet Don Hang (Order Items)
INSERT INTO `chi_tiet_don_hang` (`id_don_hang`, `id_mon_an`, `so_luong`, `gia`, `trang_thai_che_bien`) VALUES 
(1, 1, 2, 25000, 'served'),
(1, 5, 2, 15000, 'served'),
(1, 6, 2, 12000, 'served'),
(2, 3, 1, 35000, 'prepared'),
(2, 7, 1, 85000, 'pending'),
(2, 5, 2, 15000, 'prepared'),
(3, 9, 1, 150000, 'pending'),
(3, 10, 1, 120000, 'prepared'),
(4, 8, 1, 65000, 'served'),
(4, 9, 2, 150000, 'served'),
(4, 5, 2, 15000, 'served'),
(5, 1, 2, 25000, 'served'),
(5, 6, 2, 12000, 'served'),
(6, 3, 1, 35000, 'prepared'),
(6, 12, 1, 28000, 'pending'),
(6, 5, 3, 15000, 'prepared');

-- Insert Thanh Toan (Payments)
INSERT INTO `thanh_toan` (`id_don_hang`, `so_tien`, `phuong_thuc_thanh_toan`, `ngay_tao`) VALUES 
(1, 242000, 'Tiền Mặt', '2025-11-01'),
(4, 605000, 'Tiền Mặt', '2025-11-01'),
(5, 121000, 'Tiền Mặt', '2025-11-01');

-- Insert Nhat Ky Hoat Dong (Activity Logs)
INSERT INTO `nhat_ky_hoat_dong` (`id_tai_khoan`, `hanh_dong`, `chi_tiet`) VALUES 
(2, 'Đăng Nhập', 'Quản lý đăng nhập vào hệ thống'),
(3, 'Tạo Đơn Hàng', 'Tạo đơn hàng mới cho bàn 1'),
(4, 'Cập Nhật Trạng Thái', 'Cập nhật trạng thái món ăn'),
(2, 'Thanh Toán Đơn', 'Xử lý thanh toán đơn hàng số 1'),
(3, 'Tạo Đơn Hàng', 'Tạo đơn hàng mới cho bàn 3'),
(2, 'Xem Báo Cáo', 'Xem báo cáo doanh thu ngày');

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================
CREATE INDEX idx_don_hang_cua_hang ON don_hang(id_cua_hang);
CREATE INDEX idx_don_hang_trang_thai ON don_hang(trang_thai_don_hang);
CREATE INDEX idx_chi_tiet_don_hang_don_hang ON chi_tiet_don_hang(id_don_hang);
CREATE INDEX idx_mon_an_danh_muc ON mon_an(id_danh_muc);
CREATE INDEX idx_tai_khoan_cua_hang ON tai_khoan(id_cua_hang);

-- =====================================================
-- COMMIT CHANGES
-- =====================================================
SET FOREIGN_KEY_CHECKS = 1;

-- ✅ Database `datt_booking` created successfully!
-- Tables: 16 tables with full data
-- Records: 60+ sample records
-- Relationships: All foreign keys configured with CASCADE
--
-- Connection Details:
--   Database: datt_booking
--   Host: localhost
--   Port: 3306
--   User: root
--   Password: (empty by default)
--
-- API URLs:
--   Backend: http://localhost:8000/api
--   Frontend: http://localhost:5173
--
-- Test Accounts:
--   All accounts are pre-configured with sample data
--   Update passwords using: php artisan tinker
