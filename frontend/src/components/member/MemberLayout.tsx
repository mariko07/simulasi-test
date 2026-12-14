import React, { useState } from 'react';
import { appStore } from '../../services/store';
import { 
  LayoutDashboard, 
  BookOpen, 
  FolderCheck, 
  Coins, 
  Receipt, 
  History, 
  TrendingUp, 
  Trophy, 
  User, 
  HelpCircle, 
  Menu, 
  X, 
  ExternalLink, 
  LogOut, 
  Bell,
  ChevronRight
} from 'lucide-react';
import { SimulasiTestLogo } from '../common/SimulasiTestLogo';

interface MemberLayoutProps {
  currentView: string;
  onNavigate: (view: string, param?: string) => void;
  onLogout: () => void;
  children: React.ReactNode;
}

export const MemberLayout: React.FC<MemberLayoutProps> = ({ currentView, onNavigate, onLogout, children }) => {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const state = appStore.getState();
  const currentUser = state.currentUser;

  const menuItems = [
    { id: 'member-dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'member-catalog', label: 'Katalog Tryout', icon: BookOpen },
    { id: 'member-my-packages', label: 'Paket Saya', icon: FolderCheck },
    { id: 'member-topup', label: 'Poin & Top Up', icon: Coins },
    { id: 'member-transactions', label: 'Riwayat Transaksi', icon: Receipt },
    { id: 'member-simulations', label: 'Riwayat Simulasi', icon: History },
    { id: 'member-progress', label: 'Progres Belajar', icon: TrendingUp },
    { id: 'member-leaderboard', label: 'Leaderboard', icon: Trophy },
    { id: 'member-profile', label: 'Profil Saya', icon: User },
    { id: 'member-help', label: 'Pusat Bantuan', icon: HelpCircle },
  ];

  const handleMenuClick = (viewId: string) => {
    onNavigate(viewId);
    setMobileDrawerOpen(false);
  };

  return (
    <div className="min-h-screen bg-white text-[#304B47] flex flex-col md:flex-row">
      {/* 1. Desktop & Tablet Sidebar */}
      <aside className="hidden md:flex flex-col w-64 lg:w-72 bg-[#0F9E9A] border-r border-[#096B68]/40 text-white shrink-0 sticky top-0 h-screen overflow-y-auto">
        {/* Brand Area */}
        <div className="p-6 border-b border-white/15 flex items-center justify-between">
          <button
            onClick={() => onNavigate('public-home')}
            className="hover:opacity-90 transition-opacity cursor-pointer text-left"
            aria-label="ZonaTest.id Beranda"
          >
            <SimulasiTestLogo variant="light" size="md" />
          </button>
        </div>

        {/* User Card Mini */}
        <div className="p-4 mx-4 mt-4 rounded-2xl bg-white/10 border border-white/20 space-y-2 backdrop-blur-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white text-[#0F9E9A] font-bold flex items-center justify-center text-sm shadow-xs">
              {currentUser.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-white truncate">{currentUser.name}</p>
              <p className="text-[11px] text-[#C2F0EB] truncate">{currentUser.email}</p>
            </div>
          </div>
          <div className="pt-2 border-t border-white/15 flex items-center justify-between">
            <span className="text-[11px] text-[#C2F0EB]">Saldo Poin:</span>
            <span className="text-xs font-extrabold text-[#FFF1C9] tabular-nums">{currentUser.points} Poin</span>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 p-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleMenuClick(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-white text-[#0F9E9A] shadow-sm font-extrabold'
                    : 'text-[#E6F7F6] hover:text-white hover:bg-white/15'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#0F9E9A]' : 'text-[#C2F0EB]'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer Link to Public Area */}
        <div className="p-4 border-t border-white/15 space-y-2">
          <button
            onClick={() => onNavigate('public-home')}
            className="w-full py-2.5 px-3 rounded-xl text-xs font-semibold text-[#E6F7F6] hover:text-white hover:bg-white/15 flex items-center justify-between transition-colors"
          >
            <span className="flex items-center gap-2">
              <ExternalLink className="w-3.5 h-3.5 text-[#C2F0EB]" />
              <span>Lihat Halaman Publik</span>
            </span>
          </button>
          <button
            onClick={onLogout}
            className="w-full py-2.5 px-3 rounded-xl text-xs font-bold text-white bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center gap-2 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* 2. Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 bg-[#0F9E9A] border-b border-[#096B68]/40 px-4 sm:px-6 py-3 flex items-center justify-between gap-4 text-white shadow-xs">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileDrawerOpen(true)}
              className="md:hidden p-2 rounded-xl text-white hover:bg-white/15 border border-white/25 transition-colors"
              aria-label="Buka Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-sm font-extrabold text-white leading-none">
                Halo, {currentUser.name} 👋
              </h2>
              <p className="text-[11px] text-[#E6F7F6] mt-0.5 hidden sm:block">
                Selamat berlatih. Pantau perkembangan nilai tryout Anda secara rutin.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Points pill with instant Top Up CTA */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 text-white border border-white/25 backdrop-blur-xs">
              <Coins className="w-3.5 h-3.5 text-[#FFF1C9]" />
              <span className="text-xs font-extrabold tabular-nums font-mono text-white">{currentUser.points} Poin</span>
              <button
                onClick={() => onNavigate('member-topup')}
                className="text-[11px] font-bold bg-white text-[#0F9E9A] hover:bg-[#F8FAF9] px-2.5 py-0.5 rounded-full transition-colors ml-1 shadow-xs"
              >
                + Top Up
              </button>
            </div>

            {/* Quick Profile Icon */}
            <button
              onClick={() => onNavigate('member-profile')}
              className="w-9 h-9 rounded-full bg-white text-[#0F9E9A] font-bold text-xs flex items-center justify-center hover:ring-2 hover:ring-white/80 transition-all shadow-xs"
              title="Pengaturan Profil"
            >
              {currentUser.name.charAt(0)}
            </button>
          </div>
        </header>

        {/* View Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1200px] w-full pb-24 md:pb-8">
          {children}
        </main>

        {/* 3. Mobile Bottom Navigation Bar (Hidden in Exam Room!) */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-[#E3ECE7] px-2 py-1.5 flex items-center justify-around shadow-lg">
          {[
            { id: 'member-dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'member-catalog', label: 'Katalog', icon: BookOpen },
            { id: 'member-my-packages', label: 'Paket', icon: FolderCheck },
            { id: 'member-topup', label: 'Top Up', icon: Coins },
            { id: 'member-profile', label: 'Profil', icon: User },
          ].map((b) => {
            const Icon = b.icon;
            const isActive = currentView === b.id;
            return (
              <button
                key={b.id}
                onClick={() => handleMenuClick(b.id)}
                className={`flex flex-col items-center gap-1 p-1.5 rounded-xl text-[10px] font-bold transition-colors ${
                  isActive ? 'text-[#0F9E9A]' : 'text-[#687D78] hover:text-[#304B47]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{b.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Mobile Sidebar Slide-Over Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-2xs" onClick={() => setMobileDrawerOpen(false)} />
          <div className="relative w-72 bg-[#0F9E9A] text-white h-full p-5 shadow-2xl flex flex-col justify-between z-10 overflow-y-auto">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-white/15">
                <SimulasiTestLogo variant="light" size="sm" />
                <button onClick={() => setMobileDrawerOpen(false)} className="p-1 text-[#C2F0EB] hover:text-white transition-colors cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-3 bg-white/10 border border-white/20 rounded-xl text-xs space-y-1 backdrop-blur-xs">
                <p className="font-bold text-white">{currentUser.name}</p>
                <p className="text-[#C2F0EB]">{currentUser.email}</p>
                <p className="font-bold text-[#FFF1C9] pt-1">Saldo: {currentUser.points} Poin</p>
              </div>

              <nav className="space-y-1">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentView === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleMenuClick(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                        isActive ? 'bg-white text-[#0F9E9A] font-extrabold shadow-sm' : 'text-[#E6F7F6] hover:bg-white/15'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${isActive ? 'text-[#0F9E9A]' : 'text-[#C2F0EB]'}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="pt-4 border-t border-white/15 space-y-2">
              <button
                onClick={() => {
                  setMobileDrawerOpen(false);
                  onLogout();
                }}
                className="w-full py-2.5 rounded-xl bg-white/10 border border-white/20 text-xs font-bold text-white hover:bg-white/20 flex items-center justify-center gap-2 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Keluar</span>
              </button>
              <button
                onClick={() => {
                  setMobileDrawerOpen(false);
                  onNavigate('public-home');
                }}
                className="w-full py-2.5 rounded-xl border border-white/20 text-xs font-bold text-[#E6F7F6] hover:bg-white/15 flex items-center justify-center gap-2 transition-colors"
              >
                <ExternalLink className="w-4 h-4 text-[#C2F0EB]" />
                <span>Ke Halaman Publik</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
