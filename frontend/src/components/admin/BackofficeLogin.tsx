import React, { useState } from 'react';
import { authClient } from '../../services/authClient';
import { ApiError } from '../../services/apiClient';
import type { UserProfile } from '../../types';
import { SimulasiTestLogo } from '../common/SimulasiTestLogo';
import { ArrowRight, CheckCircle2, Eye, EyeOff, ShieldCheck } from 'lucide-react';

interface BackofficeLoginProps {
  onSuccess: (user: UserProfile) => void;
}

const inputClass = 'w-full px-3.5 py-2.5 rounded-xl border border-[#E3ECE7] text-sm text-[#304B47] focus:outline-none focus:border-[#0F9E9A] focus:ring-1 focus:ring-[#0F9E9A]';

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
    <div className="min-h-screen bg-[#F8FAF9] text-[#304B47] flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-[#E3ECE7] p-5">
        <div className="flex items-center justify-between pb-3 border-b border-[#E3ECE7]">
          <SimulasiTestLogo variant="dark" size="sm" />
          <span className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[#E5F5ED] text-[11px] font-bold text-[#0F9E9A]">
            <ShieldCheck className="w-3.5 h-3.5" /> Backoffice
          </span>
        </div>

        <div className="py-3">
          <h1 className="text-sm font-extrabold text-[#304B47]">{mode === 'login' ? 'Masuk Backoffice' : 'Atur Ulang Kata Sandi'}</h1>
          <p className="text-xs text-[#687D78] mt-0.5">Khusus tim admin ZonaTest.id.</p>
        </div>

        {(error || notice) && (
          <div role={error ? 'alert' : 'status'} className={`mb-4 p-3 rounded-xl border text-xs font-semibold flex items-center gap-2 ${error ? 'bg-[#FFF5F5] border-[#FED7D7] text-[#C53030]' : 'bg-[#E5F5ED] border-[#A8DDD5] text-[#0F9E9A]'}`}>
            {!error && <CheckCircle2 className="w-4 h-4 shrink-0" />}
            <span>{error || notice}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label htmlFor="bo-email" className="block text-xs font-bold text-[#304B47] mb-1">Alamat Email</label>
            <input id="bo-email" type="email" required autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} placeholder="nama@email.com" className={inputClass} />
          </div>

          {mode === 'login' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="bo-password" className="block text-xs font-bold text-[#304B47]">Kata Sandi</label>
                <button type="button" onClick={() => { setMode('forgot'); setError(''); setNotice(''); }} className="text-[11px] text-[#0F9E9A] hover:underline">Lupa sandi?</button>
              </div>
              <div className="relative">
                <input id="bo-password" type={showPassword ? 'text' : 'password'} required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Kata sandi" className={`${inputClass} pl-3.5 pr-11`} />
                <button type="button" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'} aria-pressed={showPassword} className="absolute inset-y-0 right-0 px-3 flex items-center text-[#687D78] hover:text-[#0F9E9A] transition-colors">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          <button type="submit" disabled={busy} className="w-full py-3 rounded-xl bg-[#0F9E9A] hover:bg-[#0C807D] disabled:opacity-60 text-white text-sm font-bold shadow-xs transition-colors flex items-center justify-center gap-2 mt-4">
            <span>{busy ? 'Memproses...' : mode === 'login' ? 'Masuk ke Backoffice' : 'Kirim Tautan Reset'}</span>
            {!busy && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        {mode === 'forgot' && (
          <div className="mt-3 text-center">
            <button type="button" onClick={() => { setMode('login'); setError(''); setNotice(''); }} className="text-xs text-[#0F9E9A] font-semibold hover:underline">Kembali ke Halaman Masuk</button>
          </div>
        )}
      </div>
    </div>
  );
};
