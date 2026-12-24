<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TeacherController extends Controller
{
    private const ALLOWED_COLUMNS = [
        'id', 'nip', 'name', 'role', 'rombel', 'subject', 'avatar', 'is_observer',
        'initials', 'fase', 'fase_label', 'topic', 'target_schedule', 'schedule_time',
        'focus_supervision', 'focus_supervision_desc', 'stage', 'stage_badge_text',
        'stage_badge_type', 'score', 'notes', 'assigned_observer_name', 'assigned_at',
        'username', 'password_hash',
    ];

    public function index(): JsonResponse
    {
        $rows = DB::table('teachers')->orderBy('name')->get()->map(function ($row) {
            $arr = (array) $row;
            $arr['is_observer'] = (bool) $arr['is_observer'];
            if ($arr['score'] !== null) {
                $arr['score'] = (float) $arr['score'];
            }

            return $arr;
        });

        return response()->json(['data' => $rows]);
    }

    public function upsert(Request $request): JsonResponse
    {
        $items = $request->input('rows', []);
        if (! is_array($items) || count($items) === 0) {
            return response()->json(['success' => true]);
        }

        $nowStr = now()->format('Y-m-d H:i:s');

        DB::transaction(function () use ($items, $nowStr) {
            foreach ($items as $item) {
                if (! is_array($item) || empty($item['id'])) {
                    continue;
                }
                $filtered = array_intersect_key($item, array_flip(self::ALLOWED_COLUMNS));
                $filtered['is_observer'] = ! empty($filtered['is_observer']) ? 1 : 0;
                $filtered['role'] = $filtered['role'] ?? 'Guru Kelas';

                $id = $filtered['id'];
                unset($filtered['id']);

                $exists = DB::table('teachers')->where('id', $id)->exists();
                if ($exists) {
                    DB::table('teachers')->where('id', $id)->update($filtered);
                } else {
                    DB::table('teachers')->insert(array_merge([
                        'id' => $id,
                        'created_at' => $nowStr,
                    ], $filtered));
                }

                // Sinkronkan rombel.wali_kelas_id dengan teachers.rombel agar tidak pernah tertukar.
                if (array_key_exists('rombel', $filtered)) {
                    $newRombel = is_string($filtered['rombel']) && trim($filtered['rombel']) !== ''
                        ? trim($filtered['rombel'])
                        : null;

                    if ($newRombel !== null) {
                        DB::table('rombel')
                            ->where('wali_kelas_id', $id)
                            ->where('name', '!=', $newRombel)
                            ->update(['wali_kelas_id' => null]);

                        $targetRombel = DB::table('rombel')->where('name', $newRombel)->first();
                        if ($targetRombel) {
                            if (! empty($targetRombel->wali_kelas_id) && $targetRombel->wali_kelas_id !== $id) {
                                DB::table('teachers')
                                    ->where('id', $targetRombel->wali_kelas_id)
                                    ->update(['rombel' => null, 'fase_label' => null]);
                            }
                            DB::table('rombel')
                                ->where('id', $targetRombel->id)
                                ->update(['wali_kelas_id' => $id]);
                        }
                    } else {
                        DB::table('rombel')
                            ->where('wali_kelas_id', $id)
                            ->update(['wali_kelas_id' => null]);
                    }
                }
            }
        });

        return response()->json(['success' => true]);
    }

    public function destroy(string $id): JsonResponse
    {
        DB::transaction(function () use ($id) {
            DB::table('rombel')->where('wali_kelas_id', $id)->update(['wali_kelas_id' => null]);
            DB::table('teachers')->where('id', $id)->delete();
        });

        return response()->json(['success' => true]);
    }
}
