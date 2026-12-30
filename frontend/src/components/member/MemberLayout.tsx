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
  PanelLeftClose, 
  PanelLeftOpen, 
  X, 
  Bell,
  ChevronRight
} from 'lucide-react';
import { SimulasiTestLogo } from '../common/SimulasiTestLogo';
import { ProfileMenu } from './ProfileMenu';
import { ChangePasswordModal } from './ChangePasswordModal';

interface MemberLayoutProps {
  currentView: string;
  onNavigate: (view: string, param?: string) => void;
  onLogout: () => void;
  children: React.ReactNode;
}

export const MemberLayout: React.FC<MemberLayoutProps> = ({ currentView, onNavigate, onLogout, children }) => {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  // Desktop only; remembered in this browser. Phones use the drawer instead.
  const [sidebarHidden, setSidebarHidden] = useState(() => localStorage.getItem('member-sidebar-hidden') === '1');
  const toggleSidebar = () => {
    localStorage.setItem('member-sidebar-hidden', sidebarHidden ? '0' : '1');
    setSidebarHidden(!sidebarHidden);
  };
  // Member area only; remembered in this browser.
  const [dark, setDark] = useState(() => localStorage.getItem('member-theme') === 'dark');
  const toggleDark = () => {
    localStorage.setItem('member-theme', dark ? 'light' : 'dark');
    setDark(!dark);
  };
  const [changingPassword, setChangingPassword] = useState(false);
  const state = appStore.getState();
  const currentUser = state.currentUser;

  const menuItems = [
    { id: 'member-dashboard', label: 'Dashboard', icon: LayoutDashboard, title: 'Dashboard' },
    { id: 'member-catalog', label: 'Katalog Tryout', icon: BookOpen, title: 'Katalog Tryout CBT' },
    { id: 'member-my-packages', label: 'Paket Saya', icon: FolderCheck, title: 'Paket Tryout Saya' },
    { id: 'member-topup', label: 'Poin & Top Up', icon: Coins, title: 'Beli & Top Up Poin' },
    { id: 'member-transactions', label: 'Riwayat Transaksi', icon: Receipt, title: 'Riwayat Transaksi Top Up' },
    { id: 'member-simulations', label: 'Riwayat Simulasi', icon: History, title: 'Riwayat Simulasi Ujian' },
    { id: 'member-progress', label: 'Progres Belajar', icon: TrendingUp, title: 'Progres & Analisis Belajar' },
    { id: 'member-leaderboard', label: 'Leaderboard', icon: Trophy, title: 'Leaderboard Ujian' },
    { id: 'member-profile', label: 'Profil Saya', icon: User, title: 'Pengaturan Profil & Akun' },
    { id: 'member-help', label: 'Pusat Bantuan', icon: HelpCircle, title: 'Pusat Bantuan & Tiket Support' },
  ];

  const handleMenuClick = (viewId: string) => {
    onNavigate(viewId);
    setMobileDrawerOpen(false);
  };

  return (
    <div className={`min-h-screen bg-white text-[#304B47] flex flex-col md:flex-row ${dark ? 'theme-dark' : ''}`}>
      {/* 1. Desktop & Tablet Sidebar */}
      <aside id="member-sidebar" className={`hidden ${sidebarHidden ? '' : 'md:flex'} flex-col w-52 lg:w-56 bg-[#0F9E9A] border-r border-[#096B68]/40 text-white shrink-0 sticky top-0 h-screen overflow-y-auto`}>
        {/* Brand Area */}
        <div className="px-4 py-4 border-b border-white/15 flex items-center justify-between">
          <button
            onClick={() => onNavigate('public-home')}
            className="hover:opacity-90 transition-opacity cursor-pointer text-left"
            aria-label="ZonaTest.id Beranda"
          >
            <SimulasiTestLogo variant="light" size="sm" />
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 p-3 space-y-1">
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

      </aside>

      {/* 2. Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 bg-[#0F9E9A] border-b border-[#096B68]/40 px-4 sm:px-6 py-3 flex items-center justify-between gap-2 sm:gap-4 text-white shadow-xs">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileDrawerOpen(true)}
              className="md:hidden p-2 rounded-xl text-white hover:bg-white/15 border border-white/25 transition-colors"
              aria-label="Buka Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={toggleSidebar}
              className="hidden md:flex p-2 rounded-xl text-white hover:bg-white/15 border border-white/25 transition-colors"
              aria-label={sidebarHidden ? 'Tampilkan sidebar' : 'Sembunyikan sidebar'}
              title={sidebarHidden ? 'Tampilkan sidebar' : 'Sembunyikan sidebar'}
              aria-expanded={!sidebarHidden}
              aria-controls="member-sidebar"
            >
              {sidebarHidden ? <PanelLeftOpen className="w-5 h-5" /> : <PanelLeftClose className="w-5 h-5" />}
            </button>
            <h1 className="min-w-0 text-sm sm:text-lg font-extrabold text-white leading-tight">
              {menuItems.find(item => item.id === currentView)?.title}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Points pill with instant Top Up CTA */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 text-white border border-white/25 backdrop-blur-xs whitespace-nowrap">
              <Coins className="w-3.5 h-3.5 text-[#FFF1C9]" />
              <span className="text-xs font-extrabold tabular-nums font-mono text-white">{currentUser.points} Poin</span>
              <button
                onClick={() => onNavigate('member-topup')}
                className="hidden sm:block text-[11px] font-bold bg-white text-[#0F9E9A] hover:bg-[#F8FAF9] px-2.5 py-0.5 rounded-full transition-colors ml-1 shadow-xs"
              >
                + Top Up
              </button>
            </div>

            <ProfileMenu
              user={currentUser}
              dark={dark}
              onToggleDark={toggleDark}
              onProfile={() => onNavigate('member-profile')}
              onChangePassword={() => setChangingPassword(true)}
              onPublicPage={() => onNavigate('public-home')}
              onLogout={onLogout}
            />
          </div>
        </header>

        {/* View Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 w-full pb-24 md:pb-8">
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

      {changingPassword && <ChangePasswordModal onClose={() => setChangingPassword(false)} />}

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
          </div>
        </div>
      )}
    </div>
  );
};
