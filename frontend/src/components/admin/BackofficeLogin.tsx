import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { authClient } from '../../services/authClient';
import { ApiError } from '../../services/apiClient';
import type { UserProfile } from '../../types';
import { SimulasiTestLogo } from '../common/SimulasiTestLogo';
import { ArrowRight, CheckCircle2, Eye, EyeOff, FileText, Lock, Mail, Package, ShieldCheck, Users, Wallet } from 'lucide-react';

interface BackofficeLoginProps {
  onSuccess: (user: UserProfile) => void;
}

const inputClass = 'w-full pl-11 pr-3.5 py-3 rounded-xl border border-[#E3ECE7] bg-[#F8FAF9] text-sm text-[#304B47] transition-colors focus:outline-none focus:bg-white focus:border-[#0F9E9A] focus:ring-4 focus:ring-[#0F9E9A]/15';
const iconClass = 'absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#687D78] pointer-events-none';

// What the staff manage behind this page
const AREAS = [
  { Icon: FileText, title: 'Bank Soal', text: 'Kelola soal dan impor dari PDF' },
  { Icon: Package, title: 'Paket Tryout', text: 'Susun dan terbitkan paket ujian' },
  { Icon: Wallet, title: 'Transaksi', text: 'Periksa dan setujui top up poin' },
  { Icon: Users, title: 'Member', text: 'Pantau akun, tiket, dan artikel' },
];

