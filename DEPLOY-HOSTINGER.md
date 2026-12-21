# Panduan Deploy SIPAKAINGE ke Hostinger Business Web Hosting (Laravel API + MySQL)

Panduan ini memindahkan aplikasi SIPAKAINGE dari Supabase ke **Hostinger Business Web Hosting (PHP 8.2/8.3 + MySQL / phpMyAdmin)** beserta seluruh data lama dan dokumen RPP.

---

## Ringkasan Data yang Sudah Diekspor dari Supabase
- `school_settings`: 1 baris
- `teachers`: 22 baris
- `rombel`: 16 baris
- `murid`: 440 baris
- `daily_habits`: 1 baris
- `presensi`: 51 baris
- `supervision_sessions`: 20 baris
- Dokumen RPP (`rpp_bucket`): 49 file (tersimpan otomatis di `backend/storage/app/public/rpp/`)

> Jika sebelum upload masih ada perubahan data baru di Supabase, jalankan ulang:
> ```bash
> npm run export:supabase
> npm run build:hostinger
> ```

---

## Langkah 1 — Buat Paket Deploy
Di folder proyek, jalankan:
```bash
npm run build:hostinger
```
Akan terbentuk folder `hostinger-deploy/` dengan isi:
- `hostinger-deploy/sql/1-mysql-schema.sql`
- `hostinger-deploy/sql/2-mysql-import-data.sql`
- `hostinger-deploy/laravel-app/`
- `hostinger-deploy/public_html/`

---

## Langkah 2 — Buat Database & Import di phpMyAdmin Hostinger
1. Login ke **hPanel Hostinger** → **Databases** → **Management**.
2. Buat Database MySQL baru (catat `DB_DATABASE`, `DB_USERNAME`, dan `DB_PASSWORD`).
3. Klik **Enter phpMyAdmin** pada database tersebut.
4. Buka tab **Import**:
   - Import file **`hostinger-deploy/sql/1-mysql-schema.sql`** → klik **Go**.
   - Setelah sukses, import file **`hostinger-deploy/sql/2-mysql-import-data.sql`** → klik **Go**.
5. Cek tab **Structure** — pastikan 10 tabel (`school_settings`, `teachers`, `rombel`, `murid`, `daily_habits`, `presensi`, `nilai_akademik`, `portofolio`, `prestasi`, `supervision_sessions`) sudah terisi datanya.

---

## Langkah 3 — Upload File ke Hostinger File Manager
Pastikan versi PHP domain di hPanel Hostinger disetel ke **PHP 8.3** (atau minimal PHP 8.2):
`hPanel → Advanced → PHP Configuration → PHP 8.3`.

Struktur folder di domain Hostinger kamu (`/home/uXXXXXXXX/domains/domainkamu.com/`):
```text
domains/domainkamu.com/
├── laravel-app/          <-- upload folder hostinger-deploy/laravel-app/ ke sini
└── public_html/          <-- upload ISI folder hostinger-deploy/public_html/ ke sini
    ├── .htaccess
    ├── api.php
    ├── index.html
    └── assets/
```

1. **Upload `laravel-app/`** ke direktori domain (sejajar dengan `public_html/`, **bukan** di dalam `public_html/` agar `.env` aman).
   - Tips: kompres `laravel-app/` menjadi `.zip`, upload lewat File Manager Hostinger, lalu klik **Extract**.
2. **Atur `laravel-app/.env`**:
   - Rename `laravel-app/.env.hostinger.example` menjadi `laravel-app/.env`.
   - Isi `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`, dan `APP_URL=https://domainkamu.com`.
   - Isi `APP_KEY` (boleh salin nilai `APP_KEY=base64:...` dari file lokal `backend/.env`).
3. **Upload isi `hostinger-deploy/public_html/`** ke dalam `public_html/` di Hostinger.
   - Pastikan file tersembunyi `.htaccess` ikut ter-upload.

---

## Langkah 4 — Verifikasi
1. Buka di browser: `https://domainkamu.com/api/v1/health`
   - Harus tampil JSON: `{"success":true,"tablesReady":true,"message":"Koneksi ke database MySQL (Laravel API) berhasil dan siap digunakan!",...}`.
2. Buka `https://domainkamu.com/`
   - Login sebagai Kepala Sekolah / Guru / Orang Tua dan pastikan data guru, 440 murid, kelas, presensi, sesi supervisi, serta file RPP langsung terbaca.

---

## Menjalankan Lokal untuk Pengembangan
Buka 2 terminal:
- **Terminal 1 (Laravel API)**:
  ```bash
  cd backend && php artisan serve
  ```
- **Terminal 2 (React Vite)**:
  ```bash
  npm run dev
  ```
Vite otomatis meneruskan semua request `/api/*` ke `http://127.0.0.1:8000`.
