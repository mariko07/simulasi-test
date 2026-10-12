import React, { useState } from 'react';
import { appStore } from '../../services/store';
import { UserRole } from '../../types';
import { UserCheck, Shield, Globe, RotateCcw, ChevronDown, Check } from 'lucide-react';

interface RoleSwitcherBarProps {
  currentView: string;
  onNavigate: (view: string) => void;
}

export const RoleSwitcherBar: React.FC<RoleSwitcherBarProps> = ({ currentView, onNavigate }) => {
  const [isOpen, setIsOpen] = useState(false);
  const state = appStore.getState();
  const currentUser = state.currentUser;

  // IMPORTANT: Do not display role switcher in exam simulation room!
  if (currentView.startsWith('ujian-')) {
    return null;
  }

  const isPublic = currentView.startsWith('public-');
  const isAdmin = currentView.startsWith('admin-');
  const isMember = currentView.startsWith('member-');

  const handleSwitchToMember = () => {
    appStore.setCurrentRole('member');
    onNavigate('member-dashboard');
    setIsOpen(false);
  };

  const handleSwitchToAdmin = (role: UserRole = 'super_admin') => {
    appStore.setCurrentRole(role);
    onNavigate('admin-dashboard');
    setIsOpen(false);
  };

  const handleSwitchToPublic = () => {
    onNavigate('public-home');
    setIsOpen(false);
  };

  const handleResetData = () => {
    if (window.confirm('Reset seluruh data demo ke kondisi awal (saldo 35 poin, katalog awal, dan attempt awal)?')) {
      appStore.resetToDefault();
      onNavigate('public-home');
      setIsOpen(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-40">
      <div className="relative">
        {isOpen && (
          <div className="absolute bottom-full right-0 mb-3 w-80 bg-white rounded-2xl shadow-xl border border-[#E3ECE7] p-3 text-sm z-50">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#E3ECE7]">
              <div>
                <p className="font-bold text-[#304B47]">Akses Demo Prototype</p>
                <p className="text-xs text-[#687D78]">Pilih area dan peran demonstrasi</p>
              </div>
              <button
                onClick={handleResetData}
                title="Reset Data Demo ke Awal"
                className="flex items-center gap-1 text-xs text-amber-700 bg-amber-50 hover:bg-amber-100 px-2 py-1 rounded-lg transition-colors border border-amber-200"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Data</span>
              </button>
            </div>

            <div className="space-y-1">
              {/* Option 1: Public */}
              <button
                onClick={handleSwitchToPublic}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-colors ${
                  isPublic ? 'bg-[#F8FAF9] text-[#0F9E9A] font-semibold border border-[#A8DDD5]' : 'hover:bg-[#F8FAF9] text-[#304B47]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-[#E5F5ED] text-[#0F9E9A] flex items-center justify-center">
                    <Globe className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold leading-tight">Area Public</p>
                    <p className="text-[11px] text-[#687D78]">Landing page, lead & katalog publik</p>
                  </div>
                </div>
                {isPublic && <Check className="w-4 h-4 text-[#0F9E9A]" />}
              </button>

              {/* Option 2: Member Demo */}
              <button
                onClick={handleSwitchToMember}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-colors ${
                  isMember ? 'bg-[#E5F5ED] text-[#0F9E9A] font-semibold border border-[#0F9E9A]' : 'hover:bg-[#F8FAF9] text-[#304B47]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-[#A8DDD5] text-[#304B47] flex items-center justify-center">
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold leading-tight">Member Demo</p>
                    <p className="text-[11px] text-[#687D78]">Budi Pratama · Saldo: {currentUser.points} Poin</p>
                  </div>
                </div>
                {isMember && <Check className="w-4 h-4 text-[#0F9E9A]" />}
              </button>

              {/* Option 3: Admin Demo */}
              <button
                onClick={() => handleSwitchToAdmin('super_admin')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-colors ${
                  isAdmin ? 'bg-[#FFE5D6] text-[#DD6B20] font-semibold border border-[#FBD38D]' : 'hover:bg-[#F8FAF9] text-[#304B47]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-[#FFE5D6] text-[#DD6B20] flex items-center justify-center">
                    <Shield className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold leading-tight">Admin Demo</p>
                    <p className="text-[11px] text-[#687D78]">Super Admin · Bank Soal, Order, Member</p>
                  </div>
                </div>
                {isAdmin && <Check className="w-4 h-4 text-[#DD6B20]" />}
              </button>
            </div>

            <div className="mt-2 pt-2 border-t border-[#E3ECE7] flex items-center justify-between text-[11px] text-[#687D78]">
              <span>Mode Ujian menyembunyikan bar ini.</span>
              <button
                onClick={() => setIsOpen(false)}
                className="text-[#0F9E9A] font-semibold hover:underline"
              >
                Tutup
              </button>
            </div>
          </div>
        )}

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-white text-[#304B47] border border-[#0F9E9A] shadow-lg hover:shadow-xl hover:bg-[#E5F5ED]/40 transition-all duration-200 text-xs font-semibold"
          aria-label="Buka Pengalih Role Demo"
        >
          <div className="w-2.5 h-2.5 rounded-full bg-[#0F9E9A]" />
          <span>
            {isPublic ? 'Mode: Publik' : isMember ? 'Mode: Member' : 'Mode: Admin'}
          </span>
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>
    </div>
  );
};
