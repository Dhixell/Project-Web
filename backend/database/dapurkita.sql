-- Database DapurKita (Tahap 3 PJBL)
-- Dapat diimpor langsung melalui phpMyAdmin atau MySQL CLI

CREATE DATABASE IF NOT EXISTS `dapurkita_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `dapurkita_db`;

-- Tabel penghuni kontrakan
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `role` VARCHAR(50) NOT NULL DEFAULT 'Penghuni',
  `avatar_initial` VARCHAR(5) NOT NULL DEFAULT 'A',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabel stok makanan
CREATE TABLE IF NOT EXISTS `food_stocks` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `category` VARCHAR(100) NOT NULL,
  `qty` INT NOT NULL DEFAULT 1,
  `unit` VARCHAR(50) NOT NULL,
  `emoji` VARCHAR(16) NOT NULL DEFAULT '🥬',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabel jadwal memasak
CREATE TABLE IF NOT EXISTS `cooking_schedules` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `schedule_date` DATE NOT NULL,
  `meal` VARCHAR(150) NOT NULL,
  `person` VARCHAR(100) NOT NULL,
  `cook_time` VARCHAR(20) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabel tugas dapur
CREATE TABLE IF NOT EXISTS `kitchen_tasks` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(150) NOT NULL,
  `person` VARCHAR(100) NOT NULL,
  `due` VARCHAR(50) NOT NULL,
  `done` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabel pengeluaran patungan
CREATE TABLE IF NOT EXISTS `expenses` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(150) NOT NULL,
  `expense_date` DATE NOT NULL,
  `person` VARCHAR(100) NOT NULL,
  `amount` INT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Data awal penghuni kontrakan (4 penghuni aktif)
INSERT INTO `users` (`name`, `role`, `avatar_initial`, `is_active`) VALUES
('Axell', 'Ketua kontrakan', 'A', 1),
('Habibi', 'Penghuni', 'H', 1),
('Ahmad Rizqi', 'Penghuni', 'A', 1),
('Ryfaathir', 'Penghuni', 'R', 1);

-- Data awal stok makanan
INSERT INTO `food_stocks` (`name`, `category`, `qty`, `unit`, `emoji`, `updated_at`) VALUES
('Beras', 'Sembako', 5, 'kg', '🍚', NOW()),
('Telur', 'Protein', 8, 'butir', '🥚', NOW()),
('Minyak goreng', 'Sembako', 1, 'liter', '🫗', DATE_SUB(NOW(), INTERVAL 1 DAY)),
('Mi instan', 'Makanan cepat saji', 10, 'bungkus', '🍜', DATE_SUB(NOW(), INTERVAL 1 DAY)),
('Bawang merah', 'Bumbu', 2, 'ons', '🧅', DATE_SUB(NOW(), INTERVAL 2 DAY)),
('Gula', 'Sembako', 3, 'kg', '🧂', DATE_SUB(NOW(), INTERVAL 2 DAY));

-- Data awal jadwal memasak
INSERT INTO `cooking_schedules` (`schedule_date`, `meal`, `person`, `cook_time`) VALUES
(CURDATE(), 'Nasi goreng dan telur', 'Axell', '18.00'),
(DATE_ADD(CURDATE(), INTERVAL 1 DAY), 'Sayur sop dan tempe', 'Habibi', '18.30'),
(DATE_ADD(CURDATE(), INTERVAL 2 DAY), 'Ayam kecap', 'Ahmad Rizqi', '19.00');

-- Data awal tugas dapur
INSERT INTO `kitchen_tasks` (`title`, `person`, `due`, `done`) VALUES
('Membersihkan kompor', 'Axell', 'Hari ini', 0),
('Mencuci peralatan makan', 'Habibi', 'Hari ini', 1),
('Membuang sampah dapur', 'Ahmad Rizqi', 'Besok', 0),
('Mengepel lantai dapur', 'Ryfaathir', 'Besok', 0);

-- Data awal pengeluaran patungan
INSERT INTO `expenses` (`name`, `expense_date`, `person`, `amount`) VALUES
('Belanja bahan makanan', DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'Axell', 250000),
('Gas LPG', DATE_SUB(CURDATE(), INTERVAL 3 DAY), 'Habibi', 200000);
