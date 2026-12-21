<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class SipakaingeApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_health_and_crud_endpoints_work(): void
    {
        $this->getJson('/api/v1/health')
            ->assertOk()
            ->assertJson(['success' => true, 'tablesReady' => true]);

        // School settings
        $this->patchJson('/api/v1/school-settings', [
            'principal_name' => 'Fahmawati, S.Pd.',
        ])->assertOk()->assertJson(['success' => true]);

        $this->getJson('/api/v1/school-settings')
            ->assertOk()
            ->assertJsonPath('data.principal_name', 'Fahmawati, S.Pd.');

        // Teachers upsert & fetch
        $this->postJson('/api/v1/teachers/upsert', [
            'rows' => [[
                'id' => 't-test-1',
                'nip' => '199001012020011001',
                'name' => 'Guru Uji Coba',
                'role' => 'Guru Kelas',
                'is_observer' => true,
            ]],
        ])->assertOk()->assertJson(['success' => true]);

        $this->getJson('/api/v1/teachers')
            ->assertOk()
            ->assertJsonPath('data.0.id', 't-test-1')
            ->assertJsonPath('data.0.is_observer', true);

        // Rombel upsert
        $this->postJson('/api/v1/rombel/upsert', [
            'row' => [
                'id' => 'r-test-1',
                'name' => 'Kelas 1.1',
                'fase' => 'fase-a',
                'wali_kelas_id' => 't-test-1',
            ],
        ])->assertOk()->assertJson(['success' => true]);

        // Murid upsert
        $this->postJson('/api/v1/murid/upsert', [
            'rows' => [[
                'id' => 'm-test-1',
                'nisn' => '0012345678',
                'nis' => '1234',
                'name' => 'Murid Uji Coba',
                'rombel' => 'Kelas 1.1',
                'gender' => 'L',
                'habits' => ['1' => true],
                'prayers' => ['subuh' => true],
            ]],
        ])->assertOk()->assertJson(['success' => true]);

        $this->getJson('/api/v1/murid')
            ->assertOk()
            ->assertJsonPath('data.0.name', 'Murid Uji Coba');

        // Student records sync & fetch
        $this->postJson('/api/v1/student-records/sync', [
            'presensi' => [[
                'murid_id' => 'm-test-1',
                'tanggal' => '2026-12-21',
                'status' => 'Hadir',
                'keterangan' => 'Tepat waktu',
            ]],
            'daily_habits' => [[
                'murid_id' => 'm-test-1',
                'date' => '2026-12-21',
                'habits' => ['1' => true],
                'prayers' => ['subuh' => true],
                'divalidasi' => true,
            ]],
        ])->assertOk()->assertJson(['success' => true]);

        $this->getJson('/api/v1/student-records?today=2026-12-21')
            ->assertOk()
            ->assertJsonCount(1, 'data.presensi')
            ->assertJsonCount(1, 'data.daily_habits');

        // Supervision partial update preserves existing columns
        $this->postJson('/api/v1/supervision-sessions/upsert', [
            'row' => [
                'teacher_id' => 't-test-1',
                'semester' => 'Ganjil 2026/2027',
                'status' => 'OBSERVASI_DILAKUKAN',
                'scores22' => ['1' => 4, '2' => 3],
            ],
        ])->assertOk();

        // Update only reflection1 -> scores22 must remain intact!
        $this->postJson('/api/v1/supervision-sessions/upsert', [
            'row' => [
                'teacher_id' => 't-test-1',
                'semester' => 'Ganjil 2026/2027',
                'reflection1' => 'Refleksi guru tersimpan',
            ],
        ])->assertOk();

        $this->getJson('/api/v1/supervision-sessions?semester=Ganjil%202026/2027')
            ->assertOk()
            ->assertJsonPath('data.0.scores22.1', 4)
            ->assertJsonPath('data.0.reflection1', 'Refleksi guru tersimpan');
    }

    public function test_rpp_upload_and_download(): void
    {
        Storage::fake('public');

        $file = UploadedFile::fake()->create('modul-ajar.pdf', 100, 'application/pdf');
        $res = $this->post('/api/v1/rpp/upload', [
            'file' => $file,
            'teacher_id' => 't-test-1',
            'semester' => 'Ganjil 2026/2027',
        ])->assertOk()->assertJson(['success' => true]);

        $url = explode('?', $res->json('url'))[0];
        $this->get($url)->assertOk();
    }
}
