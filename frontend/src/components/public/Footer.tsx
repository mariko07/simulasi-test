import React from 'react';
import { ShieldCheck, Mail, Phone, MapPin, ExternalLink } from 'lucide-react';
import { SimulasiTestLogo } from '../common/SimulasiTestLogo';
import { appStore, isSignedIn } from '../../services/store';

interface FooterProps {
  onNavigate: (view: string) => void;
  onOpenAuth: (tab: 'login' | 'register') => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenAuth }) => {
  return (
    <footer className="bg-gradient-to-br from-[#0F9E9A] via-[#0E8F8B] to-[#096B68] text-white border-t border-[#096B68]/40 pt-8 pb-7">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 lg:gap-8 mb-6">
          {/* Col 1: Brand & Identity */}
          <div className="lg:col-span-2 space-y-2.5">
            <button
              onClick={() => onNavigate('public-home')}
              className="text-left cursor-pointer hover:opacity-90 transition-opacity"
            >
              <SimulasiTestLogo variant="light" size="md" />
            </button>
            <p className="text-xs text-[#E6F7F6] leading-relaxed max-w-sm">
              Platform simulasi ujian online dan tryout CBT modern untuk CPNS, UTBK-SNBT, Kedinasan, LPDP, dan Rekrutmen BUMN. Dilengkapi sistem pembahasan mendalam dan analisis progres belajar.
            </p>
            <div className="p-2.5 rounded-xl bg-white/10 border border-white/20 flex items-start gap-2 text-[11px] text-white backdrop-blur-xs">
              <ShieldCheck className="w-3.5 h-3.5 text-[#FFF1C9] shrink-0 mt-0.5" />
              <span>
                <strong className="text-white">Informasi Pembayaran:</strong> Simulasi pembayaran hanya tersedia di lingkungan development. Pembayaran nyata menunggu integrasi penyedia pembayaran.
              </span>
            </div>
          </div>

          {/* Col 2: Kategori Ujian */}
          <div className="space-y-2">
            <p className="text-[11px] font-bold text-[#C2F0EB] uppercase tracking-wider">
              Kategori Ujian
            </p>
            <ul className="space-y-1.5 text-xs">
              <li>
                <button
                  onClick={() => onNavigate('public-category-asn')}
                  className="text-[#E6F7F6] hover:text-white transition-colors"
                >
                  ASN & CPNS SKD
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('public-category-kampus')}
                  className="text-[#E6F7F6] hover:text-white transition-colors"
                >
                  UTBK & Masuk PTN
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('public-category-beasiswa')}
                  className="text-[#E6F7F6] hover:text-white transition-colors"
                >
                  Beasiswa LPDP
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('public-category-kerja')}
                  className="text-[#E6F7F6] hover:text-white transition-colors"
                >
                  Psikotes & BUMN
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('public-category-profesi')}
                  className="text-[#E6F7F6] hover:text-white transition-colors"
                >
                  Profesi & UKOM
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Fitur & Layanan */}
          <div className="space-y-2">
            <p className="text-[11px] font-bold text-[#C2F0EB] uppercase tracking-wider">
              Fitur & Layanan
            </p>
            <ul className="space-y-1.5 text-xs">
              <li>
                <button
                  onClick={() => onNavigate('public-keunggulan')}
                  className="text-white hover:underline font-bold transition-colors"
                >
                  Keunggulan Platform
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('public-free-tryout')}
                  className="text-[#FFF1C9] hover:text-white font-bold transition-colors"
                >
                  Tryout Gratis (0 Poin)
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('public-points')}
                  className="text-[#E6F7F6] hover:text-white transition-colors"
                >
                  Daftar Paket Top Up Poin
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('public-articles')}
                  className="text-[#E6F7F6] hover:text-white transition-colors"
                >
                  Artikel & Tips Ujian
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('public-partnership')}
                  className="text-[#E6F7F6] hover:text-white transition-colors"
                >
                  Kerjasama Sekolah & Bimbel
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('public-about')}
                  className="text-[#E6F7F6] hover:text-white transition-colors"
                >
                  Tentang Platform
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Bantuan & Legal */}
          <div className="space-y-2">
            <p className="text-[11px] font-bold text-[#C2F0EB] uppercase tracking-wider">
              Bantuan & Legal
            </p>
            <ul className="space-y-1.5 text-xs">
              <li>
                <button
                  onClick={() => onNavigate('public-faq')}
                  className="text-[#E6F7F6] hover:text-white transition-colors"
                >
                  Tanya Jawab (FAQ)
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('public-terms')}
                  className="text-[#E6F7F6] hover:text-white transition-colors"
                >
                  Syarat Penggunaan
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('public-privacy')}
                  className="text-[#E6F7F6] hover:text-white transition-colors"
                >
                  Kebijakan Privasi & Poin
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    const user = appStore.getState().currentUser;
                    if (isSignedIn(user)) onNavigate(user.role === 'member' ? 'member-dashboard' : 'admin-dashboard');
                    else onOpenAuth('login');
                  }}
                  className="text-[#E6F7F6] hover:text-white transition-colors flex items-center gap-1"
                >
                  <span>{isSignedIn(appStore.getState().currentUser) ? 'Dashboard Saya' : 'Masuk Akun'}</span>
                  <ExternalLink className="w-3 h-3 text-[#FFF1C9]" />
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Transparency Disclaimer */}
        <div className="pt-4 border-t border-white/20 flex flex-col md:flex-row items-center justify-between gap-2.5 text-[11px] text-[#C2F0EB]">
          <p>© {new Date().getFullYear()} ZonaTest.id. Hak Cipta Dilindungi.</p>
          <p className="text-center md:text-right text-[10px] max-w-xl text-[#C2F0EB]/90">
            ZonaTest.id adalah platform latihan CBT independen dan bukan bagian dari panitia seleksi resmi instansi pemerintah atau lembaga penerimaan manapun.
          </p>
        </div>
      </div>
    </footer>
  );
};
