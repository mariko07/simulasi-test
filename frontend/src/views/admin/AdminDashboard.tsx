import React, { useEffect } from 'react';
import { formatDateTime } from '../../services/dateFormat';
import { appStore } from '../../services/store';
import { businessClient } from '../../services/businessClient';
import { 
  Users, 
  CreditCard, 
  Coins, 
  Package, 
  History, 
  TrendingUp, 
  ArrowUpRight, 
  Clock, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';

interface AdminDashboardProps {
  onNavigate: (view: string, param?: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
  useEffect(() => {
    const refresh = () => businessClient.adminData().then(data => appStore.setBusinessData(data)).catch(() => {});
    refresh(); const interval = window.setInterval(refresh, 30_000); return () => window.clearInterval(interval);
  }, []);
  const state = appStore.getState();

  const totalMembers = state.users.filter(u => u.role === 'member' && !u.email.endsWith('@local.invalid')).length;
  const activeMembers = state.users.filter(u => u.role === 'member' && !u.email.endsWith('@local.invalid') && u.status === 'active').length;

  const paidOrders = state.orders.filter(o => o.status === 'paid' && !o.isSimulation);
  const totalTopUpRupiah = paidOrders.reduce((acc, curr) => acc + curr.rupiahAmount, 0);

  const purchaseLedgers = state.ledgers.filter(l => l.type === 'package_purchase');
  const pointsConsumed = purchaseLedgers.reduce((acc, curr) => acc + Math.abs(curr.pointsDelta), 0);

  const pointsInCirculation = state.users
    .filter(u => u.role === 'member' && !u.email.endsWith('@local.invalid'))
    .reduce((acc, curr) => acc + curr.points, 0);

  const totalPackagesSold = state.userPackages.length;
  const totalCompletedAttempts = state.attempts.filter(a => a.status === 'completed').length;

  const recentOrders = state.orders.slice(0, 5);
  const recentLedgers = state.ledgers.slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#304B47]">Dashboard Operasional & Finansial</h1>
          <p className="text-xs text-[#687D78]">
            Ringkasan data transaksi, keaktifan member, dan konsumsi poin sistem secara real-time.
          </p>
        </div>
        <span className="text-xs font-bold text-[#0F9E9A] bg-[#E5F5ED] px-3 py-1.5 rounded-xl border border-[#A8DDD5] self-start sm:self-auto">
          Data MySQL Terkini
        </span>
      </div>

      {/* 8 Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Metric 1: Members */}
        <div className="p-6 rounded-3xl bg-white border border-[#E3ECE7] shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#687D78]">Member Terdaftar</span>
            <Users className="w-4 h-4 text-[#0F9E9A]" />
          </div>
          <p className="text-3xl font-black text-[#304B47] font-mono tabular-nums">{totalMembers}</p>
          <p className="text-[11px] text-[#687D78]">{activeMembers} berstatus aktif, {totalMembers - activeMembers} ditangguhkan</p>
        </div>

        {/* Metric 2: Total Penerimaan Top Up (Rp) */}
        <div className="p-6 rounded-3xl bg-white border border-[#E3ECE7] shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#687D78]">Penerimaan Kas Top Up</span>
            <CreditCard className="w-4 h-4 text-[#0F9E9A]" />
          </div>
          <p className="text-2xl font-black text-[#0F9E9A] font-mono tabular-nums">
            Rp{totalTopUpRupiah.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-[#687D78]">{paidOrders.length} transaksi pembayaran lunas</p>
        </div>

        {/* Metric 3: Poin Terpakai */}
        <div className="p-6 rounded-3xl bg-white border border-[#E3ECE7] shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#687D78]">Poin Terpakai (Konsumsi)</span>
            <Coins className="w-4 h-4 text-[#DD6B20]" />
          </div>
          <p className="text-3xl font-black text-[#DD6B20] font-mono tabular-nums">{pointsConsumed} Poin</p>
          <p className="text-[11px] text-[#687D78]">Dari pembelian akses paket ujian</p>
        </div>

        {/* Metric 4: Saldo Poin Beredar */}
        <div className="p-6 rounded-3xl bg-white border border-[#E3ECE7] shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#687D78]">Saldo Poin Beredar</span>
            <TrendingUp className="w-4 h-4 text-[#2B6CB0]" />
          </div>
          <p className="text-3xl font-black text-[#2B6CB0] font-mono tabular-nums">{pointsInCirculation} Poin</p>
          <p className="text-[11px] text-[#687D78]">Saldo internal pada dompet member</p>
        </div>

        {/* Metric 5: Paket Terjual */}
        <div className="p-6 rounded-3xl bg-white border border-[#E3ECE7] shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#687D78]">Paket Dibuka / Dibeli</span>
            <Package className="w-4 h-4 text-[#0F9E9A]" />
          </div>
          <p className="text-3xl font-black text-[#304B47] font-mono tabular-nums">{totalPackagesSold}</p>
          <p className="text-[11px] text-[#687D78]">Akses paket tercatat di sistem</p>
        </div>

        {/* Metric 6: Attempt Selesai */}
        <div className="p-6 rounded-3xl bg-white border border-[#E3ECE7] shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#687D78]">Simulasi Diselesaikan</span>
            <History className="w-4 h-4 text-[#0F9E9A]" />
          </div>
          <p className="text-3xl font-black text-[#304B47] font-mono tabular-nums">{totalCompletedAttempts}</p>
          <p className="text-[11px] text-[#687D78]">Attempt resmi tercatat</p>
        </div>

        {/* Metric 7: Bank Soal Terbit */}
        <div className="p-6 rounded-3xl bg-white border border-[#E3ECE7] shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#687D78]">Soal Terverifikasi</span>
            <CheckCircle2 className="w-4 h-4 text-[#0F9E9A]" />
          </div>
          <p className="text-3xl font-black text-[#304B47] font-mono tabular-nums">{state.verifiedQuestionCount || 0}</p>
          <p className="text-[11px] text-[#687D78]">Tersebar di {state.categories.length} kategori</p>
        </div>

        {/* Metric 8: Lead Lembaga */}
        <div className="p-6 rounded-3xl bg-white border border-[#E3ECE7] shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#687D78]">Lead Kerjasama Masuk</span>
            <ArrowUpRight className="w-4 h-4 text-[#0F9E9A]" />
          </div>
          <p className="text-3xl font-black text-[#0F9E9A] font-mono tabular-nums">{state.leads.length}</p>
          <p className="text-[11px] text-[#687D78]">Institusi & bimbel mitra</p>
        </div>
      </div>

      {/* Financial Clarification Callout */}
      <div className="p-4 rounded-2xl bg-[#F8FAF9] border border-[#E3ECE7] text-xs text-[#687D78] leading-relaxed">
        <strong>Pemberitahuan Akuntansi Finansial:</strong> Pendapatan riil kas hanya dihitung dari transaksi pembayaran Top Up Rupiah ({paidOrders.length} order senilai Rp{totalTopUpRupiah.toLocaleString('id-ID')}). Penggunaan poin oleh member ({pointsConsumed} Poin) merupakan realisasi penggunaan kuota internal dan bukan pendapatan uang tunai terpisah.
      </div>

      {/* Split Grid: Recent Orders & Operational Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Orders (7 cols) */}
        <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-[#E3ECE7] shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E3ECE7]">
            <h3 className="text-sm font-bold text-[#304B47]">Transaksi Top Up Terkini</h3>
            <button
              onClick={() => onNavigate('admin-orders')}
              className="text-xs font-bold text-[#0F9E9A] hover:underline"
            >
              Lihat Semua Transaksi →
            </button>
          </div>

          <div className="divide-y divide-[#E3ECE7]">
            {recentOrders.map((o) => (
              <div key={o.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-bold text-[#304B47]">{o.userName}</p>
                  <p className="text-[11px] text-[#687D78] font-mono">{o.orderNumber} · {formatDateTime(o.createdAt)}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-[#304B47]">Rp{o.rupiahAmount.toLocaleString('id-ID')}</p>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    o.status === 'paid' ? 'bg-[#E5F5ED] text-[#0F9E9A]' :
                    o.status === 'failed' ? 'bg-red-50 text-red-700' :
                    'bg-amber-50 text-amber-800'
                  }`}>
                    {o.status.toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Operational Activity Feed (5 cols) */}
        <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-[#E3ECE7] shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E3ECE7]">
            <h3 className="text-sm font-bold text-[#304B47]">Log Aktivitas Ledger</h3>
            <button
              onClick={() => onNavigate('admin-ledger')}
              className="text-xs font-bold text-[#0F9E9A] hover:underline"
            >
              Buku Kas →
            </button>
          </div>

          <div className="space-y-3">
            {recentLedgers.map((l) => (
              <div key={l.id} className="p-3 rounded-2xl bg-[#F8FAF9] border border-[#E3ECE7] text-xs space-y-1">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-[#304B47]">{l.userName}</span>
                  <span className={`font-mono font-bold ${l.pointsDelta > 0 ? 'text-[#0F9E9A]' : 'text-red-600'}`}>
                    {l.pointsDelta > 0 ? `+${l.pointsDelta}` : l.pointsDelta} Poin
                  </span>
                </div>
                <p className="text-[11px] text-[#687D78] line-clamp-1">{l.description}</p>
                <p className="text-[10px] text-[#687D78] pt-1">{formatDateTime(l.createdAt)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