// Sign-in page of the admin backoffice. Staff only: no registration and no Google sign-in. The server decides who
// may enter (role check on login and on every admin request); this page only shows the result.
export const BackofficeLogin: React.FC<BackofficeLoginProps> = ({ onSuccess }) => {
  const [mode, setMode] = useState<'login' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const reduceMotion = useReducedMotion();
  // Staggered entrance; skipped for visitors who prefer reduced motion
  const enter = (delay: number) => ({
    initial: reduceMotion ? false as const : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] as const },
  });
  // The member site is the same address without the backoffice subdomain
  const memberSite = window.location.origin.replace('//backoffice.', '//');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true); setError(''); setNotice('');
    try {
      if (mode === 'forgot') {
        await authClient.forgotPassword(email);
        setNotice('Jika email terdaftar, tautan atur ulang kata sandi sudah dikirim. Periksa kotak masuk atau folder spam; tautan berlaku 30 menit.');
      } else {
        const { data } = await authClient.login({ email, password });
        onSuccess(data.user);
      }
    } catch (caught) {
      setError(caught instanceof ApiError
        ? (caught.code === 'NOT_STAFF' ? 'Akun ini tidak memiliki akses backoffice.'
          : caught.code === 'INVALID_CREDENTIALS' ? 'Email atau kata sandi salah.'
          : caught.code === 'ACCOUNT_SUSPENDED' ? 'Akun ini sedang dinonaktifkan.'
          : caught.code === 'RATE_LIMITED' ? 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.'
          : caught.code === 'EMAIL_UNCONFIGURED' ? 'Pemulihan kata sandi melalui email belum tersedia.'
          : caught.message)
        : 'Koneksi ke server gagal. Silakan coba lagi.');
    } finally { setBusy(false); }
  };

  return (
    <div className="relative overflow-hidden min-h-screen flex p-4 sm:p-6 lg:p-8 bg-gradient-to-br from-[#0F9E9A] via-[#0B7F7C] to-[#063F3D] text-[#304B47]">
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none bg-[radial-gradient(rgba(255,255,255,0.2)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_75%_30%,#000,transparent_70%)]" />
      <div aria-hidden="true" className="absolute -top-32 -right-24 w-96 h-96 rounded-full bg-white/10 blur-3xl pointer-events-none" />
      <div aria-hidden="true" className="absolute -bottom-32 -left-20 w-96 h-96 rounded-full bg-[#FFE08A]/15 blur-3xl pointer-events-none" />

      {/* Oversized brand mark, barely visible, to break up the flat green */}
      <img src="/brand/logo-mark-light.png" alt="" aria-hidden="true" className="hidden lg:block absolute -left-24 -bottom-24 w-[38rem] max-w-none opacity-[0.06] pointer-events-none select-none" />

      <div className="relative w-full max-w-[1800px] mx-auto grid content-center lg:content-stretch lg:grid-cols-[1.15fr_1fr] gap-7 lg:gap-12">
        {/* Brand and contents on the left, sign-in card on the right; stacked on phones */}
        <aside className="flex flex-col justify-between gap-7 text-white lg:py-4 lg:pl-6 2xl:pl-12">
          <div className="flex items-center justify-between lg:justify-start gap-4">
            <SimulasiTestLogo variant="light" size="md" />
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/25 bg-white/10 text-[11px] font-bold">
              <ShieldCheck className="w-3.5 h-3.5 text-[#FFE08A]" /> Backoffice
            </span>
          </div>

          <motion.div {...enter(0.05)} className="max-w-2xl 2xl:max-w-none">
            <p className="text-2xl lg:text-5xl 2xl:text-6xl font-extrabold tracking-tight leading-[1.15]">
              Ruang Kendali<br /><span className="text-[#FFE08A]">ZonaTest.id</span>
            </p>
            <p className="mt-3 text-sm lg:text-base 2xl:text-xl text-[#E6F7F6] leading-relaxed">
              Semua urusan soal, paket, pembayaran, dan member dikelola dari satu tempat.
            </p>
            <ul className="hidden lg:grid grid-cols-2 gap-3 2xl:gap-5 mt-7 2xl:mt-10">
              {AREAS.map(({ Icon, title, text }, index) => (
                <motion.li key={title} {...enter(0.2 + index * 0.08)} className="group p-4 2xl:p-8 rounded-2xl border border-white/15 bg-gradient-to-br from-white/15 to-white/5 backdrop-blur-sm hover:border-[#FFE08A]/60">
                  <span className="w-10 h-10 rounded-xl bg-white text-[#0F9E9A] flex items-center justify-center mb-3 shadow-lg shadow-black/10 transition-colors group-hover:bg-[#FFE08A] group-hover:text-[#063F3D]">
                    <Icon className="w-[18px] h-[18px]" />
                  </span>
                  <p className="text-sm 2xl:text-lg font-extrabold">{title}</p>
                  <p className="text-xs 2xl:text-sm text-[#C2F0EB] mt-0.5 leading-relaxed">{text}</p>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          <p className="hidden lg:block text-[11px] text-[#C2F0EB]">© {new Date().getFullYear()} ZonaTest.id</p>
        </aside>

        <motion.main {...enter(0.15)} className="relative overflow-hidden flex items-center justify-center bg-white rounded-[2rem] shadow-2xl shadow-black/30 p-6 sm:p-10">
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#0F9E9A] via-[#38C6C1] to-[#FFE08A]" />
          <div aria-hidden="true" className="absolute -top-28 -right-28 w-72 h-72 rounded-full bg-[#E6F7F6] blur-3xl pointer-events-none" />
          <div className="relative w-full max-w-md 2xl:[zoom:1.25]">
            <div className="mb-7 text-center">
              <span className="inline-flex w-16 h-16 mb-4 rounded-2xl bg-[#E6F7F6] border border-[#A8DDD5]/60 items-center justify-center">
                <SimulasiTestLogo showText={false} size="md" />
              </span>
              <h1 className="text-2xl font-extrabold tracking-tight text-[#304B47]">{mode === 'login' ? 'Masuk Backoffice' : 'Atur Ulang Kata Sandi'}</h1>
              <p className="text-sm text-[#687D78] mt-1.5">{mode === 'login' ? 'Masuk dengan akun staf Anda untuk melanjutkan.' : 'Kami kirim tautan reset ke email akun staf Anda.'}</p>
            </div>

            {(error || notice) && (
              <div role={error ? 'alert' : 'status'} className={`mb-4 p-3 rounded-xl border text-xs font-semibold flex items-center gap-2 ${error ? 'bg-[#FFF5F5] border-[#FED7D7] text-[#C53030]' : 'bg-[#E5F5ED] border-[#A8DDD5] text-[#0F9E9A]'}`}>
                {!error && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                <span>{error || notice}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="bo-email" className="block text-xs font-bold text-[#304B47] mb-1.5">Alamat Email</label>
                <div className="relative">
                  <Mail className={iconClass} />
                <input id="bo-email" type="email" required autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} placeholder="nama@email.com" className={inputClass} />
                </div>
              </div>

              {mode === 'login' && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="bo-password" className="block text-xs font-bold text-[#304B47]">Kata Sandi</label>
                    <button type="button" onClick={() => { setMode('forgot'); setError(''); setNotice(''); }} className="text-[11px] text-[#0F9E9A] hover:underline">Lupa sandi?</button>
                  </div>
                  <div className="relative">
                    <Lock className={iconClass} />
                    <input id="bo-password" type={showPassword ? 'text' : 'password'} required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Kata sandi" className={`${inputClass} !pr-11`} />
                    <button type="button" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'} aria-pressed={showPassword} className="absolute inset-y-0 right-0 px-3 flex items-center text-[#687D78] hover:text-[#0F9E9A] transition-colors">
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              <button type="submit" disabled={busy} className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#0F9E9A] to-[#0A6F6C] hover:brightness-110 disabled:opacity-60 text-white text-sm font-bold shadow-lg shadow-[#0F9E9A]/30 transition-all hover:-translate-y-0.5 disabled:hover:translate-y-0 flex items-center justify-center gap-2 !mt-6 cursor-pointer">
                <span>{busy ? 'Memproses...' : mode === 'login' ? 'Masuk ke Backoffice' : 'Kirim Tautan Reset'}</span>
                {!busy && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            {mode === 'forgot' && (
              <div className="mt-3 text-center">
                <button type="button" onClick={() => { setMode('login'); setError(''); setNotice(''); }} className="text-xs text-[#0F9E9A] font-semibold hover:underline">Kembali ke Halaman Masuk</button>
              </div>
            )}

            <div className="mt-8 pt-5 border-t border-[#E3ECE7] text-center text-xs text-[#687D78]">
              Bukan admin?{' '}
              <a href={memberSite} className="font-bold text-[#0F9E9A] hover:underline">Buka situs member</a>
            </div>
          </div>
        </motion.main>
      </div>
    </div>
  );
};
