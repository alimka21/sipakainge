import React from 'react';
import { ScreenId, UserRole } from '../types';
import { SchoolLogo } from './SchoolLogo';

interface AppSidebarProps {
  currentScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  userRole: UserRole;
  onSwitchRole: (role: UserRole) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  guruClass?: string;
}

interface NavItem {
  id: ScreenId;
  label: string;
  icon: string;
  title: string;
  badge?: string;
}

export const AppSidebar: React.FC<AppSidebarProps> = ({
  currentScreen,
  onNavigate,
  userRole,
  isCollapsed,
  onToggleCollapse,
  guruClass,
}) => {
  const guruClassLabel = guruClass || 'Belum Ditugaskan';

  const handleSelect = (screen: ScreenId) => {
    onNavigate(screen);
    // Di layar mobile (<1024px), otomatis tutup drawer setelah memilih menu
    if (typeof window !== 'undefined' && window.innerWidth < 1024 && !isCollapsed) {
      onToggleCollapse();
    }
  };

  const renderNavButton = (item: NavItem) => {
    const active = currentScreen === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleSelect(item.id)}
        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all text-left ${
          active
            ? 'bg-brand-700 text-white shadow-sm ring-1 ring-gold-400/40'
            : 'text-brand-100/80 hover:bg-white/10 hover:text-white'
        } ${isCollapsed ? 'lg:justify-center lg:px-0' : ''}`}
        title={item.title}
      >
        <span
          className={`material-symbols-outlined text-lg shrink-0 ${
            active ? 'text-gold-300' : 'text-brand-200/80'
          }`}
        >
          {item.icon}
        </span>
        <span className={`flex items-center justify-between w-full min-w-0 ${isCollapsed ? 'lg:hidden' : ''}`}>
          <span className="truncate">{item.label}</span>
          {item.badge && (
            <span
              className={`ml-2 shrink-0 rounded-md px-1.5 py-0.5 text-[9px] font-bold ${
                active ? 'bg-gold-400 text-brand-950' : 'bg-white/10 text-gold-300'
              }`}
            >
              {item.badge}
            </span>
          )}
        </span>
      </button>
    );
  };

  const sectionTitle = (label: string) => (
    <p
      className={`px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-brand-300/70 mb-1.5 ${
        isCollapsed ? 'lg:hidden' : ''
      }`}
    >
      {label}
    </p>
  );

  const principalPrimary: NavItem[] = [
    { id: 'supervision_dashboard', label: 'Dashboard', icon: 'dashboard', title: 'Dashboard Kepala Sekolah' },
    { id: 'user_management', label: 'Manajemen Pengguna', icon: 'manage_accounts', title: 'Manajemen Pengguna (Guru & Murid)', badge: 'Admin' },
    { id: 'class_management', label: 'Manajemen Kelas', icon: 'apartment', title: 'Manajemen Kelas / Rombel & Wali Kelas' },
    { id: 'class_habits_input', label: 'Pantau 7 KAIH Kelas', icon: 'fact_check', title: 'Pantau & Verifikasi Isian 7 KAIH Per Kelas', badge: 'Semua' },
    { id: 'observation_form', label: 'Instrumen Observasi', icon: 'assignment', title: 'Instrumen Observasi Kelas Klinis Live' },
    { id: 'parent_dashboard', label: 'Buku Pantau 7 KAIH', icon: 'family_restroom', title: 'Buku Pantau Karakter 7 KAIH' },
    { id: 'parent_calendar', label: 'Kalender Jurnal 7 KAIH', icon: 'calendar_month', title: 'Kalender Jurnal Karakter 7 KAIH' },
    { id: 'parent_portfolio', label: 'Portofolio & Profil Murid', icon: 'badge', title: 'Portofolio & Profil Murid' },
  ];

  const studentDataItems: NavItem[] = [
    { id: 'attendance_input', label: 'Presensi Murid', icon: 'event_available', title: 'Presensi Murid' },
    { id: 'academic_input', label: 'Nilai Akademik Mapel', icon: 'auto_stories', title: 'Input Nilai Akademik Mapel' },
    { id: 'portfolio_input', label: 'Karya & Portofolio', icon: 'photo_library', title: 'Karya & Portofolio Murid' },
    { id: 'award_input', label: 'Prestasi & Apresiasi', icon: 'stars', title: 'Prestasi & Apresiasi Murid' },
  ];

  const guruWaliItems: NavItem[] = [
    { id: 'class_habits_input', label: 'Isian 7 KAIH Kelas', icon: 'fact_check', title: `Isian 7 KAIH ${guruClassLabel}`, badge: guruClassLabel },
    { id: 'parent_dashboard', label: 'Buku Pantau 7 KAIH', icon: 'family_restroom', title: 'Buku Pantau Karakter Murid' },
    { id: 'parent_calendar', label: 'Kalender Jurnal 7 KAIH', icon: 'calendar_month', title: 'Kalender Jurnal Karakter 7 KAIH' },
    { id: 'parent_portfolio', label: 'Portofolio & Profil Murid', icon: 'badge', title: `Portofolio & Capaian Murid ${guruClassLabel}` },
  ];

  const parentItems: NavItem[] = [
    { id: 'parent_dashboard', label: 'Buku Pantau 7 KAIH', icon: 'family_restroom', title: 'Buku Pantau Karakter 7 KAIH Ananda' },
    { id: 'parent_calendar', label: 'Kalender Jurnal 7 KAIH', icon: 'calendar_month', title: 'Kalender Jurnal Karakter Ananda' },
    { id: 'parent_portfolio', label: 'Portofolio & Profil Murid', icon: 'badge', title: 'Portofolio & Capaian Holistik Ananda' },
  ];

  return (
    <>
      {/* Mobile Backdrop saat drawer terbuka (<1024px) */}
      {!isCollapsed && (
        <div
          onClick={onToggleCollapse}
          className="fixed inset-0 z-30 bg-brand-950/60 backdrop-blur-xs lg:hidden"
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed left-0 top-0 bottom-0 z-40 bg-brand-950 text-white border-r border-white/10 transition-all duration-300 flex flex-col justify-between overflow-hidden ${
          isCollapsed
            ? '-translate-x-full lg:translate-x-0 lg:w-20'
            : 'translate-x-0 w-72'
        }`}
      >
        {/* Tekstur kawung tipis selaras dengan Landing Page */}
        <div className="bg-kawung pointer-events-none absolute inset-0 text-white opacity-[0.03]" />

        <div className="relative overflow-y-auto flex-1">
          {/* Header Branding */}
          <div className="h-16 px-4 border-b border-white/10 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => handleSelect('landing')}
              className={`flex items-center gap-2.5 overflow-hidden text-left ${isCollapsed ? 'lg:mx-auto' : ''}`}
            >
              <SchoolLogo className="h-9 w-9 rounded-full bg-white p-0.5 ring-2 ring-gold-400/50 shrink-0" />
              <div className={`truncate ${isCollapsed ? 'lg:hidden' : ''}`}>
                <p className="font-display text-sm font-extrabold tracking-tight text-white truncate">
                  SIPAKAINGE
                </p>
                <p className="text-[10px] text-gold-300 font-medium truncate">
                  UPT SPF SDN Percontohan PAM
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={onToggleCollapse}
              className={`p-1.5 rounded-xl hover:bg-white/10 text-brand-200 hover:text-white transition ${
                isCollapsed ? 'lg:hidden' : ''
              }`}
              title="Perkecil Sidebar"
            >
              <span className="material-symbols-outlined text-lg">chevron_left</span>
            </button>
          </div>

          {/* Role Identity Pill */}
          <div className={`px-4 pt-3 pb-1 ${isCollapsed ? 'lg:hidden' : ''}`}>
            <div className="rounded-xl bg-white/[0.07] px-3 py-2 border border-white/10 flex items-center justify-between">
              <span className="text-[10px] font-bold text-brand-200/75 uppercase tracking-wider">
                Hak Akses
              </span>
              <span className="text-xs font-bold text-gold-300">
                {userRole === 'kepala_sekolah'
                  ? 'Kepala Sekolah'
                  : userRole === 'guru'
                  ? 'Guru & Observer'
                  : 'Orang Tua Murid'}
              </span>
            </div>
          </div>

          {/* Menu Navigasi */}
          <div className="px-3 py-3 space-y-4">
            {userRole === 'kepala_sekolah' && (
              <>
                <div>
                  {sectionTitle('Ruang Kerja Kepala Sekolah')}
                  <div className="space-y-1">{principalPrimary.map(renderNavButton)}</div>
                </div>
                <div className="pt-2 border-t border-white/10">
                  {sectionTitle('Data Individu Murid')}
                  <div className="space-y-1">{studentDataItems.map(renderNavButton)}</div>
                </div>
              </>
            )}

            {userRole === 'guru' && (
              <>
                <div>
                  {sectionTitle(`Wali ${guruClass || 'Kelas: Belum Ditugaskan'}`)}
                  <div className="space-y-1">{guruWaliItems.map(renderNavButton)}</div>
                </div>
                <div className="pt-2 border-t border-white/10">
                  {sectionTitle('Data Individu Murid')}
                  <div className="space-y-1">{studentDataItems.map(renderNavButton)}</div>
                </div>
                <div className="pt-2 border-t border-white/10">
                  {sectionTitle('Supervisi Klinis')}
                  <div className="space-y-1">
                    {renderNavButton({
                      id: 'teacher_my_supervision',
                      label: 'Supervisi Klinis Saya',
                      icon: 'school',
                      title: 'Dokumen & Status Supervisi Klinis Saya',
                      badge: 'Diobservasi',
                    })}
                    {renderNavButton({
                      id: 'observation_form',
                      label: 'Penilaian Observasi Guru',
                      icon: 'assignment',
                      title: 'Instrumen Penilaian Observasi Guru Lain',
                      badge: 'Observer',
                    })}
                  </div>
                </div>
              </>
            )}

            {userRole === 'orang_tua' && (
              <div>
                {sectionTitle('Karakter 7 KAIH Ananda')}
                <div className="space-y-1">{parentItems.map(renderNavButton)}</div>
              </div>
            )}

            {/* Akun Saya */}
            <div className="pt-2 border-t border-white/10">
              {sectionTitle('Akun Saya')}
              {renderNavButton({
                id: 'account_settings',
                label: 'Pengaturan Akun',
                icon: 'manage_accounts',
                title: 'Pengaturan Akun — ubah nama & kata sandi',
              })}
            </div>
          </div>
        </div>

        {/* Footer Sidebar */}
        <div className="relative p-3 border-t border-white/10 bg-black/20">
          {!isCollapsed ? (
            <div className="flex items-center justify-between text-[11px] text-brand-200/80">
              <span className="text-[10px] font-extrabold text-gold-300 tracking-wider">SIPAKAINGE</span>
              <button
                type="button"
                onClick={onToggleCollapse}
                className="text-[11px] text-brand-100/80 hover:text-white flex items-center gap-1 font-semibold"
                title="Perkecil Tampilan Sidebar"
              >
                <span>Tutup</span>
                <span className="material-symbols-outlined text-xs">first_page</span>
              </button>
            </div>
          ) : (
            <div className="hidden lg:flex flex-col items-center">
              <button
                type="button"
                onClick={onToggleCollapse}
                className="p-1.5 rounded-lg text-brand-200 hover:bg-white/10 hover:text-white"
                title="Buka Sidebar"
              >
                <span className="material-symbols-outlined text-base">last_page</span>
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
