import React from 'react';
import { ScreenId } from '../types';
import { SchoolLogo } from './SchoolLogo';
import { witaParts } from '../lib/time';

interface PublicFooterProps {
  onNavigate: (screen: ScreenId) => void;
}

export const PublicFooter: React.FC<PublicFooterProps> = ({ onNavigate }) => {
  const yearNow = witaParts().year;

  const goLandingHash = (hash: string) => {
    onNavigate('landing');
    setTimeout(() => {
      const el = document.querySelector(hash);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 160);
  };

  return (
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
              <button type="button" onClick={() => goLandingHash('#beranda')} className="transition hover:text-gold-300">
                Beranda
              </button>
            </li>
            <li>
              <button type="button" onClick={() => goLandingHash('#sambutan')} className="transition hover:text-gold-300">
                Sambutan Kepala Sekolah
              </button>
            </li>
            <li>
              <button type="button" onClick={() => goLandingHash('#filosofi')} className="transition hover:text-gold-300">
                Filosofi &amp; Kearifan Lokal
              </button>
            </li>
            <li>
              <button type="button" onClick={() => goLandingHash('#7-kebiasaan')} className="transition hover:text-gold-300">
                7 Kebiasaan (7 KAIH)
              </button>
            </li>
            <li>
              <button type="button" onClick={() => goLandingHash('#alur-supervisi')} className="transition hover:text-gold-300">
                Alur Supervisi Klinis
              </button>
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
  );
};
