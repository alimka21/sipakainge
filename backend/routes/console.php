<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('sipakainge:import-json {file=../migration-backup/supabase-data.json}', function (string $file) {
    $path = str_starts_with($file, '/') ? $file : base_path($file);
    if (! file_exists($path)) {
        $this->error("File tidak ditemukan: {$path}");

        return 1;
    }

    $json = json_decode(file_get_contents($path), true);
    $tablesData = $json['data'] ?? null;
    if (! is_array($tablesData)) {
        $this->error('Format JSON backup tidak valid.');

        return 1;
    }

    $jsonCols = ['habits', 'prayers', 'scores17', 'comments17', 'aspect_status14', 'aspect_feedback14', 'scores22', 'comments22'];
    $dateTimeCols = ['created_at', 'updated_at', 'divalidasi_pada'];
    $boolCols = ['is_observer', 'divalidasi'];

    $order = [
        'school_settings', 'teachers', 'rombel', 'murid',
        'daily_habits', 'presensi', 'nilai_akademik', 'portofolio', 'prestasi', 'supervision_sessions',
    ];

    Schema::disableForeignKeyConstraints();
    try {
        foreach ($order as $table) {
            $rows = $tablesData[$table] ?? [];
            $count = 0;
            foreach ($rows as $raw) {
                $row = [];
                foreach ($raw as $k => $v) {
                    if ($v === null) {
                        $row[$k] = null;
                    } elseif (in_array($k, $boolCols, true)) {
                        $row[$k] = $v ? 1 : 0;
                    } elseif (in_array($k, $jsonCols, true)) {
                        $row[$k] = is_string($v) ? $v : json_encode($v);
                    } elseif (in_array($k, $dateTimeCols, true)) {
                        $ts = strtotime((string) $v);
                        $row[$k] = $ts ? gmdate('Y-m-d H:i:s', $ts) : $v;
                    } elseif ($table === 'supervision_sessions' && $k === 'rpp_url' && is_string($v)) {
                        $marker = '/object/public/rpp_bucket/';
                        $idx = strpos($v, $marker);
                        if ($idx !== false) {
                            $rel = explode('?', substr($v, $idx + strlen($marker)))[0];
                            $row[$k] = '/api/v1/rpp/files/'.urldecode($rel);
                        } else {
                            $row[$k] = $v;
                        }
                    } else {
                        $row[$k] = $v;
                    }
                }

                if (isset($row['id']) && DB::table($table)->where('id', $row['id'])->exists()) {
                    $id = $row['id'];
                    unset($row['id']);
                    DB::table($table)->where('id', $id)->update($row);
                } else {
                    DB::table($table)->insert($row);
                }
                $count++;
            }
            $this->info(sprintf('  ✓ %-22s : %d baris', $table, $count));
        }
    } finally {
        Schema::enableForeignKeyConstraints();
    }

    $this->info('✅ Import selesai!');

    return 0;
})->purpose('Import data backup JSON dari Supabase ke database Laravel (MySQL/SQLite)');
