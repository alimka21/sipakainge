import { TeacherRecord, MuridRecord, DayHabitLog, RombelRecord, PrayerTimesChecklist, SupervisionSession } from '../types';
import { INITIAL_TEACHERS, INITIAL_MURID, INITIAL_ROMBEL } from '../data/mockData';
import { formatWitaDate, formatWitaDateTime, formatWitaShortDate, getAcademicPeriod, now, witaDateKey } from './time';

// ==============================================================================
// KONFIGURASI LARAVEL API (HOSTINGER MYSQL BACKEND)
// File ini tetap mempertahankan nama ekspor yang sama agar seluruh view React
// bekerja tanpa perubahan invasif.
// ==============================================================================

const getApiBaseUrl = (): string => {
  const localUrl = typeof window !== 'undefined' ? localStorage.getItem('sipakainge_api_url') || '' : '';
  const envUrl = import.meta.env.VITE_API_BASE_URL || '';
  const raw = (localUrl || envUrl || '/api/v1').trim();
  return raw.replace(/\/+$/, '');
};

export const isSupabaseConfigured = (): boolean => {
  // Backend Laravel API selalu tersedia di domain yang sama (/api/v1) atau VITE_API_BASE_URL
  return Boolean(getApiBaseUrl());
};

// Dipertahankan null untuk kompatibilitas ekspor lama (tidak dipakai langsung oleh view).
export const supabase = null;

async function apiRequest<T = any>(path: string, init: RequestInit = {}): Promise<T> {
  const url = `${getApiBaseUrl()}${path.startsWith('/') ? path : `/${path}`}`;
  const isFormData = typeof FormData !== 'undefined' && init.body instanceof FormData;
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(!isFormData ? { 'Content-Type': 'application/json' } : {}),
    ...((init.headers as Record<string, string>) || {}),
  };

  const res = await fetch(url, { ...init, headers });
  const text = await res.text();
  let json: any = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }

  if (!res.ok) {
    const msg = json?.message || `HTTP ${res.status}: ${res.statusText}`;
    throw new Error(msg);
  }
  return json as T;
}

/**
 * Tes koneksi ke backend Laravel API & database MySQL
 */
export async function testSupabaseConnection(): Promise<{ success: boolean; message: string }> {
  try {
    const res = await apiRequest<{ success: boolean; message: string }>('/health', { method: 'GET' });
    return {
      success: Boolean(res?.success),
      message: res?.message || 'Koneksi ke database MySQL (Laravel API) berhasil dan siap digunakan!',
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return { success: false, message: `Gagal menghubungi Laravel API: ${msg}` };
  }
}

/**
 * Simpan konfigurasi manual URL API di runtime (opsional, default '/api/v1')
 */
export function saveSupabaseConfig(url: string, _anonKey?: string) {
  if (typeof window !== 'undefined') {
    const cleaned = url.trim().replace(/\/+$/, '');
    if (cleaned) {
      localStorage.setItem('sipakainge_api_url', cleaned);
    }
  }
}

/**
 * Reset konfigurasi URL API ke bawaan (/api/v1)
 */
export function clearSupabaseConfig() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('sipakainge_api_url');
  }
}

export function getCurrentSupabaseConfig() {
  return {
    url: getApiBaseUrl(),
    key: 'laravel-mysql-api',
  };
}

// ==============================================================================
// PEMETAAN BARIS DATABASE (snake_case) <-> MODEL APLIKASI (camelCase)
// ==============================================================================

const DEFAULT_PRAYERS: PrayerTimesChecklist = {
  subuh: false,
  dzuhur: false,
  ashar: false,
  maghrib: false,
  isya: false,
  tadarus: false,
  dhuha: false,
  doaHarian: false,
};

