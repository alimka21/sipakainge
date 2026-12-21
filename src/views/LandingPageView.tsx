import React from 'react';
import { ScreenId } from '../types';
import { APP_ASSETS, PRINCIPAL_NAME, PRINCIPAL_NIP } from '../data/mockData';
import { PublicNavbar } from '../components/PublicNavbar';
import { SchoolLogo } from '../components/SchoolLogo';
import { witaParts } from '../lib/time';

interface LandingPageViewProps {
  onNavigate: (screen: ScreenId) => void;
  principalPhotoUrl?: string;
  totalMurid?: number;
  totalGuru?: number;
  principalName?: string;
}

const SectionHeading: React.FC<{
  eyebrow: string;
  title: string;
  children?: React.ReactNode;
  center?: boolean;
  dark?: boolean;
}> = ({ eyebrow, title, children, center = false, dark = false }) => (
  <div className={center ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
    <p
      className={`text-xs font-bold uppercase tracking-[0.2em] ${
        dark ? 'text-gold-300' : 'text-brand-700'
      }`}
    >
      {eyebrow}
    </p>
    <h2
      className={`mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl ${
        dark ? 'text-white' : 'text-brand-950'
      }`}
    >
      {title}
    </h2>
    {children && (
      <p className={`mt-3 text-base leading-relaxed ${dark ? 'text-brand-100/80' : 'text-slate-600'}`}>
        {children}
      </p>
    )}
  </div>
);

const HABITS_SHOWCASE = [
  {
    no: '01',
    title: 'Bangun Pagi',
    desc: 'Menyiapkan hari dengan segar dan mandiri menata tempat tidur sebelum pukul 05.30 WITA.',
    icon: 'wb_sunny',
  },
  {
    no: '02',
    title: 'Taat Beribadah',
    desc: 'Menjalankan sholat 5 waktu, dhuha, tadarus, dan doa harian secara khusyuk dan konsisten.',
    icon: 'volunteer_activism',
  },
  {
    no: '03',
    title: 'Berolahraga',
    desc: 'Aktivitas fisik teratur minimal 20 menit seperti senam, jalan cepat, atau permainan aktif.',
    icon: 'directions_run',
  },
  {
    no: '04',
    title: 'Makan Sehat & Bergizi',
    desc: 'Membiasakan sarapan bergizi, membawa bekal sehat, dan mencukupi kebutuhan air putih.',
    icon: 'restaurant',
  },
  {
    no: '05',
    title: 'Gemar Belajar & Membaca',
    desc: 'Membaca 15 menit buku non-pelajaran setiap hari dan menumbuhkan rasa ingin tahu.',
    icon: 'menu_book',
  },
  {
    no: '06',
    title: 'Bermasyarakat & Bantu Orang Tua',
    desc: 'Ringan tangan membantu di rumah, peduli lingkungan, serta santun dalam bertutur.',
    icon: 'handshake',
  },
  {
    no: '07',
    title: 'Tidur Cepat & Istirahat Cukup',
    desc: 'Tidur sebelum pukul 21.00 WITA dan bebas gawai 1 jam sebelum waktu istirahat malam.',
    icon: 'bedtime',
  },
];

const SUPERVISION_STEPS = [
  {
    step: '01',
    title: 'Pra-Observasi & Jadwal',
    desc: 'Guru mengajukan rencana pembelajaran, fokus supervisi, dan menyepakati jadwal secara dialogis.',
    icon: 'calendar_month',
  },
  {
    step: '02',
    title: 'Telaah Perangkat Ajar',
    desc: 'Unggah RPP/Modul Ajar untuk ditelaah berdasarkan 17 aspek instrumen standar Kurikulum Merdeka.',
    icon: 'description',
  },
  {
    step: '03',
    title: 'Observasi Pembelajaran',
    desc: 'Pengamatan kelas berbasis 22 aspek rubrik terbuka yang objektif tanpa penghakiman.',
    icon: 'visibility',
  },
  {
    step: '04',
    title: 'Refleksi Mandiri Guru',
    desc: 'Guru menuliskan refleksi praktik mengajar, kekuatan kelas, serta komitmen perbaikan.',
    icon: 'psychology',
  },
  {
    step: '05',
    title: 'Penguatan & Tindak Lanjut',
    desc: 'Kepala sekolah memberikan apresiasi, penguatan pedagogik, dan rencana pendampingan berkelanjutan.',
    icon: 'workspace_premium',
  },
];

export const LandingPageView: React.FC<LandingPageViewProps> = ({
  onNavigate,
  principalPhotoUrl,
  totalMurid = 0,
  totalGuru = 0,
  principalName = PRINCIPAL_NAME,
}) => {
  const yearNow = witaParts().year;

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-700 antialiased selection:bg-gold-300 selection:text-brand-950">
      <PublicNavbar currentScreen="landing" onNavigate={onNavigate} />

      <main className="flex-1">
        {/* ============ HERO (adaptasi websekolah-lite) ============ */}
        <section id="beranda" className="relative isolate overflow-hidden bg-brand-950 text-white">
          <div className="absolute inset-0 -z-10 bg-gradient-to-br from-brand-700 via-brand-900 to-brand-950" />
          <div className="bg-kawung absolute inset-0 -z-10 text-white opacity-[0.05]" />
          <div className="absolute -right-32 -top-40 -z-10 h-[34rem] w-[34rem] rounded-full bg-brand-300/20 blur-3xl" />
          <div className="absolute -bottom-48 -left-24 -z-10 h-96 w-96 rounded-full bg-gold-400/15 blur-3xl" />

          <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 pb-32 pt-14 lg:grid-cols-12 lg:pb-40 lg:pt-20">
            {/* Kolom Kiri */}
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-medium text-white backdrop-blur sm:text-sm">
                <span className="material-symbols-outlined text-lg text-gold-400">verified</span>
                UPT SPF SD Negeri Percontohan PAM • Akreditasi A Unggul
              </p>

              <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-balance sm:text-5xl lg:text-[3.5rem]">
                SIPAKAINGE
              </h1>
              <p className="mt-3 font-display text-xl font-bold text-gold-300 sm:text-2xl">
                Supervisi Klinis Reflektif &amp; Pembiasaan 7 KAIH
              </p>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-brand-100/90 sm:text-lg">
                Ekosistem digital terpadu untuk mendampingi pertumbuhan profesional guru tanpa penghakiman, memantau{' '}
                <strong className="font-semibold text-white">7 Kebiasaan Anak Indonesia Hebat</strong>, serta
                menghubungkan sekolah dan orang tua dalam satu ruang kerja.
              </p>

              <div className="mt-9 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('login')}
                  className="inline-flex items-center gap-2 rounded-full bg-gold-400 px-6 py-3 text-sm font-bold text-brand-950 shadow-lg shadow-gold-500/25 transition hover:bg-gold-300 sm:text-base"
                >
                  <span className="material-symbols-outlined text-lg">lock_open</span>
                  Masuk Ruang Kerja
                </button>
                <a
                  href="#sambutan"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10 sm:text-base"
                >
                  Kenali Filosofi Kami
                  <span className="material-symbols-outlined text-lg">arrow_downward</span>
                </a>
              </div>
            </div>

            {/* Kolom Kanan: Kartu Identitas Sekolah (Glassmorphic) */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md rounded-[2rem] border border-white/10 bg-white/[0.07] p-8 shadow-2xl backdrop-blur">
                <div className="absolute -top-px left-12 right-12 h-px bg-gradient-to-r from-transparent via-gold-400 to-transparent" />
                <div className="mx-auto grid h-36 w-36 place-items-center rounded-full bg-white p-3 shadow-xl ring-8 ring-white/10">
                  <SchoolLogo className="h-full w-full" />
                </div>
                <p className="mt-6 text-center text-xs font-semibold uppercase tracking-[0.25em] text-gold-300">
                  Identitas &amp; Ekosistem
                </p>
                <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
                  <div>
                    <dt className="text-brand-200/75">Akreditasi</dt>
                    <dd className="mt-0.5 font-semibold text-white">A (Unggul)</dd>
                  </div>
                  <div>
                    <dt className="text-brand-200/75">Jenjang</dt>
                    <dd className="mt-0.5 font-semibold text-white">Sekolah Dasar</dd>
                  </div>
                  <div>
                    <dt className="text-brand-200/75">Pendidik Aktif</dt>
                    <dd className="mt-0.5 font-semibold text-white tabular-nums">
                      {totalGuru > 0 ? `${totalGuru} Guru` : 'Terintegrasi'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-brand-200/75">Peserta Didik</dt>
                    <dd className="mt-0.5 font-semibold text-white tabular-nums">
                      {totalMurid > 0 ? `${totalMurid} Murid` : 'Terintegrasi'}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-brand-200/75">Wilayah</dt>
                    <dd className="mt-0.5 font-semibold text-white">Kota Makassar, Sulawesi Selatan</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-brand-200/75">Kepala Sekolah</dt>
                    <dd className="mt-0.5 font-semibold text-white">{principalName}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </section>

        {/* ============ AKSES CEPAT (Floating Bar -mt-16) ============ */}
        <section className="relative z-10 mx-auto -mt-16 max-w-7xl px-6">
          <div className="grid gap-3 rounded-3xl bg-white p-3 shadow-xl shadow-brand-950/10 ring-1 ring-slate-200/70 sm:grid-cols-2 lg:grid-cols-4">
            <button
              type="button"
              onClick={() => onNavigate('student_dashboard')}
              className="group flex items-center gap-4 rounded-2xl p-4 text-left transition hover:bg-brand-50"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700 transition group-hover:bg-brand-700 group-hover:text-white">
                <span className="material-symbols-outlined text-2xl">diversity_1</span>
              </span>
              <span>
                <span className="block font-display font-bold text-brand-950">Rekap 7 KAIH Murid</span>
                <span className="block text-xs text-slate-500">Harian, sholat &amp; kebiasaan</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('teacher_dashboard')}
              className="group flex items-center gap-4 rounded-2xl p-4 text-left transition hover:bg-brand-50"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700 transition group-hover:bg-brand-700 group-hover:text-white">
                <span className="material-symbols-outlined text-2xl">school</span>
              </span>
              <span>
                <span className="block font-display font-bold text-brand-950">Rekap Supervisi Guru</span>
                <span className="block text-xs text-slate-500">Siklus klinis per semester</span>
              </span>
            </button>

            <a
              href="#7-kebiasaan"
              className="group flex items-center gap-4 rounded-2xl p-4 text-left transition hover:bg-brand-50"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700 transition group-hover:bg-brand-700 group-hover:text-white">
                <span className="material-symbols-outlined text-2xl">auto_awesome</span>
              </span>
              <span>
                <span className="block font-display font-bold text-brand-950">Program 7 KAIH</span>
                <span className="block text-xs text-slate-500">Karakter anak Indonesia hebat</span>
              </span>
            </a>

            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="group flex items-center gap-4 rounded-2xl p-4 text-left transition hover:bg-brand-50"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-amber-50 text-gold-500 transition group-hover:bg-gold-400 group-hover:text-brand-950">
                <span className="material-symbols-outlined text-2xl">admin_panel_settings</span>
              </span>
              <span>
                <span className="block font-display font-bold text-brand-950">Ruang Kerja Portal</span>
                <span className="block text-xs text-slate-500">Kepsek, Guru &amp; Orang Tua</span>
              </span>
            </button>
          </div>
        </section>

        {/* ============ SAMBUTAN KEPALA SEKOLAH ============ */}
        <section id="sambutan" className="mx-auto max-w-7xl px-6 py-24">
          <div className="grid items-center gap-14 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-sm">
                <div className="absolute -left-4 -top-4 h-full w-full rounded-[2rem] bg-gold-400" />
                <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-700 to-brand-950 shadow-xl">
                  <img
                    src={principalPhotoUrl || APP_ASSETS.principalPhoto}
                    alt={`Foto ${principalName}`}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand-950/90 via-brand-950/40 to-transparent px-5 pb-5 pt-14">
                    <p className="font-display text-lg font-bold text-white">{principalName}</p>
                    <p className="text-sm text-gold-300">Kepala UPT SPF SDN Percontohan PAM</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <SectionHeading eyebrow="Sambutan Kepala Sekolah" title="Bertumbuh Bersama dalam Semangat Sipakainge" />
              <div className="mt-6">
                <span className="block h-11 font-display text-7xl leading-none text-gold-400" aria-hidden="true">
                  “
                </span>
                <p className="text-base leading-relaxed text-slate-600 sm:text-lg">
                  Sipakainge, Sipakalebbi, Sipakatau. Supervisi bukanlah arena mencari dan menghakimi kekurangan guru,
                  melainkan ruang mulia untuk saling mengingatkan dalam kebaikan dan bertumbuh bersama demi kebahagiaan
                  belajar setiap anak kita.
                </p>
                <p className="mt-4 text-base leading-relaxed text-slate-600">
                  Melalui platform SIPAKAINGE, kami menyatukan pendampingan pedagogik guru dan pembiasaan harian 7
                  Kebiasaan Anak Indonesia Hebat bersama orang tua secara transparan, hangat, dan bermakna.
                </p>
              </div>
              <div className="mt-8 flex items-center gap-4 border-t border-slate-200 pt-6">
                <span className="h-10 w-1 rounded-full bg-gold-400" />
                <div>
                  <p className="font-display font-bold text-brand-950">{principalName}</p>
                  <p className="text-sm text-slate-500">NIP {PRINCIPAL_NIP}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============ FILOSOFI KEARIFAN LOKAL (Kartu Bernomor) ============ */}
        <section id="filosofi" className="mx-auto max-w-7xl px-6 pb-24">
          <SectionHeading eyebrow="Akar Kearifan Lokal" title="Falsafah Budaya Bugis-Makassar" center>
            SIPAKAINGE memadukan tiga nilai luhur kearifan lokal ke dalam supervisi klinis modern dan pembentukan
            karakter murid.
          </SectionHeading>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {[
              {
                no: '01',
                title: 'SIPAKAINGE',
                subtitle: 'Saling Mengingatkan dalam Kebaikan',
                desc: 'Supervisi dijalankan dengan semangat saling asah: mengingatkan komitmen pedagogik dan refleksi pembelajaran tanpa memojokkan guru.',
                icon: 'notifications_active',
              },
              {
                no: '02',
                title: 'SIPAKALEBBI',
                subtitle: 'Saling Menghargai & Memuliakan',
                desc: 'Menghargai keunikan gaya mengajar setiap pendidik, merayakan progres sekecil apa pun dari murid, dan memuliakan profesi guru.',
                icon: 'military_tech',
              },
              {
                no: '03',
                title: 'SIPAKATAU',
                subtitle: 'Memanusiakan Manusia',
                desc: 'Melihat setiap anak didik sebagai pribadi utuh dengan potensi unik, membangun kelas yang ramah anak, inklusif, dan aman secara emosional.',
                icon: 'diversity_3',
              },
            ].map((item) => (
              <article
                key={item.no}
                className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8 transition hover:-translate-y-1 hover:border-brand-200 hover:shadow-xl hover:shadow-brand-950/5"
              >
                <span className="absolute right-6 top-4 font-display text-6xl font-extrabold text-slate-100 transition group-hover:text-brand-50">
                  {item.no}
                </span>
                <span className="relative grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 text-white shadow-lg shadow-brand-700/25">
                  <span className="material-symbols-outlined text-2xl">{item.icon}</span>
                </span>
                <h3 className="relative mt-6 font-display text-xl font-bold text-brand-950">{item.title}</h3>
                <p className="relative mt-1 text-sm font-semibold text-brand-700">{item.subtitle}</p>
                <p className="relative mt-3 text-sm leading-relaxed text-slate-600">{item.desc}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ============ 7 KEBIASAAN ANAK INDONESIA HEBAT ============ */}
        <section id="7-kebiasaan" className="relative overflow-hidden bg-slate-50 py-24">
          <div className="bg-kawung pointer-events-none absolute inset-0 text-brand-700 opacity-[0.035]" />
          <div className="relative mx-auto max-w-7xl px-6">
            <SectionHeading eyebrow="Pembiasaan Karakter" title="7 Kebiasaan Anak Indonesia Hebat (7 KAIH)" center>
              Sinergi rumah dan sekolah untuk menumbuhkan rutinitas positif murid mulai dari fajar hingga istirahat
              malam.
            </SectionHeading>

            <div className="mt-14 grid gap-6 lg:grid-cols-5">
              {/* Kartu Kiri Highlight (seperti kartu Visi di websekolah-lite) */}
              <div className="relative overflow-hidden rounded-3xl bg-brand-700 p-8 text-white sm:p-10 lg:col-span-2">
                <div className="bg-kawung absolute inset-0 text-white opacity-10" />
                <div className="relative flex h-full flex-col justify-between gap-8">
                  <div>
                    <span className="grid h-12 w-12 place-items-center rounded-xl bg-gold-400 text-brand-950">
                      <span className="material-symbols-outlined text-2xl">auto_awesome</span>
                    </span>
                    <h3 className="mt-6 font-display text-xs font-bold uppercase tracking-[0.2em] text-gold-300">
                      Sinergi Tri Sentra
                    </h3>
                    <p className="mt-3 font-display text-2xl font-bold leading-snug">
                      Orang tua mencatat di rumah, wali kelas memvalidasi di sekolah.
                    </p>
                    <p className="mt-4 text-sm leading-relaxed text-brand-100/90">
                      Setiap murid memiliki rekap harian 7 KAIH, ibadah 5 waktu, jam bangun &amp; tidur, serta
                      portofolio perkembangan yang bisa dipantau kapan saja.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate('student_dashboard')}
                    className="inline-flex w-fit items-center gap-2 rounded-full bg-gold-400 px-5 py-2.5 text-sm font-bold text-brand-950 shadow-md transition hover:bg-gold-300"
                  >
                    Buka Rekap 7 KAIH
                    <span className="material-symbols-outlined text-base">arrow_forward</span>
                  </button>
                </div>
              </div>

              {/* Daftar 7 Kebiasaan (seperti kartu Misi di websekolah-lite) */}
              <div className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-slate-200 sm:p-10 lg:col-span-3">
                <h3 className="font-display text-xs font-bold uppercase tracking-[0.2em] text-brand-700">
                  Tujuh Kebiasaan Utama
                </h3>
                <ol className="mt-6 space-y-4">
                  {HABITS_SHOWCASE.map((h) => (
                    <li key={h.no} className="flex items-start gap-4">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-50 font-display text-xs font-bold text-brand-700 ring-1 ring-brand-100">
                        {h.no}
                      </span>
                      <div className="min-w-0">
                        <p className="font-display text-sm font-bold text-brand-950 sm:text-base">{h.title}</p>
                        <p className="mt-0.5 text-sm leading-relaxed text-slate-600">{h.desc}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>

        {/* ============ ALUR SUPERVISI KLINIS (Dark Showcase Band) ============ */}
        <section id="alur-supervisi" className="relative overflow-hidden bg-brand-950 py-24 text-white">
          <div className="bg-kawung pointer-events-none absolute inset-0 text-white opacity-[0.04]" />
          <div className="relative mx-auto max-w-7xl px-6">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionHeading
                eyebrow="Siklus Pendampingan Guru"
                title="5 Tahap Supervisi Klinis Terukur"
                dark
              >
                Dilaksanakan 1 kali per semester secara kolaboratif, terstruktur, dan terdokumentasi rapi.
              </SectionHeading>
              <button
                type="button"
                onClick={() => onNavigate('teacher_dashboard')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold-300 transition hover:text-gold-400"
              >
                Lihat Rekap Supervisi Guru
                <span className="material-symbols-outlined text-base">arrow_forward</span>
              </button>
            </div>

            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {SUPERVISION_STEPS.map((s) => (
                <div
                  key={s.step}
                  className="group relative flex flex-col justify-between rounded-3xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur transition hover:border-gold-400/40 hover:bg-white/[0.1]"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="grid h-11 w-11 place-items-center rounded-xl bg-gold-400/15 text-gold-300">
                        <span className="material-symbols-outlined text-2xl">{s.icon}</span>
                      </span>
                      <span className="font-display text-2xl font-extrabold text-white/20">{s.step}</span>
                    </div>
                    <h3 className="mt-5 font-display text-base font-bold text-white">{s.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-brand-100/80">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ============ AJAKAN / CTA BANNER ============ */}
        <section className="mx-auto max-w-7xl px-6 py-20">
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-700 to-brand-950 px-8 py-12 text-white sm:px-14">
            <div className="bg-kawung absolute inset-0 text-white opacity-[0.07]" />
            <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-gold-400/25 blur-3xl" />
            <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-300">Portal Terpadu</p>
                <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Mulai Kelola Supervisi &amp; Pembiasaan 7 KAIH
                </h2>
                <p className="mt-3 text-base text-brand-100/90 sm:text-lg">
                  Masuk sesuai peran Anda — Kepala Sekolah, Guru/Wali Kelas, atau Orang Tua Murid — menggunakan NIP,
                  username, atau NISN Ananda.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('login')}
                  className="inline-flex items-center gap-2 rounded-full bg-gold-400 px-6 py-3 text-sm font-bold text-brand-950 shadow-lg shadow-gold-500/25 transition hover:bg-gold-300"
                >
                  <span className="material-symbols-outlined text-lg">lock_open</span>
                  Masuk Ruang Kerja
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('student_dashboard')}
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Lihat Rekap 7 KAIH
                  <span className="material-symbols-outlined text-lg">arrow_forward</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ============ FOOTER (adaptasi websekolah-lite) ============ */}
      <footer className="relative overflow-hidden bg-brand-950 text-brand-100/80">
        <div className="bg-kawung pointer-events-none absolute inset-0 text-white opacity-[0.03]" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3">
              <SchoolLogo className="h-12 w-12 shrink-0 rounded-full bg-white p-0.5" />
              <div>
                <p className="font-display text-lg font-extrabold text-white">SIPAKAINGE</p>
                <p className="text-xs text-brand-100/70">UPT SPF SD Negeri Percontohan PAM Makassar</p>
              </div>
            </div>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-brand-100/75">
              Ekosistem digital supervisi klinis reflektif dan pemantauan 7 Kebiasaan Anak Indonesia Hebat berbasis
              kearifan lokal Bugis-Makassar.
            </p>
          </div>

          <div>
            <p className="font-display text-xs font-bold uppercase tracking-wider text-white">Jelajahi</p>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <a href="#beranda" className="transition hover:text-gold-300">
                  Beranda
                </a>
              </li>
              <li>
                <a href="#sambutan" className="transition hover:text-gold-300">
                  Sambutan Kepala Sekolah
                </a>
              </li>
              <li>
                <a href="#filosofi" className="transition hover:text-gold-300">
                  Filosofi &amp; Kearifan Lokal
                </a>
              </li>
              <li>
                <a href="#7-kebiasaan" className="transition hover:text-gold-300">
                  7 Kebiasaan (7 KAIH)
                </a>
              </li>
              <li>
                <a href="#alur-supervisi" className="transition hover:text-gold-300">
                  Alur Supervisi Klinis
                </a>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-display text-xs font-bold uppercase tracking-wider text-white">Layanan Portal</p>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('student_dashboard')}
                  className="transition hover:text-gold-300"
                >
                  Rekap 7 KAIH Murid
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('teacher_dashboard')}
                  className="transition hover:text-gold-300"
                >
                  Rekap Supervisi Guru
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('login')}
                  className="transition hover:text-gold-300"
                >
                  Masuk Ruang Kerja
                </button>
              </li>
            </ul>
            <p className="mt-6 flex items-start gap-2 text-xs text-brand-100/70">
              <span className="material-symbols-outlined mt-0.5 text-base text-gold-400">location_on</span>
              UPT SPF SD Negeri Percontohan PAM, Kota Makassar, Sulawesi Selatan
            </p>
          </div>
        </div>

        <div className="relative border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-6 py-5 text-xs sm:flex-row">
            <p>&copy; {yearNow} UPT SPF SD Negeri Percontohan PAM. Hak cipta dilindungi.</p>
            <p className="text-brand-100/55">SIPAKAINGE • Saling Mengingatkan dalam Kebaikan</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
