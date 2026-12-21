<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Throwable;

class HealthController extends Controller
{
    public function check(): JsonResponse
    {
        try {
            DB::connection()->getPdo();
            $hasTables = Schema::hasTable('teachers') && Schema::hasTable('murid');

            if (! $hasTables) {
                return response()->json([
                    'success' => true,
                    'tablesReady' => false,
                    'message' => 'Terhubung ke MySQL Laravel API! (Catatan: Tabel belum dibuat, silakan import mysql-schema.sql di phpMyAdmin atau jalankan php artisan migrate).',
                ]);
            }

            return response()->json([
                'success' => true,
                'tablesReady' => true,
                'message' => 'Koneksi ke database MySQL (Laravel API) berhasil dan siap digunakan!',
                'driver' => DB::connection()->getDriverName(),
                'serverTime' => now()->toIso8601String(),
            ]);
        } catch (Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal menghubungi database MySQL: '.$e->getMessage(),
            ], 500);
        }
    }
}