function teacherRowToRecord(row: any): TeacherRecord {
  return {
    id: row.id,
    name: row.name,
    nip: row.nip || '',
    username: row.username ?? undefined,
    passwordHash: row.password_hash ?? undefined,
    avatar: row.avatar || '',
    initials: row.initials || '',
    rombel: row.rombel || '',
    fase: row.fase || 'fase-a',
    faseLabel: row.fase_label || '',
    subject: row.subject || '',
    topic: row.topic || '',
    targetSchedule: row.target_schedule || '',
    scheduleTime: row.schedule_time || '',
    focusSupervision: row.focus_supervision || '',
    focusSupervisionDesc: row.focus_supervision_desc || '',
    stage: row.stage || 'pra',
    stageBadgeText: row.stage_badge_text || '',
    stageBadgeType: row.stage_badge_type || 'neutral',
    score: row.score ?? undefined,
    notes: row.notes ?? undefined,
    isObserver: Boolean(row.is_observer),
    assignedObserverName: row.assigned_observer_name ?? undefined,
    assignedAt: row.assigned_at ?? undefined,
  };
}

function teacherRecordToRow(t: TeacherRecord) {
  return {
    id: t.id,
    nip: t.nip,
    name: t.name,
    role: 'Guru Kelas',
    rombel: t.rombel || null,
    subject: t.subject || null,
    avatar: t.avatar || null,
    is_observer: !!t.isObserver,
    initials: t.initials || null,
    fase: t.fase || null,
    fase_label: t.faseLabel || null,
    topic: t.topic || null,
    target_schedule: t.targetSchedule || null,
    schedule_time: t.scheduleTime || null,
    focus_supervision: t.focusSupervision || null,
    focus_supervision_desc: t.focusSupervisionDesc || null,
    stage: t.stage || null,
    stage_badge_text: t.stageBadgeText || null,
    stage_badge_type: t.stageBadgeType || null,
    score: t.score ?? null,
    notes: t.notes ?? null,
    assigned_observer_name: t.assignedObserverName ?? null,
    assigned_at: t.assignedAt ?? null,
    username: t.username ?? null,
    password_hash: t.passwordHash ?? null,
  };
}

function muridRowToRecord(row: any): MuridRecord {
  return {
    id: row.id,
    nisn: row.nisn,
    nis: row.nis,
    name: row.name,
    gender: row.gender,
    rombel: row.rombel,
    fase: row.fase || 'fase-a',
    parentName: row.parent_name || '',
    parentPhone: row.parent_phone || '',
    parentPasswordHash: row.parent_password_hash ?? undefined,
    tanggalLahir: row.tanggal_lahir ?? undefined,
    alamat: row.alamat ?? undefined,
    avatar: row.avatar || undefined,
    wakeUpTime: row.wake_up_time || '05:00',
    bedTime: row.bed_time || '21:00',
    habits: row.habits || {},
    prayers: row.prayers && Object.keys(row.prayers).length ? row.prayers : DEFAULT_PRAYERS,
    notes: row.notes ?? undefined,
  };
}

function muridRecordToRow(m: MuridRecord) {
  return {
    id: m.id,
    nisn: m.nisn,
    nis: m.nis,
    name: m.name,
    rombel: m.rombel,
    gender: m.gender,
    parent_name: m.parentName || null,
    parent_phone: m.parentPhone || null,
    wake_up_time: m.wakeUpTime || '05:00',
    bed_time: m.bedTime || '21:00',
    fase: m.fase || null,
    tanggal_lahir: m.tanggalLahir || null,
    alamat: m.alamat || null,
    avatar: m.avatar || null,
    habits: m.habits || {},
    prayers: m.prayers || DEFAULT_PRAYERS,
    notes: m.notes || null,
    parent_password_hash: m.parentPasswordHash ?? null,
  };
}

function rombelRowToRecord(row: any): RombelRecord {
  return {
    id: row.id,
    name: row.name,
    fase: row.fase || 'fase-a',
    waliKelasId: row.wali_kelas_id ?? null,
  };
}

function rombelRecordToRow(r: RombelRecord) {
  return {
    id: r.id,
    name: r.name,
    fase: r.fase,
    wali_kelas_id: r.waliKelasId,
  };
}

export type SupabaseWriteResult = {
  success: boolean;
  message?: string;
  accountColumnsMissing?: boolean;
};

/**
 * Data Access Layer (DAL) untuk Teachers
 */
export async function getTeachersData(): Promise<TeacherRecord[]> {
  try {
    const res = await apiRequest<{ data: any[] }>('/teachers', { method: 'GET' });
    return (res?.data || []).map(teacherRowToRecord);
  } catch (err) {
    console.warn('getTeachersData:', err instanceof Error ? err.message : err);
    return INITIAL_TEACHERS;
  }
}

