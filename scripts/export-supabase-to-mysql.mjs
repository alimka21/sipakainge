#!/usr/bin/env node
/**
 * SIPAKAINGE — Export Data & Storage dari Supabase ke Backup JSON + SQL MySQL
 *
 * Cara pakai:
 *   node scripts/export-supabase-to-mysql.mjs
 *
 * Membaca VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY dari .env,
 * mengekspor 10 tabel + file RPP dari bucket `rpp_bucket`,
 * menyimpan backup mentah di `migration-backup/`,
 * dan menghasilkan `backend/database/mysql-import-data.sql` siap import phpMyAdmin.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

dotenv.config({ path: path.join(ROOT, '.env') });

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || '';
const SUPABASE_KEY = process.env.VITE_SUPABASE_ANON_KEY || '';

if (!SUPABASE_URL || !SUPABASE_KEY || SUPABASE_URL.includes('your-project-id')) {
  console.error('❌ VITE_SUPABASE_URL atau VITE_SUPABASE_ANON_KEY belum valid di .env');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// Urutan tabel mengikuti dependensi Foreign Key (parent dulu, child belakangan)
const TABLES = [
  'school_settings',
  'teachers',
  'rombel',
  'murid',
  'daily_habits',
  'presensi',
  'nilai_akademik',
  'portofolio',
  'prestasi',
  'supervision_sessions',
];

const JSON_COLUMNS = new Set([
  'habits',
  'prayers',
  'scores17',
  'comments17',
  'aspect_status14',
  'aspect_feedback14',
  'scores22',
  'comments22',
]);

const DATETIME_COLUMNS = new Set([
  'created_at',
  'updated_at',
  'divalidasi_pada',
]);

const BOOLEAN_COLUMNS = new Set([
  'is_observer',
  'divalidasi',
]);

async function fetchAllRows(table) {
  const PAGE = 1000;
  const all = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from(table)
      .select('*')
      .range(from, from + PAGE - 1);
    if (error) {
      throw new Error(`Gagal membaca tabel ${table}: ${error.message}`);
    }
    if (!data || data.length === 0) break;
    all.push(...data);
    if (data.length < PAGE) break;
  }
  return all;
}

async function listStorageFiles(bucket, prefix = '') {
  const { data, error } = await supabase.storage.from(bucket).list(prefix, { limit: 1000 });
  if (error || !data) return [];
  const files = [];
  for (const item of data) {
    const fullPath = prefix ? `${prefix}/${item.name}` : item.name;
    if (item.id === null) {
      // folder
      const nested = await listStorageFiles(bucket, fullPath);
      files.push(...nested);
    } else if (item.name !== '.emptyFolderPlaceholder') {
      files.push(fullPath);
    }
  }
  return files;
}

function toMysqlDatetime(val) {
  if (!val) return null;
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
}

function escapeMysqlString(str) {
  return "'" + String(str)
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\0/g, '\\0')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\x1a/g, '\\Z') + "'";
}

function formatMysqlValue(col, val) {
  if (val === null || val === undefined) return 'NULL';
  if (BOOLEAN_COLUMNS.has(col)) return val ? '1' : '0';
  if (JSON_COLUMNS.has(col)) {
    const jsonStr = typeof val === 'string' ? val : JSON.stringify(val);
    return escapeMysqlString(jsonStr);
  }
  if (DATETIME_COLUMNS.has(col)) {
    const dt = toMysqlDatetime(val);
    return dt ? escapeMysqlString(dt) : 'NULL';
  }
  if (typeof val === 'number') return Number.isFinite(val) ? String(val) : 'NULL';
  if (typeof val === 'boolean') return val ? '1' : '0';
  if (typeof val === 'object') return escapeMysqlString(JSON.stringify(val));
  return escapeMysqlString(val);
}

function rewriteRppUrl(url, downloadedMap) {
  if (!url || typeof url !== 'string') return url;
  // Cek apakah URL merujuk ke rpp_bucket Supabase
  const marker = '/object/public/rpp_bucket/';
  const idx = url.indexOf(marker);
  if (idx === -1) return url;
  const cleanRel = url.slice(idx + marker.length).split('?')[0];
  const decodedRel = decodeURIComponent(cleanRel);
  if (downloadedMap.has(decodedRel)) {
    return `/api/v1/rpp/files/${decodedRel}`;
  }
  return url;
}

async function main() {
  const backupDir = path.join(ROOT, 'migration-backup');
  const rppBackupDir = path.join(backupDir, 'rpp_bucket');
  const laravelRppDir = path.join(ROOT, 'backend', 'storage', 'app', 'public', 'rpp');
  fs.mkdirSync(backupDir, { recursive: true });
  fs.mkdirSync(rppBackupDir, { recursive: true });
  fs.mkdirSync(laravelRppDir, { recursive: true });

  console.log('🔄 Menghubungi Supabase...');
  const exported = {};
  const counts = {};

  for (const table of TABLES) {
    try {
      const rows = await fetchAllRows(table);
      exported[table] = rows;
      counts[table] = rows.length;
      console.log(`  ✓ ${table.padEnd(22)} : ${rows.length} baris`);
    } catch (err) {
      console.warn(`  ⚠️ ${table}: ${err.message}`);
      exported[table] = [];
      counts[table] = 0;
    }
  }

  // Simpan backup JSON mentah
  const rawJsonPath = path.join(backupDir, 'supabase-data.json');
  fs.writeFileSync(rawJsonPath, JSON.stringify({ exportedAt: new Date().toISOString(), counts, data: exported }, null, 2));
  console.log(`\n💾 Backup JSON tersimpan di: ${path.relative(ROOT, rawJsonPath)}`);

  // Ekspor file RPP dari Storage bucket `rpp_bucket`
  console.log('\n📁 Memeriksa Storage bucket `rpp_bucket`...');
  const downloadedMap = new Set();
  const storageFiles = await listStorageFiles('rpp_bucket');
  console.log(`  Ditemukan ${storageFiles.length} file di rpp_bucket.`);
  for (const relPath of storageFiles) {
    const { data: blob, error } = await supabase.storage.from('rpp_bucket').download(relPath);
    if (error || !blob) {
      console.warn(`  ⚠️ Gagal download ${relPath}: ${error?.message || 'unknown'}`);
      continue;
    }
    const buf = Buffer.from(await blob.arrayBuffer());
    const destBackup = path.join(rppBackupDir, relPath);
    const destLaravel = path.join(laravelRppDir, relPath);
    fs.mkdirSync(path.dirname(destBackup), { recursive: true });
    fs.mkdirSync(path.dirname(destLaravel), { recursive: true });
    fs.writeFileSync(destBackup, buf);
    fs.writeFileSync(destLaravel, buf);
    downloadedMap.add(relPath);
    console.log(`  ✓ Downloaded: ${relPath} (${(buf.length / 1024).toFixed(1)} KB)`);
  }

  // Hasilkan file SQL MySQL (idempotent: INSERT ... ON DUPLICATE KEY UPDATE)
  const sqlLines = [
    '-- ============================================================================',
    '-- SIPAKAINGE — Data Migrasi dari Supabase (PostgreSQL) ke MySQL / MariaDB',
    `-- Diekspor pada: ${new Date().toISOString()}`,
    '-- Cara pakai di Hostinger phpMyAdmin:',
    '--   1. Import `mysql-schema.sql` terlebih dahulu.',
    '--   2. Import file ini (`mysql-import-data.sql`).',
    '-- ============================================================================',
    '',
    'SET NAMES utf8mb4;',
    'SET FOREIGN_KEY_CHECKS = 0;',
    'START TRANSACTION;',
    '',
  ];

  for (const table of TABLES) {
    const rows = exported[table] || [];
    sqlLines.push(`-- ----------------------------------------------------------------------------`);
    sqlLines.push(`-- Tabel: ${table} (${rows.length} baris)`);
    sqlLines.push(`-- ----------------------------------------------------------------------------`);
    if (rows.length === 0) {
      sqlLines.push('-- (kosong)\n');
      continue;
    }

    for (const rawRow of rows) {
      const row = { ...rawRow };
      if (table === 'supervision_sessions' && row.rpp_url) {
        row.rpp_url = rewriteRppUrl(row.rpp_url, downloadedMap);
      }
      const cols = Object.keys(row);
      const colList = cols.map((c) => `\`${c}\``).join(', ');
      const valList = cols.map((c) => formatMysqlValue(c, row[c])).join(', ');
      const updateList = cols
        .filter((c) => c !== 'id')
        .map((c) => `\`${c}\` = VALUES(\`${c}\`)`)
        .join(', ');

      sqlLines.push(
        `INSERT INTO \`${table}\` (${colList}) VALUES (${valList}) ON DUPLICATE KEY UPDATE ${updateList};`
      );
    }
    sqlLines.push('');
  }

  sqlLines.push('COMMIT;');
  sqlLines.push('SET FOREIGN_KEY_CHECKS = 1;');
  sqlLines.push('');

  const sqlOutDir = path.join(ROOT, 'backend', 'database');
  fs.mkdirSync(sqlOutDir, { recursive: true });
  const sqlOutPath = path.join(sqlOutDir, 'mysql-import-data.sql');
  fs.writeFileSync(sqlOutPath, sqlLines.join('\n'), 'utf8');
  console.log(`\n✅ SQL migrasi MySQL tersimpan di: ${path.relative(ROOT, sqlOutPath)}`);
}

main().catch((err) => {
  console.error('❌ Error migrasi:', err);
  process.exit(1);
});
