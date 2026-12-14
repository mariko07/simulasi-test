import React, { useEffect, useRef, useState } from 'react';
import { appStore } from '../../services/store';
import { authClient } from '../../services/authClient';
import { ApiError } from '../../services/apiClient';
import { toast } from '../../services/toast';
import { X, CheckCircle2, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { SimulasiTestLogo } from '../common/SimulasiTestLogo';
import type { UserProfile } from '../../types';

type GoogleId = {
  initialize: (config: { client_id: string; callback: (response: { credential?: string }) => void; ux_mode?: 'popup' }) => void;
  renderButton: (element: HTMLElement, options: Record<string, string | number>) => void;
};
declare global { interface Window { google?: { accounts: { id: GoogleId } } } }

let googleScript: Promise<void> | null = null;
const loadGoogleScript = () => googleScript ??= new Promise<void>((resolve, reject) => {
  const script = document.createElement('script');
  script.src = 'https://accounts.google.com/gsi/client'; script.async = true;
  script.onload = () => resolve();
  script.onerror = () => { googleScript = null; script.remove(); reject(new Error('Google script failed to load')); };
  document.head.appendChild(script);
});

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'login' | 'register';
  redirectView?: string;
  onSuccess: (targetView: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'login',
  redirectView,
  onSuccess
}) => {
  const [tab, setTab] = useState<'login' | 'register' | 'forgot'>(initialTab);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [googleClientId, setGoogleClientId] = useState<string | null>(null);
  const googleButton = useRef<HTMLDivElement>(null);
  // The Google callback is registered once, so it reads the latest props through this ref.
  const finishLogin = useRef<(user: UserProfile, created: boolean) => void>(() => undefined);

  const completeLogin = (user: UserProfile, created: boolean) => {
    appStore.setAuthenticatedUser(user);
    toast.success(created ? `Pendaftaran berhasil, selamat datang ${user.name}!` : `Berhasil masuk, selamat datang ${user.name}!`);
    setStatusMessage(created ? `Pendaftaran berhasil! Saldo awal ${user.points} poin.` : 'Berhasil masuk!');
    setTimeout(() => {
      onSuccess(user.role === 'member' ? (redirectView || 'member-dashboard') : 'admin-dashboard');
      onClose();
    }, 400);
  };
  finishLogin.current = completeLogin;

  // "Masuk dengan Google" appears only when the server has a Google client id configured.
  useEffect(() => {
    if (!isOpen || googleClientId) return;
    let cancelled = false;
    authClient.config().then(({ data }) => { if (!cancelled) setGoogleClientId(data.googleClientId); }).catch(() => undefined);
    return () => { cancelled = true; };
  }, [isOpen, googleClientId]);

  const showGoogle = Boolean(googleClientId) && tab !== 'forgot';
  useEffect(() => {
    if (!isOpen || !googleClientId || !showGoogle) return;
    let cancelled = false;
    loadGoogleScript().then(() => {
      const google = window.google?.accounts.id, target = googleButton.current;
      if (cancelled || !google || !target) return;
      google.initialize({
        client_id: googleClientId,
        callback: async ({ credential }) => {
          if (!credential) return;
          try {
            const response = await authClient.google(credential);
            finishLogin.current(response.data.user, response.data.created);
          } catch (error) {
            setStatusMessage(error instanceof ApiError
              ? (error.code === 'GOOGLE_NOT_ALLOWED' ? 'Akun staf harus masuk memakai email dan kata sandi.' : error.code === 'RATE_LIMITED' ? 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.' : error.message)
              : 'Koneksi ke server gagal. Silakan coba lagi.');
          }
        },
      });
      google.renderButton(target, { type: 'standard', theme: 'outline', size: 'large', text: tab === 'register' ? 'signup_with' : 'signin_with', shape: 'pill', logo_alignment: 'left', width: 300, locale: 'id' });
    }).catch(() => undefined);
    return () => { cancelled = true; };
  }, [isOpen, googleClientId, showGoogle, tab]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (tab === 'forgot') {
      try {
        await authClient.forgotPassword(email);
        setStatusMessage('Jika email terdaftar, tautan atur ulang kata sandi sudah dikirim. Periksa kotak masuk atau folder spam; tautan berlaku 30 menit.');
      } catch (error) {
        setStatusMessage(error instanceof ApiError
          ? (error.code === 'EMAIL_UNCONFIGURED' ? 'Pemulihan kata sandi melalui email belum tersedia. Hubungi tim bantuan.' : error.code === 'RATE_LIMITED' ? 'Terlalu banyak permintaan. Coba lagi beberapa menit lagi.' : error.message)
          : 'Koneksi ke server gagal. Silakan coba lagi.');
      }
      return;
    }
    try {
      const { data } = tab === 'register'
        ? await authClient.register({ name, email, password, phone })
        : await authClient.login({ email, password });
      completeLogin(data.user, tab === 'register');
    } catch (error) {
      setStatusMessage(error instanceof ApiError ? error.message : 'Koneksi ke server gagal. Silakan coba lagi.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-[#304B47]/40 backdrop-blur-xs" 
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog */}
      <div 
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-[#E3ECE7] p-4.5 z-10 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between pb-2.5 border-b border-[#E3ECE7]">
          <SimulasiTestLogo variant="dark" size="sm" />
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-[#687D78] hover:text-[#304B47] hover:bg-[#F8FAF9] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Header */}
        <div className="flex items-center gap-1 p-1 bg-[#F8FAF9] rounded-lg my-3 border border-[#E3ECE7]">
          <button
            type="button"
            onClick={() => { setTab('login'); setStatusMessage(null); }}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
              tab === 'login' ? 'bg-white text-[#304B47] shadow-xs' : 'text-[#687D78] hover:text-[#304B47]'
            }`}
          >
            Masuk
          </button>
          <button
            type="button"
            onClick={() => { setTab('register'); setStatusMessage(null); }}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
              tab === 'register' ? 'bg-white text-[#304B47] shadow-xs' : 'text-[#687D78] hover:text-[#304B47]'
            }`}
          >
            Daftar Gratis
          </button>
        </div>

        {statusMessage && (
          <div className="mb-4 p-3 rounded-xl bg-[#E5F5ED] border border-[#A8DDD5] text-xs text-[#0F9E9A] font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {tab === 'register' && (
            <div>
              <label className="block text-xs font-bold text-[#304B47] mb-1">
                Nama Lengkap
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Budi Pratama"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3ECE7] text-sm text-[#304B47] focus:outline-none focus:border-[#0F9E9A] focus:ring-1 focus:ring-[#0F9E9A]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#304B47] mb-1">
              Alamat Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              autoComplete="email"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3ECE7] text-sm text-[#304B47] focus:outline-none focus:border-[#0F9E9A] focus:ring-1 focus:ring-[#0F9E9A]"
            />
          </div>

          {tab === 'register' && (
            <div>
              <label className="block text-xs font-bold text-[#304B47] mb-1">
                Nomor WhatsApp / HP
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812xxxxxxxx"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3ECE7] text-sm text-[#304B47] focus:outline-none focus:border-[#0F9E9A] focus:ring-1 focus:ring-[#0F9E9A]"
              />
            </div>
          )}

          {tab !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-[#304B47]">
                  Kata Sandi
                </label>
                {tab === 'login' && (
                  <button
                    type="button"
                    onClick={() => setTab('forgot')}
                    className="text-[11px] text-[#0F9E9A] hover:underline"
                  >
                    Lupa sandi?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  autoComplete={tab === 'register' ? 'new-password' : 'current-password'}
                  className="w-full pl-3.5 pr-11 py-2.5 rounded-xl border border-[#E3ECE7] text-sm text-[#304B47] focus:outline-none focus:border-[#0F9E9A] focus:ring-1 focus:ring-[#0F9E9A]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-0 px-3 flex items-center text-[#687D78] hover:text-[#0F9E9A] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#0F9E9A] hover:bg-[#0C807D] text-white text-sm font-bold shadow-xs transition-colors flex items-center justify-center gap-2 mt-4"
          >
            <span>
              {tab === 'login' ? 'Masuk ke Platform' : tab === 'register' ? 'Daftar & Dapatkan 35 Poin' : 'Kirim Tautan Reset'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {showGoogle && (
          <div className="mt-4">
            <div className="flex items-center gap-3 text-[11px] text-[#687D78]">
              <span className="h-px flex-1 bg-[#E3ECE7]" />
              <span>atau</span>
              <span className="h-px flex-1 bg-[#E3ECE7]" />
            </div>
            <div ref={googleButton} className="mt-3 flex justify-center min-h-[44px]" />
          </div>
        )}

        {tab === 'forgot' && (
          <div className="mt-3 text-center">
            <button
              type="button"
              onClick={() => setTab('login')}
              className="text-xs text-[#0F9E9A] font-semibold hover:underline"
            >
              Kembali ke Halaman Masuk
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