/**
 * Data Access Layer (DAL) untuk Murid
 */
export async function getMuridData(): Promise<MuridRecord[]> {
  try {
    const res = await apiRequest<{ data: any[] }>('/murid', { method: 'GET' });
    return (res?.data || []).map(muridRowToRecord);
  } catch (err) {
    console.warn('getMuridData:', err instanceof Error ? err.message : err);
    return INITIAL_MURID;
  }
}

/**
 * Data Access Layer (DAL) untuk Rombel / Kelas
 */
export async function getRombelData(): Promise<RombelRecord[]> {
  try {
    const res = await apiRequest<{ data: any[] }>('/rombel', { method: 'GET' });
    return (res?.data || []).map(rombelRowToRecord);
  } catch (err) {
    console.warn('getRombelData:', err instanceof Error ? err.message : err);
    return INITIAL_ROMBEL;
  }
}

export async function upsertTeachers(teachers: TeacherRecord[]): Promise<SupabaseWriteResult> {
  try {
    await apiRequest('/teachers/upsert', {
      method: 'POST',
      body: JSON.stringify({ rows: teachers.map(teacherRecordToRow) }),
    });
    return { success: true };
  } catch (err) {
    return { success: false, message: err instanceof Error ? err.message : String(err) };
  }
}

export async function upsertTeacher(teacher: TeacherRecord): Promise<SupabaseWriteResult> {
  return upsertTeachers([teacher]);
}

export async function deleteTeacherRemote(id: string): Promise<SupabaseWriteResult> {
  try {
    await apiRequest(`/teachers/${encodeURIComponent(id)}`, { method: 'DELETE' });
    return { success: true };
  } catch (err) {
    return { success: false, message: err instanceof Error ? err.message : String(err) };
  }
}

export async function upsertMuridList(murid: MuridRecord[]): Promise<SupabaseWriteResult> {
  try {
    await apiRequest('/murid/upsert', {
      method: 'POST',
      body: JSON.stringify({ rows: murid.map(muridRecordToRow) }),
    });
    return { success: true };
  } catch (err) {
    return { success: false, message: err instanceof Error ? err.message : String(err) };
  }
}

export async function upsertMurid(murid: MuridRecord): Promise<SupabaseWriteResult> {
  return upsertMuridList([murid]);
}

export async function deleteMuridRemote(id: string): Promise<SupabaseWriteResult> {
  try {
    await apiRequest(`/murid/${encodeURIComponent(id)}`, { method: 'DELETE' });
    return { success: true };
  } catch (err) {
    return { success: false, message: err instanceof Error ? err.message : String(err) };
  }
}

export async function upsertRombel(rombel: RombelRecord): Promise<SupabaseWriteResult> {
  try {
    await apiRequest('/rombel/upsert', {
      method: 'POST',
      body: JSON.stringify({ row: rombelRecordToRow(rombel) }),
    });
    return { success: true };
  } catch (err) {
    return { success: false, message: err instanceof Error ? err.message : String(err) };
  }
}

export async function deleteRombelRemote(id: string): Promise<SupabaseWriteResult> {
  try {
    await apiRequest(`/rombel/${encodeURIComponent(id)}`, { method: 'DELETE' });
    return { success: true };
  } catch (err) {
    return { success: false, message: err instanceof Error ? err.message : String(err) };
  }
}

export async function getSchoolSettings(): Promise<{
  photoUrl: string | null;
  principalName: string | null;
  principalPasswordHash: string | null;
} | null> {
  try {
    const res = await apiRequest<{ data: any }>('/school-settings', { method: 'GET' });
    const data = res?.data;
    if (!data) return null;
    return {
      photoUrl: data.principal_photo_url || null,
      principalName: data.principal_name || null,
      principalPasswordHash: data.principal_password_hash || null,
    };
  } catch {
    return null;
  }
}

