<?php

use App\Http\Controllers\Api\HealthController;
use App\Http\Controllers\Api\MuridController;
use App\Http\Controllers\Api\RombelController;
use App\Http\Controllers\Api\SchoolSettingsController;
use App\Http\Controllers\Api\StudentRecordController;
use App\Http\Controllers\Api\SupervisionController;
use App\Http\Controllers\Api\TeacherController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::get('/health', [HealthController::class, 'check']);

    // School settings (Kepala Sekolah)
    Route::get('/school-settings', [SchoolSettingsController::class, 'show']);
    Route::patch('/school-settings', [SchoolSettingsController::class, 'update']);
    Route::post('/school-settings/photo', [SchoolSettingsController::class, 'updatePhoto']);

    // Teachers
    Route::get('/teachers', [TeacherController::class, 'index']);
    Route::post('/teachers/upsert', [TeacherController::class, 'upsert']);
    Route::delete('/teachers/{id}', [TeacherController::class, 'destroy']);

    // Rombel / Kelas
    Route::get('/rombel', [RombelController::class, 'index']);
    Route::post('/rombel/upsert', [RombelController::class, 'upsert']);
    Route::delete('/rombel/{id}', [RombelController::class, 'destroy']);

    // Murid
    Route::get('/murid', [MuridController::class, 'index']);
    Route::post('/murid/upsert', [MuridController::class, 'upsert']);
    Route::delete('/murid/{id}', [MuridController::class, 'destroy']);

    // Catatan harian murid (7 KAIH, presensi, nilai, portofolio, prestasi)
    Route::get('/student-records', [StudentRecordController::class, 'index']);
    Route::post('/student-records/sync', [StudentRecordController::class, 'sync']);
    Route::get('/daily-habits', [StudentRecordController::class, 'dailyHabits']);
    Route::post('/daily-habits/upsert', [StudentRecordController::class, 'upsertDailyHabit']);

    // Sesi supervisi klinis & dokumen RPP
    Route::get('/supervision-sessions', [SupervisionController::class, 'index']);
    Route::post('/supervision-sessions/upsert', [SupervisionController::class, 'upsert']);
    Route::post('/rpp/upload', [SupervisionController::class, 'uploadRpp']);
    Route::get('/rpp/files/{path}', [SupervisionController::class, 'downloadRpp'])
        ->where('path', '.+');
});
