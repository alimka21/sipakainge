<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SchoolSettingsController extends Controller
{
    public function show(): JsonResponse
    {
        $row = DB::table('school_settings')->where('id', 1)->first();

        if (! $row) {
            return response()->json(['data' => null]);
        }

        return response()->json([
            'data' => [
                'school_name' => $row->school_name,
                'principal_name' => $row->principal_name,
                'principal_nip' => $row->principal_nip,
                'principal_photo_url' => $row->principal_photo_url,
                'principal_password_hash' => $row->principal_password_hash ?? null,
                'semester_aktif' => $row->semester_aktif,
            ],
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        $fields = [];
        if ($request->has('principal_name')) {
            $fields['principal_name'] = $request->input('principal_name');
        }
        if ($request->has('principal_password_hash')) {
            $fields['principal_password_hash'] = $request->input('principal_password_hash');
        }
        if ($request->has('school_name')) {
            $fields['school_name'] = $request->input('school_name');
        }
        if ($request->has('semester_aktif')) {
            $fields['semester_aktif'] = $request->input('semester_aktif');
        }

        if ($fields === []) {
            return response()->json(['success' => true]);
        }

        $fields['updated_at'] = now()->format('Y-m-d H:i:s');

        $exists = DB::table('school_settings')->where('id', 1)->exists();
        if ($exists) {
            DB::table('school_settings')->where('id', 1)->update($fields);
        } else {
            DB::table('school_settings')->insert(array_merge([
                'id' => 1,
                'school_name' => 'UPT SPF SD NEGERI PERCONTOHAN PAM',
                'principal_name' => 'Kepala Sekolah',
                'semester_aktif' => 'Ganjil 2026/2027',
            ], $fields));
        }

        return response()->json(['success' => true]);
    }

    public function updatePhoto(Request $request): JsonResponse
    {
        $photoUrl = (string) $request->input('principal_photo_url', '');
        $nowStr = now()->format('Y-m-d H:i:s');

        $exists = DB::table('school_settings')->where('id', 1)->exists();
        if ($exists) {
            DB::table('school_settings')->where('id', 1)->update([
                'principal_photo_url' => $photoUrl,
                'updated_at' => $nowStr,
            ]);
        } else {
            DB::table('school_settings')->insert([
                'id' => 1,
                'school_name' => 'UPT SPF SD NEGERI PERCONTOHAN PAM',
                'principal_name' => 'Kepala Sekolah',
                'principal_photo_url' => $photoUrl,
                'semester_aktif' => 'Ganjil 2026/2027',
                'updated_at' => $nowStr,
            ]);
        }

        return response()->json(['success' => true]);
    }
}
