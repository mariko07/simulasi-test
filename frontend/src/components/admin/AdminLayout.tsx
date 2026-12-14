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
  ExternalLink, 
  Menu, 
  X, 
  UserCheck, 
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

export const AdminLayout: React.FC<AdminLayoutProps> = ({ currentView, onNavigate, onRequestAuth, onLogout, children }) => {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const state = appStore.getState();
  const currentUser = state.currentUser;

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
    { id: 'admin-settings', label: 'Pengaturan & Reset', icon: Settings },
  ];

  const handleRoleChange = (role: UserRole) => {
    if (role !== currentUser.role) onRequestAuth?.('admin-dashboard');
  };

  return (
    <div className="min-h-screen bg-[#F8FAF9] text-[#304B47] flex flex-col md:flex-row">
      {/* 1. Desktop Admin Sidebar */}
      <aside className="hidden md:flex flex-col w-64 lg:w-72 bg-white border-r border-[#E3ECE7] shrink-0 sticky top-0 h-screen overflow-y-auto">
        <div className="p-5 border-b border-[#E3ECE7] flex items-center justify-between">
          <div>
            <SimulasiTestLogo variant="dark" size="sm" />
            <p className="text-[11px] font-bold text-[#0F9E9A] mt-1.5 pl-0.5">Konsol Administrasi</p>
          </div>
        </div>

        {/* Role Demo Switcher in Sidebar */}
        <div className="p-4 mx-4 mt-3 rounded-2xl bg-[#F8FAF9] border border-[#E3ECE7] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#687D78]">Role Akun Aktif:</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#0F9E9A] text-white font-bold">
              {currentUser.role.replace('_', ' ').toUpperCase()}
            </span>
          </div>
          {onRequestAuth && <select
            value={currentUser.role}
            onChange={(e) => handleRoleChange(e.target.value as UserRole)}
            className="w-full text-xs font-semibold p-2 rounded-xl border border-[#E3ECE7] bg-white text-[#304B47] focus:outline-none focus:border-[#0F9E9A]"
          >
            <option value="super_admin">Super Admin</option>
            <option value="editor_soal">Editor Soal</option>
            <option value="reviewer">Reviewer Kurikulum</option>
            <option value="finance">Finance & Payment</option>
            <option value="customer_service">Customer Service</option>
          </select>}
        </div>

        {/* Menu Navigation */}
        <nav className="flex-1 p-4 space-y-1">
          {adminMenuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id);
                  setMobileDrawerOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-[#E5F5ED] text-[#0F9E9A] shadow-2xs'
                    : 'text-[#687D78] hover:text-[#304B47] hover:bg-[#F8FAF9]'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#0F9E9A]' : 'text-[#687D78]'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Exit Admin Links */}
        <div className="p-4 border-t border-[#E3ECE7] space-y-1.5">
          {onRequestAuth && <button
            onClick={() => {
              onRequestAuth('member-dashboard');
            }}
            className="w-full py-2 px-3 rounded-xl text-xs font-bold text-[#0F9E9A] bg-[#E5F5ED] hover:bg-[#A8DDD5]/40 transition-colors flex items-center justify-center gap-1.5"
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Lihat Sebagai Member</span>
          </button>}
          <button
            onClick={() => onNavigate('public-home')}
            className="w-full py-2 px-3 rounded-xl text-xs font-semibold text-[#687D78] hover:bg-[#F8FAF9] transition-colors flex items-center justify-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Ke Halaman Publik</span>
          </button>
          <button
            onClick={onLogout}
            className="w-full py-2 px-3 rounded-xl text-xs font-bold text-[#C53030] hover:bg-[#FFF5F5] transition-colors flex items-center justify-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* 2. Admin Content View */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Admin Header */}
        <header className="sticky top-0 z-20 bg-white border-b border-[#E3ECE7] px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileDrawerOpen(true)}
              className="md:hidden p-2 rounded-xl text-[#304B47] hover:bg-[#F8FAF9] border border-[#E3ECE7]"
              aria-label="Buka Menu Admin"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <p className="text-xs text-[#687D78]">Konsol Pusat SimulasiTest</p>
              <h2 className="text-sm font-extrabold text-[#304B47]">
                {adminMenuItems.find(i => i.id === currentView)?.label || 'Admin Panel'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-block text-[11px] font-semibold text-[#687D78]">
              Login: <strong>{currentUser.name}</strong>
            </span>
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
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1200px] w-full">
          {children}
        </main>
      </div>

      {/* Mobile Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-2xs" onClick={() => setMobileDrawerOpen(false)} />
          <div className="relative w-72 bg-white h-full p-5 shadow-2xl flex flex-col justify-between z-10 overflow-y-auto">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#E3ECE7]">
                <SimulasiTestLogo variant="dark" size="sm" />
                <button onClick={() => setMobileDrawerOpen(false)} className="p-1 text-[#687D78] cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="space-y-1">
                {adminMenuItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentView === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        onNavigate(item.id);
                        setMobileDrawerOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                        isActive ? 'bg-[#E5F5ED] text-[#0F9E9A]' : 'text-[#687D78]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="pt-4 border-t border-[#E3ECE7]">
              <button
                onClick={() => {
                  setMobileDrawerOpen(false);
                  onLogout();
                }}
                className="w-full py-2.5 rounded-xl text-xs font-bold text-[#C53030] border border-[#FED7D7] hover:bg-[#FFF5F5] flex items-center justify-center gap-2 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Keluar</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
