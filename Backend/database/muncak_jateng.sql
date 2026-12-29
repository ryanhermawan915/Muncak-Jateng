-- ============================================================
-- Database : muncak_jateng
-- Project  : Muncak Jateng
-- Engine   : MySQL 8.0+ / MariaDB 10.4+
-- Charset  : utf8mb4
--
-- Cara menjalankan:
--   mysql -u root -p < muncak_jateng.sql
-- atau import file ini melalui phpMyAdmin / MySQL Workbench.
--
-- Catatan:
--   1. Script ini membuat database jika belum ada.
--   2. Jika tabel dengan nama yang sama sudah ada, script tidak
--      menghapus atau menimpa tabel tersebut.
--   3. Jalankan pada database development yang masih kosong.
-- ============================================================

CREATE DATABASE IF NOT EXISTS muncak_jateng
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE muncak_jateng;

-- ------------------------------------------------------------
-- 1. USERS
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    password VARCHAR(255) NOT NULL COMMENT 'Simpan password hash, bukan password asli',
    phone VARCHAR(20) NULL,
    role ENUM('admin', 'user') NOT NULL DEFAULT 'user',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_users_email (email),
    KEY idx_users_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 2. MOUNTAINS
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS mountains (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    name VARCHAR(150) NOT NULL,
    location VARCHAR(255) NOT NULL,
    province VARCHAR(100) NOT NULL DEFAULT 'Jawa Tengah',
    height INT UNSIGNED NULL COMMENT 'Ketinggian dalam meter di atas permukaan laut',
    difficulty VARCHAR(50) NULL,
    risk_level VARCHAR(50) NULL,
    grade VARCHAR(30) NULL,
    permit_posts INT UNSIGNED NULL,
    status ENUM('open', 'closed') NOT NULL DEFAULT 'open',
    tektok_price DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    camp_price DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    description TEXT NULL,
    image VARCHAR(255) NULL COMMENT 'Path/URL gambar, bukan data binary',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_mountains_name (name),
    KEY idx_mountains_status (status),
    KEY idx_mountains_province (province)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 3. TRAILS
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS trails (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    mountain_id BIGINT UNSIGNED NOT NULL,
    name VARCHAR(150) NOT NULL,
    basecamp VARCHAR(150) NULL,
    difficulty VARCHAR(50) NULL,
    duration VARCHAR(50) NULL,
    quota INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Kuota default; kuota per tanggal disimpan di schedules',
    distance VARCHAR(50) NULL,
    elevation_start VARCHAR(50) NULL,
    posts_count INT UNSIGNED NULL,
    water_source TEXT NULL,
    terrain TEXT NULL,
    description TEXT NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_trails_mountain_id (mountain_id),
    KEY idx_trails_active (is_active),
    CONSTRAINT fk_trails_mountain
      FOREIGN KEY (mountain_id) REFERENCES mountains (id)
      ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 4. MOUNTAIN FACILITIES
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS mountain_facilities (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    mountain_id BIGINT UNSIGNED NOT NULL,
    facility_name VARCHAR(150) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_mountain_facility (mountain_id, facility_name),
    CONSTRAINT fk_facilities_mountain
      FOREIGN KEY (mountain_id) REFERENCES mountains (id)
      ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 5. MOUNTAIN RULES
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS mountain_rules (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    mountain_id BIGINT UNSIGNED NOT NULL,
    rule_description TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_rules_mountain_id (mountain_id),
    CONSTRAINT fk_rules_mountain
      FOREIGN KEY (mountain_id) REFERENCES mountains (id)
      ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 6. SCHEDULES
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS schedules (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    trail_id BIGINT UNSIGNED NOT NULL,
    hiking_date DATE NOT NULL,
    quota INT UNSIGNED NOT NULL,
    used_quota INT UNSIGNED NOT NULL DEFAULT 0,
    status ENUM('available', 'full', 'closed') NOT NULL DEFAULT 'available',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_schedule_trail_date (trail_id, hiking_date),
    KEY idx_schedules_date_status (hiking_date, status),
    CONSTRAINT fk_schedules_trail
      FOREIGN KEY (trail_id) REFERENCES trails (id)
      ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 7. BOOKINGS
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS bookings (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    booking_code VARCHAR(50) NOT NULL,
    user_id BIGINT UNSIGNED NOT NULL,
    schedule_id BIGINT UNSIGNED NOT NULL,
    booking_type ENUM('tektok', 'camp') NOT NULL,
    hikers_count INT UNSIGNED NOT NULL,
    ticket_price DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT 'Harga per pendaki saat booking',
    insurance_fee DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT 'Total biaya asuransi untuk booking',
    total_price DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    status ENUM('pending', 'confirmed', 'cancelled', 'rejected') NOT NULL DEFAULT 'pending',
    booking_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_bookings_code (booking_code),
    KEY idx_bookings_user (user_id),
    KEY idx_bookings_schedule (schedule_id),
    KEY idx_bookings_status_date (status, booking_date),
    CONSTRAINT fk_bookings_user
      FOREIGN KEY (user_id) REFERENCES users (id)
      ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_bookings_schedule
      FOREIGN KEY (schedule_id) REFERENCES schedules (id)
      ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 8. BOOKING HIKERS
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS booking_hikers (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    booking_id BIGINT UNSIGNED NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    identity_number VARCHAR(50) NULL,
    phone VARCHAR(20) NULL,
    emergency_contact VARCHAR(20) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_booking_hikers_booking (booking_id),
    CONSTRAINT fk_booking_hikers_booking
      FOREIGN KEY (booking_id) REFERENCES bookings (id)
      ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 9. PAYMENTS
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS payments (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    booking_id BIGINT UNSIGNED NOT NULL,
    payment_method VARCHAR(50) NOT NULL,
    payment_code VARCHAR(100) NULL,
    amount DECIMAL(12,2) NOT NULL,
    status ENUM('pending', 'paid', 'failed', 'expired', 'refunded') NOT NULL DEFAULT 'pending',
    paid_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_payments_booking (booking_id),
    UNIQUE KEY uq_payments_code (payment_code),
    KEY idx_payments_status (status),
    CONSTRAINT fk_payments_booking
      FOREIGN KEY (booking_id) REFERENCES bookings (id)
      ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 10. ARTICLE CATEGORIES
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS article_categories (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(120) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_article_categories_name (name),
    UNIQUE KEY uq_article_categories_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 11. ARTICLES
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS articles (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    category_id BIGINT UNSIGNED NULL,
    author_id BIGINT UNSIGNED NULL,
    title VARCHAR(200) NOT NULL,
    slug VARCHAR(220) NOT NULL,
    excerpt TEXT NULL,
    content LONGTEXT NOT NULL,
    image VARCHAR(255) NULL,
    status ENUM('draft', 'published') NOT NULL DEFAULT 'draft',
    published_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_articles_slug (slug),
    KEY idx_articles_category (category_id),
    KEY idx_articles_author (author_id),
    KEY idx_articles_status_published (status, published_at),
    CONSTRAINT fk_articles_category
      FOREIGN KEY (category_id) REFERENCES article_categories (id)
      ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT fk_articles_author
      FOREIGN KEY (author_id) REFERENCES users (id)
      ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- DATA AWAL MINIMAL
-- Kategori artikel dapat langsung digunakan.
-- Akun admin dibuat melalui endpoint/seed khusus setelah
-- password di-hash oleh aplikasi Flask.
-- ------------------------------------------------------------
INSERT IGNORE INTO article_categories (name, slug) VALUES
('Tips Pendakian', 'tips-pendakian'),
('Informasi Gunung', 'informasi-gunung'),
('Keselamatan', 'keselamatan'),
('Cerita Pendakian', 'cerita-pendakian');

-- ------------------------------------------------------------
-- VERIFIKASI
-- ------------------------------------------------------------
SHOW TABLES;