export async function updatePrincipalAccount(fields: {
  principalName?: string;
  principalPasswordHash?: string | null;
}): Promise<SupabaseWriteResult> {
  const payload: Record<string, unknown> = {};
  if (fields.principalName !== undefined) payload.principal_name = fields.principalName;
  if (fields.principalPasswordHash !== undefined) payload.principal_password_hash = fields.principalPasswordHash;
  try {
    await apiRequest('/school-settings', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    return { success: true };
  } catch (err) {
    return { success: false, message: err instanceof Error ? err.message : String(err) };
  }
}

export async function updatePrincipalPhoto(photoUrl: string): Promise<SupabaseWriteResult> {
  try {
    await apiRequest('/school-settings/photo', {
      method: 'POST',
      body: JSON.stringify({ principal_photo_url: photoUrl }),
    });
    return { success: true };
  } catch (err) {
    return { success: false, message: err instanceof Error ? err.message : String(err) };
  }
}

export async function recordDailyHabit(
  muridId: string,
  date: string,
  logData: Partial<DayHabitLog> & { habits?: Record<number, boolean> }
): Promise<boolean> {
  try {
    await apiRequest('/daily-habits/upsert', {
      method: 'POST',
      body: JSON.stringify({
        row: {
          murid_id: muridId,
          date,
          wake_up_time: logData.wakeUpTime,
          bed_time: logData.bedTime,
          habits: logData.habits || {},
          prayers: logData.prayers || {},
          notes: logData.notes,
        },
      }),
    });
    return true;
  } catch {
    return false;
  }
}

/** URL dokumen RPP (mendukung path relatif Laravel `/api/v1/rpp/files/...` maupun URL absolut `https://...`). */
export function resolveRppFileUrl(rppUrl?: string): string {
  if (!rppUrl || rppUrl.includes('mock-supabase-storage.local')) return '';
  if (/^https?:\/\//.test(rppUrl)) return rppUrl;
  if (rppUrl.startsWith('/api/') || rppUrl.startsWith('/storage/')) return rppUrl;
  return '';
}

/**
 * Mengunggah dokumen RPP/Modul Ajar ke Laravel Storage (`storage/app/public/rpp`).
 */
export async function uploadRPPDocument(file: File, teacherId: string): Promise<{
  success: boolean;
  url?: string;
  name: string;
  size: string;
  date: string;
  message?: string;
}> {
  const dateStr = formatWitaShortDate();
  const sizeStr = `${(file.size / (1024 * 1024)).toFixed(1)} MB`;
  const base = { name: file.name, size: sizeStr, date: dateStr };

  const form = new FormData();
  form.append('file', file);
  form.append('teacher_id', teacherId);
  form.append('semester', currentSupervisionSemester());

  try {
    const res = await apiRequest<{ success: boolean; url?: string; message?: string }>('/rpp/upload', {
      method: 'POST',
      body: form,
    });
    if (!res?.success || !res.url) {
      return { ...base, success: false, message: `❌ Berkas tidak terunggah: ${res?.message || 'gagal'}` };
    }
    return { ...base, success: true, url: res.url };
  } catch (err: any) {
    return { ...base, success: false, message: `❌ Berkas tidak terunggah: ${err?.message || 'koneksi gagal'}` };
  }
}

// ==============================================================================
// DATA HARIAN MURID — 7 KAIH, presensi, nilai, portofolio, prestasi
// ==============================================================================

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function newRecordId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

const PRESTASI_TINGKAT = ['Kelas', 'Sekolah', 'Kecamatan', 'Kota', 'Provinsi', 'Nasional'];
const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;
const dateFromKey = (key: string) => new Date(`${key}T12:00:00+08:00`);

export async function attachStudentRecords(murid: MuridRecord[]): Promise<MuridRecord[]> {
  if (murid.length === 0) return murid;
  try {
    const { startYear } = getAcademicPeriod();
    const today = witaDateKey();
    const params = new URLSearchParams({
      presensi_from: `${startYear}-07-01`,
      today,
    });
    const res = await apiRequest<{
      data: {
        presensi: any[];
        nilai_akademik: any[];
        portofolio: any[];
        prestasi: any[];
        daily_habits: any[];
      };
    }>(`/student-records?${params.toString()}`, { method: 'GET' });

    const { presensi = [], nilai_akademik: nilai = [], portofolio = [], prestasi = [], daily_habits: harian = [] } =
      res?.data || {};

    const byMurid = (rows: any[]) => {
      const map = new Map<string, any[]>();
      rows.forEach((r) => map.set(r.murid_id, [...(map.get(r.murid_id) || []), r]));
      return map;
    };
    const presensiBy = byMurid(presensi);
    const nilaiBy = byMurid(nilai);
    const portoBy = byMurid(portofolio);
    const prestasiBy = byMurid(prestasi);
    const harianBy = byMurid(harian);

    return murid.map((m) => {
      const extra: Record<string, unknown> = {};
      const att = presensiBy.get(m.id);
      if (att) {
        extra.attendance = [...att]
          .sort((a, b) => (a.tanggal < b.tanggal ? 1 : -1))
          .map((r) => ({
            id: r.id,
            dateKey: r.tanggal,
            date: formatWitaDateTime(new Date(r.created_at)),
            status: r.status,
            note: r.keterangan || '',
          }));
      }
      const tasks = nilaiBy.get(m.id);
      if (tasks) {
        const academics: Record<string, any> = {};
        tasks.forEach((r) => {
          const subj = academics[r.mapel] || { subject: r.mapel, score: 0, tasks: [] };
          subj.tasks.push({ taskId: r.id, taskName: r.nama_tugas, score: Number(r.nilai) });
          subj.score = Math.round(subj.tasks.reduce((s: number, t: any) => s + t.score, 0) / subj.tasks.length);
          academics[r.mapel] = subj;
        });
        extra.academics = academics;
      }
      const porto = portoBy.get(m.id);
      if (porto) {
        extra.portfolios = porto.map((r) => ({
          id: r.id,
          title: r.judul,
          category: r.kategori,
          date: formatWitaDate(dateFromKey(r.tanggal)),
          dateKey: r.tanggal,
          description: r.deskripsi,
          feedback: r.umpan_balik_guru || '',
        }));
      }
      const awards = prestasiBy.get(m.id);
      if (awards) {
        extra.achievements = awards.map((r) => ({
          id: r.id,
          title: r.judul,
          category: r.tingkat,
          date: formatWitaDate(dateFromKey(r.tanggal)),
          dateKey: r.tanggal,
          description: r.deskripsi,
        }));
      }
      const day = harianBy.get(m.id)?.[0];
      if (day) {
        extra.homeHabitsValidated = !!day.divalidasi;
        extra.homeHabitsValidatedAt = day.divalidasi_pada ? formatWitaDateTime(new Date(day.divalidasi_pada)) : undefined;
        extra.homeNote = day.notes || '';
      }
      return Object.keys(extra).length ? ({ ...m, ...extra } as MuridRecord) : m;
    });
  } catch (err) {
    console.warn('attachStudentRecords:', err instanceof Error ? err.message : err);
    return murid;
  }
}

const sameJson = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

function changedItems(prev: any[] = [], next: any[] = [], key: string): any[] {
  const old = new Map(prev.map((x) => [x?.[key], x]));
  return next.filter((x) => !old.has(x?.[key]) || !sameJson(old.get(x?.[key]), x));
}

const flattenTasks = (academics: Record<string, any> = {}) =>
  Object.entries(academics).flatMap(([key, subj]) =>
    (subj?.tasks || []).map((t: any) => ({ ...t, mapel: subj?.subject || key }))
  );

const toDateKey = (item: any) => (item?.dateKey && DATE_KEY_RE.test(item.dateKey) ? item.dateKey : witaDateKey());
const uuidOrNew = (id: unknown) => (typeof id === 'string' && UUID_RE.test(id) ? id : newRecordId());

export async function syncMuridChanges(prev: MuridRecord[], next: MuridRecord[]): Promise<SupabaseWriteResult> {
  const before = new Map(prev.map((m) => [m.id, m]));
  const changed = next.filter((m) => before.has(m.id) && before.get(m.id) !== m);
  if (changed.length === 0) return { success: true };

  const coreRows: MuridRecord[] = [];
  const dailyRows: Record<string, unknown>[] = [];
  const presensiRows: Record<string, unknown>[] = [];
  const nilaiRows: Record<string, unknown>[] = [];
  const portoRows: Record<string, unknown>[] = [];
  const prestasiRows: Record<string, unknown>[] = [];
  const today = witaDateKey();

  changed.forEach((m) => {
    const o = before.get(m.id)! as any;
    const n = m as any;
    const coreChanged = !sameJson(muridRecordToRow(o), muridRecordToRow(m));
    if (coreChanged) coreRows.push(m);

    const validationChanged = !!o.homeHabitsValidated !== !!n.homeHabitsValidated;
    if (coreChanged || validationChanged || (o.homeNote || '') !== (n.homeNote || '')) {
      const row: Record<string, unknown> = {
        murid_id: m.id,
        date: today,
        wake_up_time: m.wakeUpTime,
        bed_time: m.bedTime,
        habits: m.habits || {},
        prayers: m.prayers || {},
        notes: n.homeNote || null,
        updated_at: now().toISOString(),
      };
      if (validationChanged) {
        row.divalidasi = !!n.homeHabitsValidated;
        row.divalidasi_pada = n.homeHabitsValidated ? now().toISOString() : null;
      }
      dailyRows.push(row);
    }

    changedItems(o.attendance, n.attendance, 'id').forEach((a) =>
      presensiRows.push({ murid_id: m.id, tanggal: toDateKey(a), status: a.status, keterangan: a.note || null })
    );
    changedItems(flattenTasks(o.academics), flattenTasks(n.academics), 'taskId').forEach((t) =>
      nilaiRows.push({ id: uuidOrNew(t.taskId), murid_id: m.id, mapel: t.mapel, nama_tugas: t.taskName, nilai: Number(t.score) })
    );
    changedItems(o.portfolios, n.portfolios, 'id').forEach((p) =>
      portoRows.push({
        id: uuidOrNew(p.id),
        murid_id: m.id,
        judul: p.title,
        kategori: p.category || 'Lainnya',
        tanggal: toDateKey(p),
        deskripsi: p.description || '-',
        umpan_balik_guru: p.feedback || null,
      })
    );
    changedItems(o.achievements, n.achievements, 'id').forEach((a) =>
      prestasiRows.push({
        id: uuidOrNew(a.id),
        murid_id: m.id,
        judul: a.title,
        tingkat: PRESTASI_TINGKAT.includes(a.category) ? a.category : 'Sekolah',
        tanggal: toDateKey(a),
        deskripsi: a.description || '-',
      })
    );
  });

  const errors: string[] = [];
  if (coreRows.length) {
    const res = await upsertMuridList(coreRows);
    if (!res.success) errors.push(`murid: ${res.message}`);
  }

  if (dailyRows.length || presensiRows.length || nilaiRows.length || portoRows.length || prestasiRows.length) {
    try {
      await apiRequest('/student-records/sync', {
        method: 'POST',
        body: JSON.stringify({
          daily_habits: dailyRows,
          presensi: presensiRows,
          nilai_akademik: nilaiRows,
          portofolio: portoRows,
          prestasi: prestasiRows,
        }),
      });
    } catch (err) {
      errors.push(err instanceof Error ? err.message : String(err));
    }
  }

  return errors.length ? { success: false, message: errors.join('; ') } : { success: true };
}

// ==============================================================================
// SESI SUPERVISI — satu baris per guru per semester (teacher_id + semester unik)
// ==============================================================================

export const currentSupervisionSemester = () => {
  const { semester, tahunAjaran } = getAcademicPeriod();
  return `${semester} ${tahunAjaran}`;
};

const KESIMPULAN = ['Sangat Baik', 'Baik', 'Baik dengan Penguatan', 'Memerlukan Pendampingan Intensif'];

function sessionToRow(teacherId: string, s: SupervisionSession) {
  return {
    teacher_id: teacherId,
    semester: currentSupervisionSemester(),
    status: s.status,
    mapel: s.mapel || null,
    kelas: s.kelas || null,
    topik: s.topik || null,
    tujuan: s.tujuan || null,
    tanggal: s.tanggal && DATE_KEY_RE.test(s.tanggal) ? s.tanggal : null,
    jam: s.jam || null,
    lokasi: s.lokasi || null,
    supervisor: s.supervisor || null,
    catatan_awal: s.catatanAwal || null,
    rpp_file_name: s.rppFileName || null,
    rpp_file_size: s.rppFileSize || null,
    rpp_upload_date: s.rppUploadDate || null,
    rpp_url: s.rppUrl || null,
    rpp_status: s.rppStatus || 'BELUM_DIPERIKSA',
    scores17: s.scores17 || {},
    comments17: s.comments17 || {},
    aspect_status14: s.aspectStatus14 || {},
    aspect_feedback14: s.aspectFeedback14 || {},
    kelebihan15: s.kelebihan15 || null,
    kekurangan16: s.kekurangan16 || null,
    rekomendasi17: s.rekomendasi17 || null,
    obs_timer_seconds: Math.round(s.obsTimerSeconds || 0),
    obs_notes: s.obsNotes || null,
    reflection1: s.reflection1 || null,
    reflection2: s.reflection2 || null,
    reflection3: s.reflection3 || null,
    reflection4: s.reflection4 || null,
    reflection5: s.reflection5 || null,
    reflection6: s.reflection6 || null,
    penguatan_ks: s.penguatanKS || null,
    catatan_khusus_ks: s.catatanKhususKS || null,
    rekomendasi_ks: s.rekomendasiKS || null,
    tindak_lanjut_ks: s.tindakLanjutKS || 'TIDAK_ADA_TINDAK_LANJUT',
    scores22: s.scores22 || {},
    comments22: s.comments22 || {},
    apresiasi_obs: s.apresiasiObs || null,
    temuan_obs: s.temuanObs || null,
    kesimpulan_obs: s.kesimpulanObs && KESIMPULAN.includes(s.kesimpulanObs) ? s.kesimpulanObs : null,
    komitmen_guru: s.komitmenGuruNew || null,
  };
}

function rowToSession(r: any): SupervisionSession {
  return {
    status: r.status,
    mapel: r.mapel || '',
    kelas: r.kelas || '',
    topik: r.topik || '',
    tujuan: r.tujuan || '',
    tanggal: r.tanggal || '',
    jam: r.jam || '',
    lokasi: r.lokasi || '',
    supervisor: r.supervisor || '',
    catatanAwal: r.catatan_awal || '',
    rppFileName: r.rpp_file_name || '',
    rppFileSize: r.rpp_file_size || '',
    rppUploadDate: r.rpp_upload_date || '',
    ...(r.rpp_url ? { rppUrl: r.rpp_url } : {}),
    rppStatus: r.rpp_status || 'BELUM_DIPERIKSA',
    scores17: r.scores17 || {},
    comments17: r.comments17 || {},
    aspectStatus14: r.aspect_status14 || {},
    aspectFeedback14: r.aspect_feedback14 || {},
    kelebihan15: r.kelebihan15 || '',
    kekurangan16: r.kekurangan16 || '',
    rekomendasi17: r.rekomendasi17 || '',
    obsTimerSeconds: r.obs_timer_seconds || 0,
    obsNotes: r.obs_notes || '',
    reflection1: r.reflection1 || '',
    reflection2: r.reflection2 || '',
    reflection3: r.reflection3 || '',
    reflection4: r.reflection4 || '',
    reflection5: r.reflection5 || '',
    reflection6: r.reflection6 || '',
    penguatanKS: r.penguatan_ks || '',
    catatanKhususKS: r.catatan_khusus_ks || '',
    rekomendasiKS: r.rekomendasi_ks || '',
    tindakLanjutKS: r.tindak_lanjut_ks || 'TIDAK_ADA_TINDAK_LANJUT',
    scores22: r.scores22 || {},
    comments22: r.comments22 || {},
    apresiasiObs: r.apresiasi_obs || '',
    temuanObs: r.temuan_obs || '',
    ...(r.kesimpulan_obs ? { kesimpulanObs: r.kesimpulan_obs } : {}),
    komitmenGuruNew: r.komitmen_guru || '',
  } as SupervisionSession;
}

export async function getSupervisionSessions(): Promise<Record<string, SupervisionSession> | null> {
  try {
    const semester = encodeURIComponent(currentSupervisionSemester());
    const res = await apiRequest<{ data: any[] }>(`/supervision-sessions?semester=${semester}`, { method: 'GET' });
    return Object.fromEntries((res?.data || []).map((r) => [r.teacher_id, rowToSession(r)]));
  } catch (err) {
    console.warn('getSupervisionSessions:', err instanceof Error ? err.message : err);
    return null;
  }
}

const SESSION_FIELD_COLUMN: Partial<Record<keyof SupervisionSession, string>> = {
  status: 'status', mapel: 'mapel', kelas: 'kelas', topik: 'topik', tujuan: 'tujuan',
  tanggal: 'tanggal', jam: 'jam', lokasi: 'lokasi', supervisor: 'supervisor', catatanAwal: 'catatan_awal',
  rppFileName: 'rpp_file_name', rppFileSize: 'rpp_file_size', rppUploadDate: 'rpp_upload_date',
  rppUrl: 'rpp_url', rppStatus: 'rpp_status',
  scores17: 'scores17', comments17: 'comments17', aspectStatus14: 'aspect_status14',
  aspectFeedback14: 'aspect_feedback14', kelebihan15: 'kelebihan15', kekurangan16: 'kekurangan16',
  rekomendasi17: 'rekomendasi17', obsTimerSeconds: 'obs_timer_seconds', obsNotes: 'obs_notes',
  reflection1: 'reflection1', reflection2: 'reflection2', reflection3: 'reflection3',
  reflection4: 'reflection4', reflection5: 'reflection5', reflection6: 'reflection6',
  penguatanKS: 'penguatan_ks', catatanKhususKS: 'catatan_khusus_ks', rekomendasiKS: 'rekomendasi_ks',
  tindakLanjutKS: 'tindak_lanjut_ks', scores22: 'scores22', comments22: 'comments22',
  apresiasiObs: 'apresiasi_obs', temuanObs: 'temuan_obs', kesimpulanObs: 'kesimpulan_obs',
  komitmenGuruNew: 'komitmen_guru',
};

export async function upsertSupervisionSession(
  teacherId: string,
  session: SupervisionSession,
  fields?: (keyof SupervisionSession)[]
): Promise<SupabaseWriteResult> {
  const full = sessionToRow(teacherId, session) as Record<string, unknown>;
  let row = full;
  if (fields) {
    row = { teacher_id: full.teacher_id, semester: full.semester };
    fields.forEach((f) => {
      const col = SESSION_FIELD_COLUMN[f];
      if (col) row[col] = full[col];
    });
  }
  try {
    await apiRequest('/supervision-sessions/upsert', {
      method: 'POST',
      body: JSON.stringify({ row }),
    });
    return { success: true };
  } catch (err) {
    return { success: false, message: err instanceof Error ? err.message : String(err) };
  }
}

// ==============================================================================
// RIWAYAT JURNAL 7 KAIH PER HARI (Kalender orang tua)
// ==============================================================================

export interface DailyHabitEntry {
  habits: Record<number, boolean>;
  prayers: Partial<PrayerTimesChecklist>;
  wakeUpTime: string;
  bedTime: string;
  notes: string;
}

export async function getDailyHabitLogs(
  muridId: string,
  fromKey: string,
  toKey: string
): Promise<Record<string, DailyHabitEntry>> {
  try {
    const params = new URLSearchParams({
      murid_id: muridId,
      from: fromKey,
      to: toKey,
    });
    const res = await apiRequest<{ data: any[] }>(`/daily-habits?${params.toString()}`, { method: 'GET' });
    return Object.fromEntries(
      (res?.data || []).map((r) => [
        r.date,
        {
          habits: r.habits || {},
          prayers: r.prayers || {},
          wakeUpTime: r.wake_up_time || '05:00',
          bedTime: r.bed_time || '21:00',
          notes: r.notes || '',
        },
      ])
    );
  } catch (err) {
    console.warn('getDailyHabitLogs:', err instanceof Error ? err.message : err);
    return {};
  }
}

export async function saveDailyHabitLog(muridId: string, dateKey: string, entry: DailyHabitEntry): Promise<SupabaseWriteResult> {
  try {
    await apiRequest('/daily-habits/upsert', {
      method: 'POST',
      body: JSON.stringify({
        row: {
          murid_id: muridId,
          date: dateKey,
          habits: entry.habits,
          prayers: entry.prayers,
          wake_up_time: entry.wakeUpTime,
          bed_time: entry.bedTime,
          notes: entry.notes || null,
          divalidasi: false,
          divalidasi_pada: null,
        },
      }),
    });
    return { success: true };
  } catch (err) {
    return { success: false, message: err instanceof Error ? err.message : String(err) };
  }
}
