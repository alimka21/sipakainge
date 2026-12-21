<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('school_settings')) {
            Schema::create('school_settings', function (Blueprint $table) {
                $table->unsignedTinyInteger('id')->primary();
                $table->string('school_name')->default('UPT SPF SD NEGERI PERCONTOHAN PAM');
                $table->string('principal_name');
                $table->string('principal_nip', 64)->nullable();
                $table->text('principal_photo_url')->nullable();
                $table->string('principal_password_hash')->nullable();
                $table->string('semester_aktif', 64)->default('Ganjil 2026/2027');
                $table->dateTime('updated_at')->useCurrent();
            });
        }

        if (! Schema::hasTable('teachers')) {
            Schema::create('teachers', function (Blueprint $table) {
                $table->string('id', 64)->primary();
                $table->string('nip', 64);
                $table->string('name');
                $table->string('role', 100)->default('Guru Kelas');
                $table->string('rombel', 100)->nullable();
                $table->string('subject', 150)->nullable();
                $table->text('avatar')->nullable();
                $table->boolean('is_observer')->default(false);
                $table->string('initials', 16)->nullable();
                $table->string('fase', 16)->nullable();
                $table->string('fase_label', 100)->nullable();
                $table->text('topic')->nullable();
                $table->string('target_schedule', 100)->nullable();
                $table->string('schedule_time', 64)->nullable();
                $table->text('focus_supervision')->nullable();
                $table->text('focus_supervision_desc')->nullable();
                $table->string('stage', 32)->nullable();
                $table->string('stage_badge_text', 100)->nullable();
                $table->string('stage_badge_type', 32)->nullable();
                $table->decimal('score', 3, 2)->nullable();
                $table->text('notes')->nullable();
                $table->string('assigned_observer_name')->nullable();
                $table->string('assigned_at', 64)->nullable();
                $table->string('username', 100)->nullable()->unique('teachers_username_unik');
                $table->string('password_hash')->nullable();
                $table->dateTime('created_at')->useCurrent();
            });
        }

        if (! Schema::hasTable('rombel')) {
            Schema::create('rombel', function (Blueprint $table) {
                $table->string('id', 64)->primary();
                $table->string('name', 100)->unique('rombel_name_unik');
                $table->string('fase', 16);
                $table->string('wali_kelas_id', 64)->nullable()->unique('rombel_wali_kelas_unik');
                $table->dateTime('created_at')->useCurrent();

                $table->foreign('wali_kelas_id', 'rombel_wali_kelas_fkey')
                    ->references('id')->on('teachers')
                    ->nullOnDelete()->cascadeOnUpdate();
            });
        }

        if (! Schema::hasTable('murid')) {
            Schema::create('murid', function (Blueprint $table) {
                $table->string('id', 64)->primary();
                $table->string('nisn', 32)->unique('murid_nisn_unik');
                $table->string('nis', 32);
                $table->string('name');
                $table->string('rombel', 100)->index('idx_murid_rombel');
                $table->string('gender', 4)->nullable();
                $table->string('parent_name')->nullable();
                $table->string('parent_phone', 64)->nullable();
                $table->string('wake_up_time', 16)->nullable()->default('05:00');
                $table->string('bed_time', 16)->nullable()->default('21:00');
                $table->string('fase', 16)->nullable();
                $table->date('tanggal_lahir')->nullable();
                $table->text('alamat')->nullable();
                $table->text('avatar')->nullable();
                $table->json('habits')->nullable();
                $table->json('prayers')->nullable();
                $table->text('notes')->nullable();
                $table->string('parent_password_hash')->nullable();
                $table->dateTime('created_at')->useCurrent();

                $table->foreign('rombel', 'murid_rombel_fkey')
                    ->references('name')->on('rombel')
                    ->restrictOnDelete()->cascadeOnUpdate();
            });
        }

        if (! Schema::hasTable('daily_habits')) {
            Schema::create('daily_habits', function (Blueprint $table) {
                $table->char('id', 36)->primary();
                $table->string('murid_id', 64);
                $table->string('date', 16)->index('idx_daily_habits_date');
                $table->string('wake_up_time', 16)->nullable();
                $table->string('bed_time', 16)->nullable();
                $table->json('habits')->nullable();
                $table->json('prayers')->nullable();
                $table->text('notes')->nullable();
                $table->boolean('divalidasi')->default(false);
                $table->string('divalidasi_oleh', 64)->nullable();
                $table->dateTime('divalidasi_pada')->nullable();
                $table->dateTime('created_at')->useCurrent();
                $table->dateTime('updated_at')->useCurrent();

                $table->unique(['murid_id', 'date'], 'unique_murid_date');
                $table->foreign('murid_id', 'daily_habits_murid_fkey')
                    ->references('id')->on('murid')->cascadeOnDelete()->cascadeOnUpdate();
                $table->foreign('divalidasi_oleh', 'daily_habits_validator_fkey')
                    ->references('id')->on('teachers')->nullOnDelete()->cascadeOnUpdate();
            });
        }

        if (! Schema::hasTable('presensi')) {
            Schema::create('presensi', function (Blueprint $table) {
                $table->char('id', 36)->primary();
                $table->string('murid_id', 64);
                $table->date('tanggal');
                $table->string('status', 16);
                $table->text('keterangan')->nullable();
                $table->string('dicatat_oleh', 64)->nullable();
                $table->dateTime('created_at')->useCurrent();

                $table->unique(['murid_id', 'tanggal'], 'presensi_murid_tanggal_unik');
                $table->index(['murid_id', 'tanggal'], 'idx_presensi_murid');
                $table->foreign('murid_id', 'presensi_murid_fkey')
                    ->references('id')->on('murid')->cascadeOnDelete()->cascadeOnUpdate();
                $table->foreign('dicatat_oleh', 'presensi_teacher_fkey')
                    ->references('id')->on('teachers')->nullOnDelete()->cascadeOnUpdate();
            });
        }

        if (! Schema::hasTable('nilai_akademik')) {
            Schema::create('nilai_akademik', function (Blueprint $table) {
                $table->char('id', 36)->primary();
                $table->string('murid_id', 64);
                $table->string('mapel', 150);
                $table->string('nama_tugas');
                $table->decimal('nilai', 5, 2);
                $table->string('dicatat_oleh', 64)->nullable();
                $table->dateTime('created_at')->useCurrent();

                $table->index(['murid_id', 'mapel'], 'idx_nilai_murid');
                $table->foreign('murid_id', 'nilai_murid_fkey')
                    ->references('id')->on('murid')->cascadeOnDelete()->cascadeOnUpdate();
                $table->foreign('dicatat_oleh', 'nilai_teacher_fkey')
                    ->references('id')->on('teachers')->nullOnDelete()->cascadeOnUpdate();
            });
        }

        if (! Schema::hasTable('portofolio')) {
            Schema::create('portofolio', function (Blueprint $table) {
                $table->char('id', 36)->primary();
                $table->string('murid_id', 64)->index('idx_portofolio_murid');
                $table->string('judul');
                $table->string('kategori', 100);
                $table->date('tanggal');
                $table->text('deskripsi');
                $table->text('umpan_balik_guru')->nullable();
                $table->text('image_url')->nullable();
                $table->dateTime('created_at')->useCurrent();

                $table->foreign('murid_id', 'portofolio_murid_fkey')
                    ->references('id')->on('murid')->cascadeOnDelete()->cascadeOnUpdate();
            });
        }

        if (! Schema::hasTable('prestasi')) {
            Schema::create('prestasi', function (Blueprint $table) {
                $table->char('id', 36)->primary();
                $table->string('murid_id', 64)->index('idx_prestasi_murid');
                $table->string('judul');
                $table->string('tingkat', 32);
                $table->date('tanggal');
                $table->text('deskripsi');
                $table->dateTime('created_at')->useCurrent();

                $table->foreign('murid_id', 'prestasi_murid_fkey')
                    ->references('id')->on('murid')->cascadeOnDelete()->cascadeOnUpdate();
            });
        }

        if (! Schema::hasTable('supervision_sessions')) {
            Schema::create('supervision_sessions', function (Blueprint $table) {
                $table->char('id', 36)->primary();
                $table->string('teacher_id', 64)->index('idx_supervisi_guru');
                $table->string('semester', 64)->default('Ganjil 2026/2027');
                $table->string('status', 48)->default('DRAFT');
                $table->string('mapel', 150)->nullable();
                $table->string('kelas', 100)->nullable();
                $table->text('topik')->nullable();
                $table->text('tujuan')->nullable();
                $table->date('tanggal')->nullable();
                $table->string('jam', 64)->nullable();
                $table->string('lokasi')->nullable();
                $table->string('supervisor')->nullable();
                $table->text('catatan_awal')->nullable();
                $table->string('rpp_file_name')->nullable();
                $table->string('rpp_file_size', 64)->nullable();
                $table->string('rpp_upload_date', 64)->nullable();
                $table->text('rpp_url')->nullable();
                $table->string('rpp_status', 32)->default('BELUM_DIPERIKSA');
                $table->json('scores17')->nullable();
                $table->json('comments17')->nullable();
                $table->json('aspect_status14')->nullable();
                $table->json('aspect_feedback14')->nullable();
                $table->text('kelebihan15')->nullable();
                $table->text('kekurangan16')->nullable();
                $table->text('rekomendasi17')->nullable();
                $table->integer('obs_timer_seconds')->default(0);
                $table->text('obs_notes')->nullable();
                $table->text('reflection1')->nullable();
                $table->text('reflection2')->nullable();
                $table->text('reflection3')->nullable();
                $table->text('reflection4')->nullable();
                $table->text('reflection5')->nullable();
                $table->text('reflection6')->nullable();
                $table->text('penguatan_ks')->nullable();
                $table->text('catatan_khusus_ks')->nullable();
                $table->text('rekomendasi_ks')->nullable();
                $table->string('tindak_lanjut_ks', 64)->default('TIDAK_ADA_TINDAK_LANJUT');
                $table->json('scores22')->nullable();
                $table->json('comments22')->nullable();
                $table->text('apresiasi_obs')->nullable();
                $table->text('temuan_obs')->nullable();
                $table->string('kesimpulan_obs', 64)->nullable();
                $table->text('komitmen_guru')->nullable();
                $table->dateTime('created_at')->useCurrent();
                $table->dateTime('updated_at')->useCurrent();

                $table->unique(['teacher_id', 'semester'], 'supervisi_guru_semester_unik');
                $table->foreign('teacher_id', 'supervisi_teacher_fkey')
                    ->references('id')->on('teachers')->cascadeOnDelete()->cascadeOnUpdate();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('supervision_sessions');
        Schema::dropIfExists('prestasi');
        Schema::dropIfExists('portofolio');
        Schema::dropIfExists('nilai_akademik');
        Schema::dropIfExists('presensi');
        Schema::dropIfExists('daily_habits');
        Schema::dropIfExists('murid');
        Schema::dropIfExists('rombel');
        Schema::dropIfExists('teachers');
        Schema::dropIfExists('school_settings');
    }
};
