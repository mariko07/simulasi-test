import React, { useState } from 'react';
import { appStore } from '../../services/store';
import { authClient } from '../../services/authClient';
import { ApiError } from '../../services/apiClient';
import { toast } from '../../services/toast';
import { X, UserCheck, Shield, CheckCircle2, ArrowRight } from 'lucide-react';
import { SimulasiTestLogo } from '../common/SimulasiTestLogo';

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
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleDemoMemberLogin = () => {
    setTab('login'); setStatusMessage('Masuk menggunakan akun member Anda.');
  };

  const handleDemoAdminLogin = () => {
    setTab('login'); setStatusMessage('Masuk menggunakan akun admin yang memiliki izin.');
  };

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
      appStore.setAuthenticatedUser(data.user);
      toast.success(tab === 'register' ? `Pendaftaran berhasil, selamat datang ${data.user.name}!` : `Berhasil masuk, selamat datang ${data.user.name}!`);
      setStatusMessage(tab === 'register' ? `Pendaftaran berhasil! Saldo awal ${data.user.points} poin.` : 'Berhasil masuk!');
      setTimeout(() => {
        onSuccess(data.user.role === 'member' ? (redirectView || 'member-dashboard') : 'admin-dashboard');
        onClose();
      }, 400);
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

        {/* 1-Click Fast Demo Logins */}
        <div className="mt-3 p-3 rounded-xl bg-[#F8FAF9] border border-[#E3ECE7]">
          <p className="text-[11px] font-bold text-[#304B47] mb-1.5">Pilih Area Akun:</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleDemoMemberLogin}
              className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white text-[#0F9E9A] hover:bg-[#E5F5ED] border border-[#A8DDD5] text-xs font-bold transition-all shadow-xs"
            >
              <UserCheck className="w-3.5 h-3.5 shrink-0" />
              <span>Member</span>
            </button>
            <button
              type="button"
              onClick={handleDemoAdminLogin}
              className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white text-[#DD6B20] hover:bg-[#FFE5D6] border border-[#FBD38D] text-xs font-bold transition-all shadow-xs"
            >
              <Shield className="w-3.5 h-3.5 shrink-0" />
              <span>Admin</span>
            </button>
          </div>
          <p className="text-[10px] text-[#687D78] mt-1.5 text-center">
            Masuk dengan akun sesuai izin akses Anda.
          </p>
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
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3ECE7] text-sm text-[#304B47] focus:outline-none focus:border-[#0F9E9A] focus:ring-1 focus:ring-[#0F9E9A]"
              />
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
