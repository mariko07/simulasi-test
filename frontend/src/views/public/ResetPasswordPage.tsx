import React, { useState } from 'react';
import { authClient } from '../../services/authClient';
import { ApiError } from '../../services/apiClient';
import { toast } from '../../services/toast';
import { KeyRound, CheckCircle2 } from 'lucide-react';

interface ResetPasswordPageProps {
  token: string;
  onDone: () => void;
}

// Opened from the emailed link: #reset-password/<token>
export const ResetPasswordPage: React.FC<ResetPasswordPageProps> = ({ token, onDone }) => {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (password.length < 6) { setMessage('Kata sandi minimal 6 karakter.'); return; }
    if (password !== confirm) { setMessage('Konfirmasi kata sandi tidak sama.'); return; }
    setBusy(true); setMessage('');
    try {
      await authClient.resetPassword(token, password);
      setDone(true);
      toast.success('Kata sandi berhasil diubah. Silakan masuk.');
    } catch (error) {
      setMessage(error instanceof ApiError && error.code === 'INVALID_TOKEN'
        ? 'Tautan tidak valid atau sudah kedaluwarsa. Minta tautan baru lewat "Lupa sandi?".'
        : error instanceof Error ? error.message : 'Gagal mengubah kata sandi');
    } finally { setBusy(false); }
  };

  const inputClass = 'w-full px-3.5 py-2.5 rounded-xl border border-[#E3ECE7] text-sm text-[#304B47] focus:outline-none focus:border-[#0F9E9A] focus:ring-1 focus:ring-[#0F9E9A]';

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white rounded-2xl border border-[#E3ECE7] shadow-sm p-6 space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-[#E5F5ED] text-[#0F9E9A] flex items-center justify-center"><KeyRound className="w-5 h-5" /></div>
          <h1 className="text-lg font-extrabold text-[#304B47]">Atur Ulang Kata Sandi</h1>
        </div>
        {done ? (
          <div className="space-y-3 text-center">
            <p className="text-sm text-[#0F9E9A] font-bold flex items-center justify-center gap-1.5"><CheckCircle2 className="w-4 h-4" />Kata sandi berhasil diubah.</p>
            <p className="text-xs text-[#687D78]">Semua perangkat yang sebelumnya masuk telah dikeluarkan.</p>
            <button type="button" onClick={onDone} className="w-full py-2.5 rounded-xl bg-[#0F9E9A] hover:bg-[#0C807D] text-white text-sm font-bold">Masuk Sekarang</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <label className="block space-y-1 text-xs font-bold text-[#304B47]">
              <span>Kata Sandi Baru</span>
              <input type="password" required minLength={6} maxLength={128} autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Minimal 6 karakter" className={inputClass} />
            </label>
            <label className="block space-y-1 text-xs font-bold text-[#304B47]">
              <span>Ulangi Kata Sandi Baru</span>
              <input type="password" required minLength={6} maxLength={128} autoComplete="new-password" value={confirm} onChange={e => setConfirm(e.target.value)} className={inputClass} />
            </label>
            {message && <p role="alert" className="text-xs text-red-700">{message}</p>}
            <button type="submit" disabled={busy} className="w-full py-2.5 rounded-xl bg-[#0F9E9A] hover:bg-[#0C807D] disabled:opacity-50 text-white text-sm font-bold">{busy ? 'Menyimpan...' : 'Simpan Kata Sandi'}</button>
          </form>
        )}
      </div>
    </div>
  );
};
