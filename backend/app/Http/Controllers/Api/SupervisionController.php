<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;

class SupervisionController extends Controller
{
    private const JSON_COLUMNS = [
        'scores17', 'comments17', 'aspect_status14', 'aspect_feedback14',
        'scores22', 'comments22',
    ];

    private const ALLOWED_COLUMNS = [
        'teacher_id', 'semester', 'status', 'mapel', 'kelas', 'topik', 'tujuan',
        'tanggal', 'jam', 'lokasi', 'supervisor', 'catatan_awal',
        'rpp_file_name', 'rpp_file_size', 'rpp_upload_date', 'rpp_url', 'rpp_status',
        'scores17', 'comments17', 'aspect_status14', 'aspect_feedback14',
        'kelebihan15', 'kekurangan16', 'rekomendasi17',
        'obs_timer_seconds', 'obs_notes',
        'reflection1', 'reflection2', 'reflection3', 'reflection4', 'reflection5', 'reflection6',
        'penguatan_ks', 'catatan_khusus_ks', 'rekomendasi_ks', 'tindak_lanjut_ks',
        'scores22', 'comments22', 'apresiasi_obs', 'temuan_obs', 'kesimpulan_obs', 'komitmen_guru',
    ];

    public function index(Request $request): JsonResponse
    {
        $semester = $request->query('semester');
        $q = DB::table('supervision_sessions')->orderBy('created_at', 'asc');
        if ($semester) {
            $q->where('semester', $semester);
        }

        $rows = $q->get()->map(function ($row) {
            $arr = (array) $row;
            foreach (self::JSON_COLUMNS as $col) {
                $arr[$col] = is_string($arr[$col])
                    ? (json_decode($arr[$col], true) ?: new \stdClass())
                    : ($arr[$col] ?: new \stdClass());
            }
            $arr['obs_timer_seconds'] = (int) ($arr['obs_timer_seconds'] ?? 0);

            return $arr;
        });

        return response()->json(['data' => $rows]);
    }

    public function upsert(Request $request): JsonResponse
    {
        $row = $request->input('row');
        if (! is_array($row) || empty($row['teacher_id']) || empty($row['semester'])) {
            return response()->json(['success' => false, 'message' => 'teacher_id dan semester wajib diisi.'], 422);
        }

        $filtered = array_intersect_key($row, array_flip(self::ALLOWED_COLUMNS));
        foreach (self::JSON_COLUMNS as $col) {
            if (array_key_exists($col, $filtered) && ! is_string($filtered[$col])) {
                $filtered[$col] = json_encode($filtered[$col] ?? new \stdClass());
            }
        }

        $nowStr = now()->format('Y-m-d H:i:s');
        $filtered['updated_at'] = $nowStr;

        $existing = DB::table('supervision_sessions')
            ->where('teacher_id', $row['teacher_id'])
            ->where('semester', $row['semester'])
            ->first();

        if ($existing) {
            // Partial update: hanya kolom yang dikirim di payload yang diubah
            unset($filtered['teacher_id'], $filtered['semester']);
            DB::table('supervision_sessions')->where('id', $existing->id)->update($filtered);
        } else {
            DB::table('supervision_sessions')->insert(array_merge([
                'id' => Str::uuid()->toString(),
                'status' => 'DRAFT',
                'rpp_status' => 'BELUM_DIPERIKSA',
                'tindak_lanjut_ks' => 'TIDAK_ADA_TINDAK_LANJUT',
                'obs_timer_seconds' => 0,
                'scores17' => '{}',
                'comments17' => '{}',
                'aspect_status14' => '{}',
                'aspect_feedback14' => '{}',
                'scores22' => '{}',
                'comments22' => '{}',
                'created_at' => $nowStr,
            ], $filtered));
        }

        return response()->json(['success' => true]);
    }

    public function uploadRpp(Request $request): JsonResponse
    {
        $request->validate([
            'file' => ['required', 'file', 'max:15360', 'mimes:pdf,doc,docx'],
            'teacher_id' => ['required', 'string', 'max:64'],
            'semester' => ['required', 'string', 'max:64'],
        ]);

        $file = $request->file('file');
        $safeTeacher = preg_replace('/[^A-Za-z0-9._-]/', '_', (string) $request->input('teacher_id'));
        $safeSemester = preg_replace('/[^A-Za-z0-9]+/', '_', (string) $request->input('semester'));
        $ext = strtolower($file->getClientOriginalExtension() ?: 'pdf');
        if (! in_array($ext, ['pdf', 'doc', 'docx'], true)) {
            $ext = 'pdf';
        }

        $disk = Storage::disk('public');
        $relPath = "rpp/{$safeTeacher}/{$safeSemester}.{$ext}";

        // Hapus berkas lama dengan ekstensi berbeda
        foreach (['pdf', 'doc', 'docx'] as $otherExt) {
            if ($otherExt !== $ext) {
                $stale = "rpp/{$safeTeacher}/{$safeSemester}.{$otherExt}";
                if ($disk->exists($stale)) {
                    $disk->delete($stale);
                }
            }
        }

        $disk->putFileAs("rpp/{$safeTeacher}", $file, "{$safeSemester}.{$ext}");

        return response()->json([
            'success' => true,
            'url' => "/api/v1/rpp/files/{$safeTeacher}/{$safeSemester}.{$ext}?v=".time(),
            'path' => "{$safeTeacher}/{$safeSemester}.{$ext}",
        ]);
    }

    public function downloadRpp(string $path): StreamedResponse|JsonResponse
    {
        $cleanPath = ltrim(str_replace('\\', '/', $path), '/');
        if ($cleanPath === '' || str_contains($cleanPath, '..')) {
            return response()->json(['message' => 'Path tidak valid.'], 400);
        }

        $storagePath = "rpp/{$cleanPath}";
        $disk = Storage::disk('public');
        if (! $disk->exists($storagePath)) {
            return response()->json(['message' => 'Berkas RPP tidak ditemukan.'], 404);
        }

        return $disk->response($storagePath, basename($cleanPath), [
            'Cache-Control' => 'public, max-age=60',
        ]);
    }
}
