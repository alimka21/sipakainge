import React, { useState } from 'react';
import { ScreenId } from '../types';
import { SchoolLogo } from './SchoolLogo';

interface PublicNavbarProps {
  currentScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
}

export const PublicNavbar: React.FC<PublicNavbarProps> = ({ currentScreen, onNavigate }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (target: ScreenId, hash?: string) => {
    setMobileMenuOpen(false);
    if (currentScreen !== target) {
      onNavigate(target);
      if (hash) {
        setTimeout(() => {
          const el = document.querySelector(hash);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 160);
      }
    } else if (hash) {
      const el = document.querySelector(hash);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navLinkClass = (active: boolean) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${
      active
        ? 'bg-brand-50 text-brand-700 font-semibold'
        : 'text-slate-700 hover:bg-brand-50 hover:text-brand-700'
    }`;

  return (
    <div className="sticky top-0 z-50 w-full">
      {/* Bilah informasi atas (diadaptasi dari websekolah-lite) */}
      <div className="hidden bg-brand-950 text-xs text-brand-100/80 md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-2">
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-1.5">
              <span className="material-symbols-outlined text-sm text-gold-400">verified</span>
              Akreditasi A Unggul • Model Percontohan Kota Makassar
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="material-symbols-outlined text-sm text-gold-400">location_on</span>
              Makassar, Sulawesi Selatan
            </span>
          </div>
          <button
            onClick={() => onNavigate('login')}
            className="font-medium text-brand-100/90 transition hover:text-gold-300"
          >
            Masuk Staf, Guru &amp; Orang Tua &rarr;
          </button>
        </div>
      </div>

      {/* Header utama sticky */}
      <header className="border-b border-slate-200/70 bg-white/90 backdrop-blur-xl shadow-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          {/* Identitas Sekolah */}
          <button
            type="button"
            onClick={() => handleNavClick('landing', '#beranda')}
            className="flex min-w-0 items-center gap-3 text-left group"
          >
            <SchoolLogo className="h-11 w-11 shrink-0 rounded-full bg-white p-0.5 shadow-xs ring-1 ring-brand-700/20 transition-transform group-hover:scale-105" />
            <span className="min-w-0">
              <span className="block truncate font-display text-base font-extrabold leading-tight text-brand-950 sm:text-lg">
                SIPAKAINGE
              </span>
              <span className="block truncate text-[11px] font-medium text-slate-500">
                UPT SPF SD Negeri Percontohan PAM
              </span>
            </span>
          </button>

          {/* Navigasi Desktop */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigasi utama">
            <button
              type="button"
              onClick={() => handleNavClick('landing', '#beranda')}
              className={navLinkClass(currentScreen === 'landing')}
            >
              Beranda
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('student_dashboard')}
              className={navLinkClass(currentScreen === 'student_dashboard')}
              title="Rekapan Pembiasaan 7 Kebiasaan Anak Indonesia Hebat (7 KAIH) Murid"
            >
              Rekap 7 KAIH
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('teacher_dashboard')}
              className={navLinkClass(currentScreen === 'teacher_dashboard')}
              title="Rekapan Siklus Supervisi Klinis Guru"
            >
              Rekap Supervisi
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('landing', '#sambutan')}
              className={navLinkClass(false)}
            >
              Sambutan
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('landing', '#filosofi')}
              className={navLinkClass(false)}
            >
              Filosofi
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('landing', '#alur-supervisi')}
              className={navLinkClass(false)}
            >
              Alur Supervisi
            </button>
          </nav>

          {/* Aksi kanan & menu mobile */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-brand-700 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-800 sm:px-5 sm:text-sm"
            >
              <span className="material-symbols-outlined text-base">lock_open</span>
              <span>Masuk Ruang Kerja</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="grid h-10 w-10 place-items-center rounded-lg text-brand-950 transition hover:bg-brand-50 lg:hidden"
              aria-label="Buka menu navigasi"
            >
              <span className="material-symbols-outlined text-2xl">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>

        {/* Drawer Mobile */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-100 bg-white px-4 py-4 shadow-xl lg:hidden">
            <nav className="space-y-1">
              <button
                type="button"
                onClick={() => handleNavClick('landing', '#beranda')}
                className="flex w-full items-center gap-2.5 rounded-xl px-4 py-2.5 text-left text-sm font-medium text-slate-800 hover:bg-brand-50"
              >
                <span className="material-symbols-outlined text-lg text-brand-700">home</span>
                Beranda
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('student_dashboard')}
                className="flex w-full items-center gap-2.5 rounded-xl px-4 py-2.5 text-left text-sm font-medium text-slate-800 hover:bg-brand-50"
              >
                <span className="material-symbols-outlined text-lg text-brand-700">diversity_1</span>
                Rekap 7 KAIH (Murid)
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('teacher_dashboard')}
                className="flex w-full items-center gap-2.5 rounded-xl px-4 py-2.5 text-left text-sm font-medium text-slate-800 hover:bg-brand-50"
              >
                <span className="material-symbols-outlined text-lg text-brand-700">school</span>
                Rekap Supervisi (Guru)
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('landing', '#sambutan')}
                className="flex w-full items-center gap-2.5 rounded-xl px-4 py-2.5 text-left text-sm font-medium text-slate-800 hover:bg-brand-50"
              >
                <span className="material-symbols-outlined text-lg text-brand-700">record_voice_over</span>
                Sambutan Kepala Sekolah
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('landing', '#filosofi')}
                className="flex w-full items-center gap-2.5 rounded-xl px-4 py-2.5 text-left text-sm font-medium text-slate-800 hover:bg-brand-50"
              >
                <span className="material-symbols-outlined text-lg text-brand-700">auto_stories</span>
                Filosofi &amp; 7 KAIH
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('landing', '#alur-supervisi')}
                className="flex w-full items-center gap-2.5 rounded-xl px-4 py-2.5 text-left text-sm font-medium text-slate-800 hover:bg-brand-50"
              >
                <span className="material-symbols-outlined text-lg text-brand-700">route</span>
                Alur Supervisi Klinis
              </button>
            </nav>
            <div className="mt-3 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate('login');
                }}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm"
              >
                <span className="material-symbols-outlined text-base">lock_open</span>
                Masuk Ruang Kerja
              </button>
            </div>
          </div>
        )}
      </header>
    </div>
  );
};
