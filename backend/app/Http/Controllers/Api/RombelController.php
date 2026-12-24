<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class RombelController extends Controller
{
    public function index(): JsonResponse
    {
        $rows = DB::table('rombel')->orderBy('name')->get();

        return response()->json(['data' => $rows]);
    }

    private static function faseLabel(string $fase): string
    {
        return match ($fase) {
            'fase-a' => 'Fase A',
            'fase-b' => 'Fase B',
            'fase-c' => 'Fase C',
            default => '',
        };
    }

    public function upsert(Request $request): JsonResponse
    {
        $item = $request->input('row');
        if (! is_array($item) || empty($item['id'])) {
            return response()->json(['success' => false, 'message' => 'Data rombel tidak valid.'], 422);
        }

        $id = (string) $item['id'];
        $newName = trim((string) ($item['name'] ?? ''));
        $newFase = (string) ($item['fase'] ?? 'fase-a');
        $newWaliId = ! empty($item['wali_kelas_id']) ? (string) $item['wali_kelas_id'] : null;

        $payload = [
            'name' => $newName,
            'fase' => $newFase,
            'wali_kelas_id' => $newWaliId,
        ];

        DB::transaction(function () use ($id, $newName, $newFase, $newWaliId, $payload) {
            $existing = DB::table('rombel')->where('id', $id)->first();
            $oldName = $existing->name ?? null;
            $oldWaliId = $existing->wali_kelas_id ?? null;

            // Pastikan satu guru tidak menjadi wali di lebih dari satu rombel.
            if ($newWaliId !== null) {
                DB::table('rombel')
                    ->where('id', '!=', $id)
                    ->where('wali_kelas_id', $newWaliId)
                    ->update(['wali_kelas_id' => null]);
            }

            if ($existing) {
                DB::table('rombel')->where('id', $id)->update($payload);
            } else {
                DB::table('rombel')->insert(array_merge([
                    'id' => $id,
                    'created_at' => now()->format('Y-m-d H:i:s'),
                ], $payload));
            }

            // Jika nama kelas berubah, ikut perbarui rombel pada data murid.
            if ($oldName !== null && $oldName !== '' && $oldName !== $newName) {
                DB::table('murid')
                    ->where('rombel', $oldName)
                    ->update(['rombel' => $newName, 'fase' => $newFase]);
            }

            // Sinkronkan teachers.rombel agar selalu konsisten dengan rombel.wali_kelas_id.
            if ($oldWaliId !== null && $oldWaliId !== $newWaliId) {
                DB::table('teachers')
                    ->where('id', $oldWaliId)
                    ->update(['rombel' => null, 'fase_label' => null]);
            }

            $affectedNames = array_values(array_unique(array_filter([$oldName, $newName])));
            if (count($affectedNames) > 0) {
                $clearQuery = DB::table('teachers')->whereIn('rombel', $affectedNames);
                if ($newWaliId !== null) {
                    $clearQuery->where('id', '!=', $newWaliId);
                }
                $clearQuery->update(['rombel' => null, 'fase_label' => null]);
            }

            if ($newWaliId !== null) {
                DB::table('teachers')
                    ->where('id', $newWaliId)
                    ->update([
                        'rombel' => $newName !== '' ? $newName : null,
                        'fase' => $newFase,
                        'fase_label' => $newName !== '' ? self::faseLabel($newFase) : null,
                    ]);
            }
        });

        return response()->json(['success' => true]);
    }

    public function destroy(string $id): JsonResponse
    {
        DB::transaction(function () use ($id) {
            $existing = DB::table('rombel')->where('id', $id)->first();
            DB::table('rombel')->where('id', $id)->delete();

            if ($existing) {
                if (! empty($existing->wali_kelas_id)) {
                    DB::table('teachers')
                        ->where('id', $existing->wali_kelas_id)
                        ->update(['rombel' => null, 'fase_label' => null]);
                }
                if (! empty($existing->name)) {
                    DB::table('teachers')
                        ->where('rombel', $existing->name)
                        ->update(['rombel' => null, 'fase_label' => null]);
                }
            }
        });

        return response()->json(['success' => true]);
    }
}
