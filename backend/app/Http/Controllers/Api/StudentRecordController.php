<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class StudentRecordController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $presensiFrom = $request->query('presensi_from');
        $today = $request->query('today');

        $presensiQuery = DB::table('presensi')->orderBy('created_at', 'asc');
        if ($presensiFrom) {
            $presensiQuery->where('tanggal', '>=', $presensiFrom);
        }

        $harianQuery = DB::table('daily_habits')->orderBy('created_at', 'asc');
        if ($today) {
            $harianQuery->where('date', $today);
        }

        $harian = $harianQuery->get()->map(function ($row) {
            $arr = (array) $row;
            $arr['habits'] = is_string($arr['habits']) ? (json_decode($arr['habits'], true) ?: new \stdClass()) : ($arr['habits'] ?: new \stdClass());
            $arr['prayers'] = is_string($arr['prayers']) ? (json_decode($arr['prayers'], true) ?: new \stdClass()) : ($arr['prayers'] ?: new \stdClass());
            $arr['divalidasi'] = (bool) $arr['divalidasi'];

            return $arr;
        });

        return response()->json([
            'data' => [
                'presensi' => $presensiQuery->get(),
                'nilai_akademik' => DB::table('nilai_akademik')->orderBy('created_at', 'asc')->get(),
                'portofolio' => DB::table('portofolio')->orderBy('created_at', 'asc')->get(),
                'prestasi' => DB::table('prestasi')->orderBy('created_at', 'asc')->get(),
                'daily_habits' => $harian,
            ],
        ]);
    }

    public function dailyHabits(Request $request): JsonResponse
    {
        $muridId = $request->query('murid_id');
        $from = $request->query('from');
        $to = $request->query('to');

        $q = DB::table('daily_habits')->orderBy('date', 'asc');
        if ($muridId) {
            $q->where('murid_id', $muridId);
        }
        if ($from) {
            $q->where('date', '>=', $from);
        }
        if ($to) {
            $q->where('date', '<=', $to);
        }

        $rows = $q->get()->map(function ($row) {
            $arr = (array) $row;
            $arr['habits'] = is_string($arr['habits']) ? (json_decode($arr['habits'], true) ?: new \stdClass()) : ($arr['habits'] ?: new \stdClass());
            $arr['prayers'] = is_string($arr['prayers']) ? (json_decode($arr['prayers'], true) ?: new \stdClass()) : ($arr['prayers'] ?: new \stdClass());
            $arr['divalidasi'] = (bool) $arr['divalidasi'];

            return $arr;
        });

        return response()->json(['data' => $rows]);
    }

    public function upsertDailyHabit(Request $request): JsonResponse
    {
        $row = $request->input('row');
        if (! is_array($row) || empty($row['murid_id']) || empty($row['date'])) {
            return response()->json(['success' => false, 'message' => 'Data daily_habits tidak lengkap.'], 422);
        }

        $this->saveDailyHabitRow($row);

        return response()->json(['success' => true]);
    }

    public function sync(Request $request): JsonResponse
    {
        $dailyRows = $request->input('daily_habits', []);
        $presensiRows = $request->input('presensi', []);
        $nilaiRows = $request->input('nilai_akademik', []);
        $portoRows = $request->input('portofolio', []);
        $prestasiRows = $request->input('prestasi', []);

        $nowStr = now()->format('Y-m-d H:i:s');

        DB::transaction(function () use ($dailyRows, $presensiRows, $nilaiRows, $portoRows, $prestasiRows, $nowStr) {
            foreach ($dailyRows as $row) {
                if (is_array($row) && ! empty($row['murid_id']) && ! empty($row['date'])) {
                    $this->saveDailyHabitRow($row);
                }
            }

            foreach ($presensiRows as $row) {
                if (! is_array($row) || empty($row['murid_id']) || empty($row['tanggal'])) {
                    continue;
                }
                $existing = DB::table('presensi')
                    ->where('murid_id', $row['murid_id'])
                    ->where('tanggal', $row['tanggal'])
                    ->first();

                if ($existing) {
                    DB::table('presensi')->where('id', $existing->id)->update([
                        'status' => $row['status'] ?? 'Hadir',
                        'keterangan' => $row['keterangan'] ?? null,
                    ]);
                } else {
                    DB::table('presensi')->insert([
                        'id' => ! empty($row['id']) ? $row['id'] : Str::uuid()->toString(),
                        'murid_id' => $row['murid_id'],
                        'tanggal' => $row['tanggal'],
                        'status' => $row['status'] ?? 'Hadir',
                        'keterangan' => $row['keterangan'] ?? null,
                        'dicatat_oleh' => $row['dicatat_oleh'] ?? null,
                        'created_at' => $nowStr,
                    ]);
                }
            }

            foreach ($nilaiRows as $row) {
                if (! is_array($row) || empty($row['id']) || empty($row['murid_id'])) {
                    continue;
                }
                $payload = [
                    'murid_id' => $row['murid_id'],
                    'mapel' => $row['mapel'] ?? '',
                    'nama_tugas' => $row['nama_tugas'] ?? '',
                    'nilai' => $row['nilai'] ?? 0,
                    'dicatat_oleh' => $row['dicatat_oleh'] ?? null,
                ];
                if (DB::table('nilai_akademik')->where('id', $row['id'])->exists()) {
                    DB::table('nilai_akademik')->where('id', $row['id'])->update($payload);
                } else {
                    DB::table('nilai_akademik')->insert(array_merge([
                        'id' => $row['id'],
                        'created_at' => $nowStr,
                    ], $payload));
                }
            }

            foreach ($portoRows as $row) {
                if (! is_array($row) || empty($row['id']) || empty($row['murid_id'])) {
                    continue;
                }
                $payload = [
                    'murid_id' => $row['murid_id'],
                    'judul' => $row['judul'] ?? '',
                    'kategori' => $row['kategori'] ?? 'Lainnya',
                    'tanggal' => $row['tanggal'] ?? now()->format('Y-m-d'),
                    'deskripsi' => $row['deskripsi'] ?? '-',
                    'umpan_balik_guru' => $row['umpan_balik_guru'] ?? null,
                    'image_url' => $row['image_url'] ?? null,
                ];
                if (DB::table('portofolio')->where('id', $row['id'])->exists()) {
                    DB::table('portofolio')->where('id', $row['id'])->update($payload);
                } else {
                    DB::table('portofolio')->insert(array_merge([
                        'id' => $row['id'],
                        'created_at' => $nowStr,
                    ], $payload));
                }
            }

            foreach ($prestasiRows as $row) {
                if (! is_array($row) || empty($row['id']) || empty($row['murid_id'])) {
                    continue;
                }
                $payload = [
                    'murid_id' => $row['murid_id'],
                    'judul' => $row['judul'] ?? '',
                    'tingkat' => $row['tingkat'] ?? 'Sekolah',
                    'tanggal' => $row['tanggal'] ?? now()->format('Y-m-d'),
                    'deskripsi' => $row['deskripsi'] ?? '-',
                ];
                if (DB::table('prestasi')->where('id', $row['id'])->exists()) {
                    DB::table('prestasi')->where('id', $row['id'])->update($payload);
                } else {
                    DB::table('prestasi')->insert(array_merge([
                        'id' => $row['id'],
                        'created_at' => $nowStr,
                    ], $payload));
                }
            }
        });

        return response()->json(['success' => true]);
    }

    private function saveDailyHabitRow(array $row): void
    {
        $nowStr = now()->format('Y-m-d H:i:s');
        $payload = [
            'wake_up_time' => $row['wake_up_time'] ?? null,
            'bed_time' => $row['bed_time'] ?? null,
            'habits' => is_string($row['habits'] ?? null)
                ? $row['habits']
                : json_encode($row['habits'] ?? new \stdClass()),
            'prayers' => is_string($row['prayers'] ?? null)
                ? $row['prayers']
                : json_encode($row['prayers'] ?? new \stdClass()),
            'notes' => $row['notes'] ?? null,
            'updated_at' => $nowStr,
        ];

        if (array_key_exists('divalidasi', $row)) {
            $payload['divalidasi'] = ! empty($row['divalidasi']) ? 1 : 0;
        }
        if (array_key_exists('divalidasi_oleh', $row)) {
            $payload['divalidasi_oleh'] = $row['divalidasi_oleh'];
        }
        if (array_key_exists('divalidasi_pada', $row)) {
            $payload['divalidasi_pada'] = $row['divalidasi_pada']
                ? date('Y-m-d H:i:s', strtotime((string) $row['divalidasi_pada']))
                : null;
        }

        $existing = DB::table('daily_habits')
            ->where('murid_id', $row['murid_id'])
            ->where('date', $row['date'])
            ->first();

        if ($existing) {
            DB::table('daily_habits')->where('id', $existing->id)->update($payload);
        } else {
            DB::table('daily_habits')->insert(array_merge([
                'id' => ! empty($row['id']) ? $row['id'] : Str::uuid()->toString(),
                'murid_id' => $row['murid_id'],
                'date' => $row['date'],
                'divalidasi' => 0,
                'created_at' => $nowStr,
            ], $payload));
        }
    }
}
