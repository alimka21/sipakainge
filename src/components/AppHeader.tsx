import React, { useState } from 'react';
import { UserRole, ScreenId } from '../types';
import { SchoolLogo } from './SchoolLogo';
import { getAcademicPeriod } from '../lib/time';
import { PRINCIPAL_NAME } from '../data/mockData';

interface AppHeaderProps {
  userRole: UserRole;
  onSwitchRole: (role: UserRole) => void;
  onNavigate: (screen: ScreenId) => void;
  isSidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  principalPhotoUrl?: string;
  guruName?: string;
  childName?: string;
  childClass?: string;
  parentName?: string;
  principalName?: string;
  onLogout?: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  userRole,
  onSwitchRole,
  onNavigate,
  isSidebarCollapsed,
  onToggleSidebar,
  principalPhotoUrl,
  guruName = 'Guru',
  childName = 'Orang Tua Murid',
  childClass,
  parentName,
  principalName = PRINCIPAL_NAME,
  onLogout,
}) => {
  const guruInitials = guruName
    .replace(/^(Ibu|Bpk\.?|Bapak|Drs\.?|Dr\.?)\s+/i, '')
    .split(/\s+/)
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  return (
    <>
      <header
        className={`fixed top-0 right-0 left-0 h-16 bg-white/95 backdrop-blur-xl shadow-xs z-30 flex items-center justify-between px-4 sm:px-6 border-b border-slate-200/80 transition-all duration-300 ${
          isSidebarCollapsed ? 'lg:left-20' : 'lg:left-72'
        }`}
      >
        {/* Left: Sidebar Toggle Button + School Pill */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleSidebar}
            className="p-2 rounded-xl text-slate-600 hover:bg-brand-50 hover:text-brand-800 transition"
            title={isSidebarCollapsed ? 'Buka / Perluas Sidebar' : 'Tutup / Perkecil Sidebar'}
            aria-label="Toggle Sidebar"
          >
            <span className="material-symbols-outlined text-xl">
              {isSidebarCollapsed ? 'menu' : 'menu_open'}
            </span>
          </button>

          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-50 text-brand-950 border border-brand-100">
            <SchoolLogo className="h-6 w-6 rounded-full bg-white shadow-2xs shrink-0 ring-1 ring-brand-700/20" />
            <span className="text-xs font-bold text-brand-800 truncate max-w-[180px] sm:max-w-none">
              UPT SPF SD NEGERI PERCONTOHAN PAM
            </span>
            <span className="text-brand-200 text-xs hidden md:inline">•</span>
            <span className="text-xs text-slate-600 font-medium hidden md:inline">
              {getAcademicPeriod().label}
            </span>
          </div>
        </div>

        {/* Right: Role, Notifications, Avatar */}
        <div className="flex items-center gap-2 sm:gap-3.5">

          {/* User Profile Block — opens Pengaturan Akun */}
          <button
            type="button"
            onClick={() => onNavigate('account_settings')}
            title="Pengaturan Akun (ubah nama & kata sandi)"
            className="flex items-center gap-2 pl-1 border-r border-slate-100 pr-2 sm:pr-3 rounded-xl hover:bg-slate-50 transition"
          >
            {userRole === 'kepala_sekolah' ? (
              <>
                <div className="text-right hidden md:block">
                  <div className="text-xs text-slate-900 leading-tight font-bold">
                    {principalName}
                  </div>
                  <div className="text-[10px] text-slate-500">Kepala Sekolah (Super Admin)</div>
                </div>
                {principalPhotoUrl ? (
                  <img
                    alt="Foto Profil Kepala Sekolah"
                    className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover ring-2 ring-teal-600/30 shadow-sm"
                    src={principalPhotoUrl}
                  />
                ) : (
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center font-bold text-xs ring-2 ring-teal-600/30 shrink-0">
                    {principalName.trim()[0]?.toUpperCase() || 'K'}
                  </div>
                )}
              </>
            ) : userRole === 'guru' ? (
              <>
                <div className="text-right hidden md:block">
                  <div className="text-xs text-slate-900 leading-tight font-bold">
                    {guruName}
                  </div>
                  <div className="text-[10px] text-slate-500">Guru</div>
                </div>
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center font-bold text-xs ring-2 ring-teal-600/30 shrink-0">
                  {guruInitials}
                </div>
              </>
            ) : (
              <>
                <div className="text-right hidden md:block">
                  <div className="text-xs text-slate-900 leading-tight font-bold">
                    {parentName || `Orang Tua ${childName}`}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    {parentName ? `Orang Tua ${childName}${childClass ? ` • ${childClass}` : ''}` : childClass ? `Murid ${childClass}` : 'Orang Tua Murid'}
                  </div>
                </div>
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br from-teal-500 to-emerald-600 text-white flex items-center justify-center ring-2 ring-teal-600/30 shrink-0">
                  <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>
                    boy
                  </span>
                </div>
              </>
            )}
          </button>

          {/* Red Logout Button with Confirmation Trigger */}
          <button
            onClick={() => setIsLogoutModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs transition border border-rose-100 shrink-0 shadow-3xs"
            title="Keluar dari Ruang Kerja & Kembali ke Beranda"
          >
            <span className="material-symbols-outlined text-sm">logout</span>
            <span className="hidden md:inline">Keluar</span>
          </button>
        </div>
      </header>

      {/* MODAL KONFIRMASI KELUAR */}
      {isLogoutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-md w-full shadow-2xl border border-slate-100 space-y-4 animate-scale-up">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-2xl">logout</span>
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Konfirmasi Keluar Akun</h3>
                <p className="text-xs text-slate-500">SIPAKAINGE UPT SPF SD NEGERI PERCONTOHAN PAM</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Apakah Anda yakin ingin keluar dari akun{' '}
              <strong className="text-slate-900">
                {userRole === 'kepala_sekolah'
                  ? `${principalName} (Kepala Sekolah)`
                  : userRole === 'guru'
                  ? `${guruName} (Guru)`
                  : `Orang Tua dari ${childName}`}
              </strong>{' '}
              dan kembali ke Beranda Utama?
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setIsLogoutModalOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 transition"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsLogoutModalOpen(false);
                  if (onLogout) onLogout();
                  else onNavigate('landing');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition shadow-sm"
              >
                <span className="material-symbols-outlined text-sm">check</span>
                <span>Ya, Keluar Akun</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
