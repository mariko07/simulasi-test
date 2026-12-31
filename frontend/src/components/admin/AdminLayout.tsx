import React, { useState } from 'react';
import { appStore } from '../../services/store';
import { UserRole } from '../../types';
import { 
  LayoutDashboard, 
  Users, 
  Database, 
  Upload, 
  Package, 
  CreditCard, 
  BookOpen, 
  ShieldAlert, 
  Settings, 
  Menu, 
  X, 
  FileText, 
  MessageSquare,
  HelpCircle,
  TrendingUp,
  RotateCcw,
  LogOut
} from 'lucide-react';
import { SimulasiTestLogo } from '../common/SimulasiTestLogo';

interface AdminLayoutProps {
  currentView: string;
  onNavigate: (view: string, param?: string) => void;
  // Optional: only the member-site demo shortcuts (role switcher, view as member) need it. The backoffice passes none.
  onRequestAuth?: (view: string) => void;
  onLogout: () => void;
  children: React.ReactNode;
}

const MENU_GROUPS = [
  { label: 'Ringkasan', ids: ['admin-dashboard', 'admin-members'] },
  { label: 'Soal & Paket', ids: ['admin-questions', 'admin-import-questions', 'admin-packages'] },
  { label: 'Keuangan', ids: ['admin-orders', 'admin-ledger'] },
  { label: 'Layanan', ids: ['admin-articles', 'admin-leads', 'admin-tickets'] },
  { label: 'Sistem', ids: ['admin-roles', 'admin-settings'] },
];

export const AdminLayout: React.FC<AdminLayoutProps> = ({ currentView, onNavigate, onRequestAuth, onLogout, children }) => {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const state = appStore.getState();
  const currentUser = state.currentUser;
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 11 ? 'Selamat pagi' : hour < 15 ? 'Selamat siang' : hour < 18 ? 'Selamat sore' : 'Selamat malam';
  const today = now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  const adminMenuItems = [
    { id: 'admin-dashboard', label: 'Dashboard & Statistik', icon: LayoutDashboard },
    { id: 'admin-members', label: 'Manajemen Member', icon: Users },
    { id: 'admin-questions', label: 'Bank Soal CBT', icon: Database },
    { id: 'admin-import-questions', label: 'Import Naskah Soal', icon: Upload },
    { id: 'admin-packages', label: 'Paket Tryout', icon: Package },
    { id: 'admin-orders', label: 'Transaksi & Payment', icon: CreditCard },
    { id: 'admin-ledger', label: 'Ledger Poin & Koreksi', icon: TrendingUp },
    { id: 'admin-articles', label: 'CMS Artikel & SEO', icon: FileText },
    { id: 'admin-leads', label: 'Lead Kerjasama Lembaga', icon: MessageSquare },
    { id: 'admin-tickets', label: 'Tiket Bantuan', icon: HelpCircle },
    { id: 'admin-roles', label: 'Matriks Hak Akses (Role)', icon: ShieldAlert },
    { id: 'admin-settings', label: 'Pengaturan', icon: Settings },
  ];

  const handleRoleChange = (role: UserRole) => {
    if (role !== currentUser.role) onRequestAuth?.('admin-dashboard');
  };

  // Shared by the desktop sidebar and the mobile drawer
  const menu = MENU_GROUPS.map((group) => (
    <div key={group.label} className="space-y-0.5">
      <p className="px-3.5 pb-1 text-[10px] font-extrabold uppercase tracking-widest text-[#C2F0EB]/80">{group.label}</p>
      {adminMenuItems.filter((item) => group.ids.includes(item.id)).map((item) => {
        const Icon = item.icon;
        const isActive = currentView === item.id;
        return (
          <button
            key={item.id}
            onClick={() => {
              onNavigate(item.id);
              setMobileDrawerOpen(false);
            }}
            aria-current={isActive ? 'page' : undefined}
            className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-[13px] text-left font-bold transition-all ${
              isActive
                ? 'bg-white text-[#0F9E9A] shadow-sm font-extrabold'
                : 'text-[#E6F7F6] hover:text-white hover:bg-white/15'
            }`}
          >
            <Icon className={`w-[18px] h-[18px] shrink-0 ${isActive ? 'text-[#0F9E9A]' : 'text-[#C2F0EB]'}`} />
            <span className="truncate">{item.label}</span>
          </button>
        );
      })}
    </div>
  ));

  return (
    <div className="min-h-screen bg-[#F8FAF9] text-[#304B47] flex flex-col md:flex-row">
      {/* 1. Desktop Admin Sidebar */}
      <aside className="hidden md:flex flex-col w-60 lg:w-64 bg-[#0F9E9A] border-r border-[#096B68]/40 text-white shrink-0 sticky top-0 h-screen overflow-y-auto">
        <div className="px-4 py-4 border-b border-white/15">
          <SimulasiTestLogo variant="light" size="sm" />
          <div className="mt-2 flex items-center gap-2">
            <span className="text-[11px] font-bold text-[#E6F7F6]">Konsol Administrasi</span>
            <span className="text-[9px] px-2 py-0.5 rounded-full bg-white/15 border border-white/25 font-extrabold uppercase tracking-wide">
              {currentUser.role.replace('_', ' ')}
            </span>
          </div>
          {/* Role demo switcher */}
          {onRequestAuth && <select
            value={currentUser.role}
            onChange={(e) => handleRoleChange(e.target.value as UserRole)}
            className="mt-2 w-full text-xs font-semibold p-2 rounded-xl border border-white/25 bg-white text-[#304B47] focus:outline-none"
          >
            <option value="super_admin">Super Admin</option>
            <option value="editor_soal">Editor Soal</option>
            <option value="reviewer">Reviewer Kurikulum</option>
            <option value="finance">Finance & Payment</option>
            <option value="customer_service">Customer Service</option>
          </select>}
        </div>

        <nav className="flex-1 p-3 space-y-3">{menu}</nav>
      </aside>

      {/* 2. Admin Content View */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Admin Header */}
        <header className="sticky top-0 z-20 bg-white border-b border-[#E3ECE7] px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileDrawerOpen(true)}
              className="md:hidden p-2 rounded-xl text-[#304B47] hover:bg-[#F8FAF9] border border-[#E3ECE7]"
              aria-label="Buka Menu Admin"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-[#304B47] truncate">{greeting}, {currentUser.name}</p>
              <p className="text-xs text-[#687D78] truncate">{today}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {onRequestAuth && <button
              onClick={() => {
                onRequestAuth('member-dashboard');
              }}
              className="px-3 py-1.5 rounded-xl bg-[#F8FAF9] hover:bg-[#E5F5ED] border border-[#E3ECE7] text-xs font-bold text-[#304B47] transition-colors"
            >
              Beralih ke Member
            </button>}
            <button
              onClick={onLogout}
              className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#FFF5F5] border border-[#E3ECE7] text-xs font-bold text-[#C53030] transition-colors flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </header>

        {/* Viewport Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 w-full">
          {children}
        </main>
      </div>

      {/* Mobile Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-2xs" onClick={() => setMobileDrawerOpen(false)} />
          <div className="relative w-72 bg-[#0F9E9A] text-white h-full p-5 shadow-2xl z-10 overflow-y-auto space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/15">
              <SimulasiTestLogo variant="light" size="sm" />
              <button onClick={() => setMobileDrawerOpen(false)} className="p-1 text-[#C2F0EB] hover:text-white cursor-pointer" aria-label="Tutup Menu Admin">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="space-y-3">{menu}</nav>
          </div>
        </div>
      )}
    </div>
  );
};
