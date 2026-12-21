<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class MuridController extends Controller
{
    private const ALLOWED_COLUMNS = [
        'id', 'nisn', 'nis', 'name', 'rombel', 'gender', 'parent_name', 'parent_phone',
        'wake_up_time', 'bed_time', 'fase', 'tanggal_lahir', 'alamat', 'avatar',
        'habits', 'prayers', 'notes', 'parent_password_hash',
    ];

    public function index(): JsonResponse
    {
        $rows = DB::table('murid')->orderBy('name')->get()->map(function ($row) {
            $arr = (array) $row;
            $arr['habits'] = is_string($arr['habits']) ? (json_decode($arr['habits'], true) ?: new \stdClass()) : ($arr['habits'] ?: new \stdClass());
            $arr['prayers'] = is_string($arr['prayers']) ? (json_decode($arr['prayers'], true) ?: new \stdClass()) : ($arr['prayers'] ?: new \stdClass());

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
                if (array_key_exists('habits', $filtered) && ! is_string($filtered['habits'])) {
                    $filtered['habits'] = json_encode($filtered['habits'] ?? new \stdClass());
                }
                if (array_key_exists('prayers', $filtered) && ! is_string($filtered['prayers'])) {
                    $filtered['prayers'] = json_encode($filtered['prayers'] ?? new \stdClass());
                }

                $id = $filtered['id'];
                unset($filtered['id']);

                $exists = DB::table('murid')->where('id', $id)->exists();
                if ($exists) {
                    DB::table('murid')->where('id', $id)->update($filtered);
                } else {
                    DB::table('murid')->insert(array_merge([
                        'id' => $id,
                        'created_at' => $nowStr,
                    ], $filtered));
                }
            }
        });

        return response()->json(['success' => true]);
    }

    public function destroy(string $id): JsonResponse
    {
        DB::table('murid')->where('id', $id)->delete();

        return response()->json(['success' => true]);
    }
}
