#!/usr/bin/env node
/**
 * SIPAKAINGE — Build Paket Siap Upload ke Hostinger Business Web Hosting
 *
 * Cara pakai:
 *   npm run build:hostinger
 *
 * Menghasilkan folder `hostinger-deploy/` berisi:
 *   - public_html/     -> upload isinya ke `public_html/` di Hostinger
 *   - laravel-app/     -> upload folder ini sejajar dengan `public_html/` (di dalam folder domain)
 *   - sql/             -> import berurutan (1 lalu 2) via phpMyAdmin Hostinger
 */

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'hostinger-deploy');
const OUT_PUBLIC = path.join(OUT, 'public_html');
const OUT_LARAVEL = path.join(OUT, 'laravel-app');
const OUT_SQL = path.join(OUT, 'sql');

console.log('🔨 1. Build frontend React (Vite)...');
execSync('npm run build', { cwd: ROOT, stdio: 'inherit' });

console.log('🧹 2. Menyiapkan folder hostinger-deploy/...');
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT_PUBLIC, { recursive: true });
fs.mkdirSync(OUT_LARAVEL, { recursive: true });
fs.mkdirSync(OUT_SQL, { recursive: true });

// Salin hasil build React ke public_html/
fs.cpSync(path.join(ROOT, 'dist'), OUT_PUBLIC, { recursive: true });

// Buat entry point api.php untuk Laravel di public_html/
const apiPhp = `<?php

use Illuminate\\Foundation\\Application;
use Illuminate\\Http\\Request;

define('LARAVEL_START', microtime(true));

// Path ke folder laravel-app yang diletakkan sejajar dengan public_html
$laravelBase = dirname(__DIR__) . '/laravel-app';

if (file_exists($maintenance = $laravelBase . '/storage/framework/maintenance.php')) {
    require $maintenance;
}

require $laravelBase . '/vendor/autoload.php';

/** @var Application $app */
$app = require_once $laravelBase . '/bootstrap/app.php';

$app->handleRequest(Request::capture());
`;
fs.writeFileSync(path.join(OUT_PUBLIC, 'api.php'), apiPhp, 'utf8');

// Buat .htaccess untuk routing API -> api.php dan SPA -> index.html
const htaccess = `<IfModule mod_rewrite.c>
    RewriteEngine On

    # Kirim Authorization Header ke PHP
    RewriteCond %{HTTP:Authorization} .
    RewriteRule .* - [E=HTTP_AUTHORIZATION:%{HTTP:Authorization}]

    # Semua request /api/* diarahkan ke Laravel (api.php)
    RewriteRule ^api(/.*)?$ api.php [L,QSA]

    # Jika file atau folder statis ada, layani langsung
    RewriteCond %{REQUEST_FILENAME} -f [OR]
    RewriteCond %{REQUEST_FILENAME} -d
    RewriteRule ^ - [L]

    # Selain itu arahkan ke index.html (React SPA)
    RewriteRule ^ index.html [L]
</IfModule>
`;
fs.writeFileSync(path.join(OUT_PUBLIC, '.htaccess'), htaccess, 'utf8');

// Salin Laravel backend (kecuali file dev lokal yang tidak perlu di produksi)
console.log('📦 3. Menyalin Laravel backend + file RPP termigrasi...');
const EXCLUDE = new Set(['node_modules', 'tests', '.git', '.env', 'database.sqlite']);
const backendRoot = path.join(ROOT, 'backend');

function copyBackend(src, dest) {
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (EXCLUDE.has(entry.name)) continue;
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      fs.mkdirSync(destPath, { recursive: true });
      copyBackend(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}
copyBackend(backendRoot, OUT_LARAVEL);

// Kosongkan cache bootstrap & log lama agar bersih di server Hostinger
for (const dir of [
  path.join(OUT_LARAVEL, 'bootstrap', 'cache'),
  path.join(OUT_LARAVEL, 'storage', 'logs'),
]) {
  if (fs.existsSync(dir)) {
    for (const f of fs.readdirSync(dir)) {
      if (f !== '.gitignore') fs.rmSync(path.join(dir, f), { force: true });
    }
  }
}

// Buat template .env khusus Hostinger MySQL
const envHostinger = `APP_NAME="SIPAKAINGE"
APP_ENV=production
APP_KEY=base64:GANTI_DENGAN_KEY_DARI_BACKEND_ENV_ATAU_KEY_GENERATE
APP_DEBUG=false
APP_TIMEZONE=Asia/Makassar
APP_URL=https://domain-kamu.com

LOG_CHANNEL=single
LOG_LEVEL=error

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=u123456789_sipakainge
DB_USERNAME=u123456789_user
DB_PASSWORD=password_mysql_hostinger_kamu

SESSION_DRIVER=file
CACHE_STORE=file
QUEUE_CONNECTION=sync
FILESYSTEM_DISK=local
`;
fs.writeFileSync(path.join(OUT_LARAVEL, '.env.hostinger.example'), envHostinger, 'utf8');

// Salin SQL phpMyAdmin
const schemaSql = path.join(backendRoot, 'database', 'mysql-schema.sql');
const dataSql = path.join(backendRoot, 'database', 'mysql-import-data.sql');
if (fs.existsSync(schemaSql)) {
  fs.copyFileSync(schemaSql, path.join(OUT_SQL, '1-mysql-schema.sql'));
}
if (fs.existsSync(dataSql)) {
  fs.copyFileSync(dataSql, path.join(OUT_SQL, '2-mysql-import-data.sql'));
}

console.log('\n✅ Paket deploy Hostinger selesai dibuat di folder `hostinger-deploy/`!');
console.log('   - hostinger-deploy/sql/          -> Import ke phpMyAdmin (1 lalu 2)');
console.log('   - hostinger-deploy/laravel-app/  -> Upload sejajar dengan public_html/');
console.log('   - hostinger-deploy/public_html/  -> Upload isinya ke public_html/');
