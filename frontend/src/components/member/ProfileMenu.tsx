import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, KeyRound, LogOut, Moon, User } from 'lucide-react';
import type { UserProfile } from '../../types';

interface ProfileMenuProps {
  user: UserProfile;
  dark: boolean;
  onToggleDark: () => void;
  onProfile: () => void;
  onChangePassword: () => void;
  onPublicPage: () => void;
  onLogout: () => void;
}

const itemClass = 'w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold text-[#304B47] hover:bg-[#F8FAF9] transition-colors text-left';

// The account photo (Google sign-up brings one); the first letter when there is none or it cannot load.
const Avatar: React.FC<{ user: UserProfile; className: string }> = ({ user, className }) => {
  const [broken, setBroken] = useState<string>();
  return user.avatar && broken !== user.avatar
    // Google refuses some photo requests that carry a referrer.
    ? <img src={user.avatar} alt="" referrerPolicy="no-referrer" onError={() => setBroken(user.avatar)} className={`${className} object-cover`} />
    : <span className={className}>{user.name.charAt(0).toUpperCase()}</span>;
};

export const ProfileMenu: React.FC<ProfileMenuProps> = ({ user, dark, onToggleDark, onProfile, onChangePassword, onPublicPage, onLogout }) => {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') { setOpen(false); trigger.current?.focus(); } };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onPointer); document.removeEventListener('keydown', onKey); };
  }, [open]);

  const choose = (action: () => void) => () => { setOpen(false); action(); };

  return (
    <div ref={root} className="relative">
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen(value => !value)}
        className="w-9 h-9 rounded-full flex hover:ring-2 hover:ring-white/80 transition-all shadow-xs"
        aria-label="Menu akun"
        aria-expanded={open}
      >
        <Avatar user={user} className="w-full h-full rounded-full bg-white text-[#0F9E9A] font-bold text-xs flex items-center justify-center" />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-64 rounded-2xl bg-white border border-[#E3ECE7] shadow-xl p-2 text-[#304B47] animate-fadeIn">
          <div className="flex items-center gap-3 p-2 pb-3 border-b border-[#E3ECE7]">
            <Avatar user={user} className="w-10 h-10 rounded-full bg-[#0F9E9A] text-white font-extrabold text-sm flex items-center justify-center shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-[#304B47] truncate">{user.name}</p>
              <p className="text-[11px] text-[#687D78] truncate" title={user.email}>{user.email}</p>
            </div>
          </div>

          <div className="py-1 space-y-0.5">
            <button type="button" onClick={choose(onProfile)} className={itemClass}><User className="w-4 h-4 text-[#0F9E9A]" />Profil Saya</button>
            <button type="button" onClick={choose(onChangePassword)} className={itemClass}><KeyRound className="w-4 h-4 text-[#0F9E9A]" />Ubah Password</button>
            <button type="button" role="switch" aria-checked={dark} onClick={onToggleDark} className={itemClass}>
              <Moon className="w-4 h-4 text-[#0F9E9A]" />
              <span className="flex-1">Mode Gelap</span>
              <span className={`w-9 h-5 rounded-full p-0.5 transition-colors ${dark ? 'bg-[#0F9E9A]' : 'bg-gray-300'}`}>
                <span className={`block w-4 h-4 rounded-full bg-[#ffffff] transition-transform ${dark ? 'translate-x-4' : ''}`} />
              </span>
            </button>
            <button type="button" onClick={choose(onPublicPage)} className={itemClass}><ExternalLink className="w-4 h-4 text-[#0F9E9A]" />Lihat Halaman Publik</button>
          </div>

          <div className="pt-1 border-t border-[#E3ECE7]">
            <button type="button" onClick={choose(onLogout)} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold text-red-700 hover:bg-red-50 transition-colors">
              <LogOut className="w-4 h-4" />Keluar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
