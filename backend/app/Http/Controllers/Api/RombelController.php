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

    public function upsert(Request $request): JsonResponse
    {
        $item = $request->input('row');
        if (! is_array($item) || empty($item['id'])) {
            return response()->json(['success' => false, 'message' => 'Data rombel tidak valid.'], 422);
        }

        $payload = [
            'name' => $item['name'] ?? '',
            'fase' => $item['fase'] ?? 'fase-a',
            'wali_kelas_id' => $item['wali_kelas_id'] ?? null,
        ];

        $exists = DB::table('rombel')->where('id', $item['id'])->exists();
        if ($exists) {
            DB::table('rombel')->where('id', $item['id'])->update($payload);
        } else {
            DB::table('rombel')->insert(array_merge([
                'id' => $item['id'],
                'created_at' => now()->format('Y-m-d H:i:s'),
            ], $payload));
        }

        return response()->json(['success' => true]);
    }

    public function destroy(string $id): JsonResponse
    {
        DB::table('rombel')->where('id', $id)->delete();

        return response()->json(['success' => true]);
    }
}
