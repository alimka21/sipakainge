-- ==============================================================================
-- SIPAKAINGE - UPT SPF SD NEGERI PERCONTOHAN PAM
-- Skema Database MySQL / MariaDB (Hostinger Business Web Hosting / phpMyAdmin)
--
-- Kompatibel dengan MySQL 8.0+ dan MariaDB 10.6+ (standar Hostinger).
-- Cara pakai di Hostinger phpMyAdmin:
--   1. Buat database MySQL di hPanel Hostinger, lalu buka phpMyAdmin.
--   2. Pilih database tersebut -> tab Import -> pilih file `mysql-schema.sql` -> Go.
--   3. (Jika migrasi data lama) Import `mysql-import-data.sql` setelahnya.
-- ==============================================================================

SET NAMES utf8mb4;
SET TIME_ZONE = '+00:00';
SET FOREIGN_KEY_CHECKS = 0;

-- ------------------------------------------------------------------------------
-- 1. PENGATURAN SEKOLAH (1 baris, id = 1)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `school_settings` (
    `id` TINYINT UNSIGNED NOT NULL DEFAULT 1,
    `school_name` VARCHAR(255) NOT NULL DEFAULT 'UPT SPF SD NEGERI PERCONTOHAN PAM',
    `principal_name` VARCHAR(255) NOT NULL,
    `principal_nip` VARCHAR(64) NULL,
    `principal_photo_url` TEXT NULL,
    `principal_password_hash` VARCHAR(255) NULL,
    `semester_aktif` VARCHAR(64) NOT NULL DEFAULT 'Ganjil 2026/2027',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 2. GURU & OBSERVER (teachers)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `teachers` (
    `id` VARCHAR(64) NOT NULL,
    `nip` VARCHAR(64) NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `role` VARCHAR(100) NOT NULL DEFAULT 'Guru Kelas',
    `rombel` VARCHAR(100) NULL,
    `subject` VARCHAR(150) NULL,
    `avatar` TEXT NULL,
    `is_observer` TINYINT(1) NOT NULL DEFAULT 0,
    `initials` VARCHAR(16) NULL,
    `fase` VARCHAR(16) NULL,
    `fase_label` VARCHAR(100) NULL,
    `topic` TEXT NULL,
    `target_schedule` VARCHAR(100) NULL,
    `schedule_time` VARCHAR(64) NULL,
    `focus_supervision` TEXT NULL,
    `focus_supervision_desc` TEXT NULL,
    `stage` VARCHAR(32) NULL,
    `stage_badge_text` VARCHAR(100) NULL,
    `stage_badge_type` VARCHAR(32) NULL,
    `score` DECIMAL(3, 2) NULL,
    `notes` TEXT NULL,
    `assigned_observer_name` VARCHAR(255) NULL,
    `assigned_at` VARCHAR(64) NULL,
    `username` VARCHAR(100) NULL,
    `password_hash` VARCHAR(255) NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `teachers_username_unik` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 3. KELAS / ROMBEL + WALI KELAS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `rombel` (
    `id` VARCHAR(64) NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `fase` VARCHAR(16) NOT NULL,
    `wali_kelas_id` VARCHAR(64) NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `rombel_name_unik` (`name`),
    UNIQUE KEY `rombel_wali_kelas_unik` (`wali_kelas_id`),
    CONSTRAINT `rombel_wali_kelas_fkey`
        FOREIGN KEY (`wali_kelas_id`) REFERENCES `teachers` (`id`)
        ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 4. DATA MURID (murid)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `murid` (
    `id` VARCHAR(64) NOT NULL,
    `nisn` VARCHAR(32) NOT NULL,
    `nis` VARCHAR(32) NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `rombel` VARCHAR(100) NOT NULL,
    `gender` VARCHAR(4) NULL,
    `parent_name` VARCHAR(255) NULL,
    `parent_phone` VARCHAR(64) NULL,
    `wake_up_time` VARCHAR(16) NULL DEFAULT '05:00',
    `bed_time` VARCHAR(16) NULL DEFAULT '21:00',
    `fase` VARCHAR(16) NULL,
    `tanggal_lahir` DATE NULL,
    `alamat` TEXT NULL,
    `avatar` TEXT NULL,
    `habits` JSON NULL,
    `prayers` JSON NULL,
    `notes` TEXT NULL,
    `parent_password_hash` VARCHAR(255) NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `murid_nisn_unik` (`nisn`),
    KEY `idx_murid_rombel` (`rombel`),
    CONSTRAINT `murid_rombel_fkey`
        FOREIGN KEY (`rombel`) REFERENCES `rombel` (`name`)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 5. JURNAL HARIAN 7 KAIH (daily_habits)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `daily_habits` (
    `id` CHAR(36) NOT NULL,
    `murid_id` VARCHAR(64) NOT NULL,
    `date` VARCHAR(16) NOT NULL,
    `wake_up_time` VARCHAR(16) NULL,
    `bed_time` VARCHAR(16) NULL,
    `habits` JSON NULL,
    `prayers` JSON NULL,
    `notes` TEXT NULL,
    `divalidasi` TINYINT(1) NOT NULL DEFAULT 0,
    `divalidasi_oleh` VARCHAR(64) NULL,
    `divalidasi_pada` DATETIME NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `unique_murid_date` (`murid_id`, `date`),
    KEY `idx_daily_habits_date` (`date`),
    CONSTRAINT `daily_habits_murid_fkey`
        FOREIGN KEY (`murid_id`) REFERENCES `murid` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `daily_habits_validator_fkey`
        FOREIGN KEY (`divalidasi_oleh`) REFERENCES `teachers` (`id`)
        ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 6. PRESENSI MURID
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `presensi` (
    `id` CHAR(36) NOT NULL,
    `murid_id` VARCHAR(64) NOT NULL,
    `tanggal` DATE NOT NULL,
    `status` VARCHAR(16) NOT NULL,
    `keterangan` TEXT NULL,
    `dicatat_oleh` VARCHAR(64) NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `presensi_murid_tanggal_unik` (`murid_id`, `tanggal`),
    KEY `idx_presensi_murid` (`murid_id`, `tanggal`),
    CONSTRAINT `presensi_murid_fkey`
        FOREIGN KEY (`murid_id`) REFERENCES `murid` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `presensi_teacher_fkey`
        FOREIGN KEY (`dicatat_oleh`) REFERENCES `teachers` (`id`)
        ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 7. NILAI AKADEMIK MAPEL
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `nilai_akademik` (
    `id` CHAR(36) NOT NULL,
    `murid_id` VARCHAR(64) NOT NULL,
    `mapel` VARCHAR(150) NOT NULL,
    `nama_tugas` VARCHAR(255) NOT NULL,
    `nilai` DECIMAL(5, 2) NOT NULL,
    `dicatat_oleh` VARCHAR(64) NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_nilai_murid` (`murid_id`, `mapel`),
    CONSTRAINT `nilai_murid_fkey`
        FOREIGN KEY (`murid_id`) REFERENCES `murid` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `nilai_teacher_fkey`
        FOREIGN KEY (`dicatat_oleh`) REFERENCES `teachers` (`id`)
        ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 8. KARYA & PORTOFOLIO MURID
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `portofolio` (
    `id` CHAR(36) NOT NULL,
    `murid_id` VARCHAR(64) NOT NULL,
    `judul` VARCHAR(255) NOT NULL,
    `kategori` VARCHAR(100) NOT NULL,
    `tanggal` DATE NOT NULL,
    `deskripsi` TEXT NOT NULL,
    `umpan_balik_guru` TEXT NULL,
    `image_url` TEXT NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_portofolio_murid` (`murid_id`),
    CONSTRAINT `portofolio_murid_fkey`
        FOREIGN KEY (`murid_id`) REFERENCES `murid` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 9. PRESTASI & APRESIASI MURID
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `prestasi` (
    `id` CHAR(36) NOT NULL,
    `murid_id` VARCHAR(64) NOT NULL,
    `judul` VARCHAR(255) NOT NULL,
    `tingkat` VARCHAR(32) NOT NULL,
    `tanggal` DATE NOT NULL,
    `deskripsi` TEXT NOT NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_prestasi_murid` (`murid_id`),
    CONSTRAINT `prestasi_murid_fkey`
        FOREIGN KEY (`murid_id`) REFERENCES `murid` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 10. SESI SUPERVISI KLINIS GURU
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `supervision_sessions` (
    `id` CHAR(36) NOT NULL,
    `teacher_id` VARCHAR(64) NOT NULL,
    `semester` VARCHAR(64) NOT NULL DEFAULT 'Ganjil 2026/2027',
    `status` VARCHAR(48) NOT NULL DEFAULT 'DRAFT',
    `mapel` VARCHAR(150) NULL,
    `kelas` VARCHAR(100) NULL,
    `topik` TEXT NULL,
    `tujuan` TEXT NULL,
    `tanggal` DATE NULL,
    `jam` VARCHAR(64) NULL,
    `lokasi` VARCHAR(255) NULL,
    `supervisor` VARCHAR(255) NULL,
    `catatan_awal` TEXT NULL,
    `rpp_file_name` VARCHAR(255) NULL,
    `rpp_file_size` VARCHAR(64) NULL,
    `rpp_upload_date` VARCHAR(64) NULL,
    `rpp_url` TEXT NULL,
    `rpp_status` VARCHAR(32) NOT NULL DEFAULT 'BELUM_DIPERIKSA',
    `scores17` JSON NULL,
    `comments17` JSON NULL,
    `aspect_status14` JSON NULL,
    `aspect_feedback14` JSON NULL,
    `kelebihan15` TEXT NULL,
    `kekurangan16` TEXT NULL,
    `rekomendasi17` TEXT NULL,
    `obs_timer_seconds` INT NOT NULL DEFAULT 0,
    `obs_notes` TEXT NULL,
    `reflection1` TEXT NULL,
    `reflection2` TEXT NULL,
    `reflection3` TEXT NULL,
    `reflection4` TEXT NULL,
    `reflection5` TEXT NULL,
    `reflection6` TEXT NULL,
    `penguatan_ks` TEXT NULL,
    `catatan_khusus_ks` TEXT NULL,
    `rekomendasi_ks` TEXT NULL,
    `tindak_lanjut_ks` VARCHAR(64) NOT NULL DEFAULT 'TIDAK_ADA_TINDAK_LANJUT',
    `scores22` JSON NULL,
    `comments22` JSON NULL,
    `apresiasi_obs` TEXT NULL,
    `temuan_obs` TEXT NULL,
    `kesimpulan_obs` VARCHAR(64) NULL,
    `komitmen_guru` TEXT NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `supervisi_guru_semester_unik` (`teacher_id`, `semester`),
    KEY `idx_supervisi_guru` (`teacher_id`),
    CONSTRAINT `supervisi_teacher_fkey`
        FOREIGN KEY (`teacher_id`) REFERENCES `teachers` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 11. VIEW REKAP (kompatibel MySQL & MariaDB)
-- ------------------------------------------------------------------------------
CREATE OR REPLACE VIEW `v_rekap_nilai_akademik` AS
SELECT
    n.murid_id,
    m.name AS nama_murid,
    m.rombel,
    n.mapel,
    ROUND(AVG(n.nilai), 1) AS rerata_nilai,
    COUNT(*) AS jumlah_tugas
FROM `nilai_akademik` n
JOIN `murid` m ON m.id = n.murid_id
GROUP BY n.murid_id, m.name, m.rombel, n.mapel;

CREATE OR REPLACE VIEW `v_rekap_presensi` AS
SELECT
    m.id AS murid_id,
    m.name AS nama_murid,
    m.rombel,
    SUM(CASE WHEN p.status = 'Hadir' THEN 1 ELSE 0 END) AS hadir,
    SUM(CASE WHEN p.status = 'Sakit' THEN 1 ELSE 0 END) AS sakit,
    SUM(CASE WHEN p.status = 'Izin'  THEN 1 ELSE 0 END) AS izin,
    SUM(CASE WHEN p.status = 'Alpa'  THEN 1 ELSE 0 END) AS alpa,
    COUNT(p.id) AS total_hari
FROM `murid` m
LEFT JOIN `presensi` p ON p.murid_id = m.id
GROUP BY m.id, m.name, m.rombel;

SET FOREIGN_KEY_CHECKS = 1;
