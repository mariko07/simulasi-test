import React, { useState } from 'react';
import { Eye, EyeOff, X } from 'lucide-react';
import { authClient } from '../../services/authClient';
import { toast } from '../../services/toast';

const inputClass = 'w-full px-3.5 py-2.5 rounded-xl border border-[#E3ECE7] text-sm text-[#304B47] focus:outline-none focus:border-[#0F9E9A]';

export const ChangePasswordModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [visible, setVisible] = useState<Record<string, boolean>>({});

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (saving) return;
    if (newPassword !== repeat) { setError('Ulangi password baru belum sama.'); return; }
    setSaving(true); setError('');
    try {
      await authClient.changePassword(currentPassword, newPassword);
      toast.success('Password berhasil diubah');
      onClose();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Gagal mengubah password'); }
    finally { setSaving(false); }
  };

  const fields = [
    { label: 'Password Lama', value: currentPassword, set: setCurrentPassword, autoComplete: 'current-password', minLength: 1 },
    { label: 'Password Baru (min. 6 karakter)', value: newPassword, set: setNewPassword, autoComplete: 'new-password', minLength: 6 },
    { label: 'Ulangi Password Baru', value: repeat, set: setRepeat, autoComplete: 'new-password', minLength: 6 },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#304B47]/40 backdrop-blur-xs" onClick={onClose} />
      <form onSubmit={handleSubmit} role="dialog" aria-modal="true" aria-label="Ubah password" className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-[#E3ECE7] p-6 z-10 space-y-3 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-2 border-b border-[#E3ECE7]">
          <h3 className="text-base font-extrabold text-[#304B47]">Ubah Password</h3>
          <button type="button" onClick={onClose} aria-label="Tutup" className="p-1.5 rounded-lg hover:bg-[#F8FAF9]"><X className="w-4 h-4" /></button>
        </div>
        {fields.map((field, index) => (
          <div key={field.label} className="space-y-1">
            <label htmlFor={`password-${index}`} className="block text-xs font-bold text-[#304B47]">{field.label}</label>
            <div className="relative">
              <input id={`password-${index}`} type={visible[field.label] ? 'text' : 'password'} required autoFocus={index === 0} minLength={field.minLength} maxLength={128} autoComplete={field.autoComplete} autoCapitalize="none" spellCheck={false} value={field.value} onChange={event => field.set(event.target.value)} className={`${inputClass} pr-11`} />
              <button type="button" onClick={() => setVisible(current => ({ ...current, [field.label]: !current[field.label] }))} aria-label={`${visible[field.label] ? 'Sembunyikan' : 'Tampilkan'} ${field.label}`} aria-pressed={Boolean(visible[field.label])} className="absolute right-1.5 top-1/2 -translate-y-1/2 p-2 rounded-lg text-[#687D78] hover:bg-[#F8FAF9]">
                {visible[field.label] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
        ))}
        <p className="text-[11px] text-[#687D78]">Perangkat lain yang masih login akan otomatis keluar. Masuk dengan Google? Buat password lewat "Lupa sandi" di halaman masuk.</p>
        {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
        <button type="submit" disabled={saving} className="w-full py-2.5 rounded-xl bg-[#0F9E9A] hover:bg-[#0C807D] disabled:opacity-50 text-white font-bold text-xs">{saving ? 'Menyimpan...' : 'Simpan Password'}</button>
      </form>
    </div>
  );
};
