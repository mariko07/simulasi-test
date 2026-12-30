import React, { useState } from 'react';
import { formatDate, formatDateTime } from '../../services/dateFormat';
import { appStore } from '../../services/store';
import { businessClient } from '../../services/businessClient';
import { UserProfile } from '../../types';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { toast } from '../../services/toast';
import { 
  Users, 
  Search, 
  Filter, 
  ShieldAlert, 
  CheckCircle2, 
  X, 
  Coins, 
  Package, 
  History, 
  UserCheck 
} from 'lucide-react';

interface AdminMembersProps {
  onNavigate: (view: string, param?: string) => void;
}

export const AdminMembers: React.FC<AdminMembersProps> = ({ onNavigate }) => {
  const state = appStore.getState();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'suspended'>('all');

  // Selected member for detail drawer
  const [selectedMember, setSelectedMember] = useState<UserProfile | null>(null);

  // Suspend confirmation modal
  const [suspendModalTarget, setSuspendModalTarget] = useState<UserProfile | null>(null);
  const [actionError, setActionError] = useState('');

  const members = state.users.filter(u => u.role === 'member' && !u.email.endsWith('@local.invalid'));

  const filteredMembers = members.filter(m => {
    const matchSearch = m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        m.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        (m.phone && m.phone.includes(searchTerm));
    const matchStatus = statusFilter === 'all' || m.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleConfirmToggleSuspend = async () => {
    if (!suspendModalTarget) return;
    try {
      await businessClient.updateMemberStatus(suspendModalTarget.id, suspendModalTarget.status === 'active' ? 'suspended' : 'active');
      toast.success(suspendModalTarget.status === 'active' ? `Akun ${suspendModalTarget.name} berhasil ditangguhkan` : `Akun ${suspendModalTarget.name} berhasil diaktifkan kembali`);
      appStore.setBusinessData(await businessClient.adminData());
      if (selectedMember?.id === suspendModalTarget.id) setSelectedMember(appStore.getState().users.find(u => u.id === suspendModalTarget.id) || null);
      setSuspendModalTarget(null); setActionError('');
    } catch (error) { setActionError(error instanceof Error ? error.message : 'Gagal mengubah status member'); toast.error(error, 'Gagal mengubah status member'); }
  };

  return (
    <div className="space-y-6">
      {actionError && <p role="alert" className="text-xs text-red-700">{actionError}</p>}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#304B47]">Manajemen Pengguna (Member)</h1>
          <p className="text-xs text-[#687D78]">
            Kelola data member terdaftar, status akun, dan pantau saldo poin.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white border border-[#E3ECE7] flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#687D78] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari nama, email, atau no HP..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#E3ECE7] text-xs text-[#304B47] focus:outline-none focus:border-[#0F9E9A]"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs text-[#687D78] font-semibold whitespace-nowrap">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-3 py-2 rounded-xl border border-[#E3ECE7] text-xs text-[#304B47] bg-white focus:outline-none focus:border-[#0F9E9A]"
          >
            <option value="all">Semua Status</option>
            <option value="active">Hanya Aktif</option>
            <option value="suspended">Ditangguhkan (Suspended)</option>
          </select>
        </div>
      </div>

      {/* Members Table */}
      <div className="bg-white rounded-3xl border border-[#E3ECE7] overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAF9] border-b border-[#E3ECE7] text-[#687D78] font-bold">
              <tr>
                <th className="p-4">Nama Lengkap</th>
                <th className="p-4">Email</th>
                <th className="p-4">No. HP</th>
                <th className="p-4">Saldo Poin</th>
                <th className="p-4">Terdaftar</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3ECE7]">
              {filteredMembers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-[#687D78]">
                    Tidak ada member yang cocok dengan pencarian.
                  </td>
                </tr>
              ) : (
                filteredMembers.map((m) => {
                  const ownedCount = state.userPackages.filter(up => up.userId === m.id).length;
                  return (
                    <tr key={m.id} className="hover:bg-[#F8FAF9] transition-colors">
                      <td className="p-4">
                        <button
                          onClick={() => setSelectedMember(m)}
                          className="font-bold text-[#304B47] hover:text-[#0F9E9A] text-left underline"
                        >
                          {m.name}
                        </button>
                        <span className="block text-[11px] text-[#687D78]">
                          {ownedCount} paket dibuka
                        </span>
                      </td>
                      <td className="p-4 text-[#687D78]">{m.email}</td>
                      <td className="p-4 text-[#687D78]">{m.phone || '-'}</td>
                      <td className="p-4 font-mono font-bold text-[#0F9E9A] tabular-nums">
                        {m.points} Poin
                      </td>
                      <td className="p-4 text-[#687D78]">{m.registeredAt}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          m.status === 'active'
                            ? 'bg-[#E5F5ED] text-[#0F9E9A]'
                            : 'bg-[#FBE3EA] text-red-700'
                        }`}>
                          {m.status === 'active' ? 'Aktif' : 'Ditangguhkan'}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          onClick={() => setSelectedMember(m)}
                          className="px-2.5 py-1 rounded-lg border border-[#E3ECE7] hover:bg-[#F8FAF9] font-semibold text-[#304B47]"
                        >
                          Detail
                        </button>
                        <button
                          onClick={() => setSuspendModalTarget(m)}
                          className={`px-2.5 py-1 rounded-lg font-bold transition-colors ${
                            m.status === 'active'
                              ? 'text-red-700 hover:bg-red-50'
                              : 'text-[#0F9E9A] hover:bg-[#E5F5ED]'
                          }`}
                        >
                          {m.status === 'active' ? 'Tangguhkan' : 'Aktifkan'}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Member Details Drawer */}
      {selectedMember && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-[#304B47]/30 backdrop-blur-2xs" onClick={() => setSelectedMember(null)} />
          <div className="relative w-full max-w-md bg-white h-full shadow-2xl p-6 overflow-y-auto z-10 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#E3ECE7]">
              <div>
                <span className="text-[11px] font-bold text-[#0F9E9A]">Profil Member</span>
                <h3 className="text-lg font-bold text-[#304B47]">{selectedMember.name}</h3>
              </div>
              <button onClick={() => setSelectedMember(null)} className="p-1 text-[#687D78] hover:text-[#304B47]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8FAF9] border border-[#E3ECE7] text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-[#687D78]">Email:</span>
                <span className="font-semibold text-[#304B47]">{selectedMember.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#687D78]">No. WhatsApp:</span>
                <span className="font-semibold text-[#304B47]">{selectedMember.phone || '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#687D78]">Saldo Poin:</span>
                <span className="font-bold text-[#0F9E9A] font-mono">{selectedMember.points} Poin</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#687D78]">Status Akun:</span>
                <span className={`font-bold ${selectedMember.status === 'active' ? 'text-[#0F9E9A]' : 'text-red-700'}`}>
                  {selectedMember.status.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Owned Packages */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-[#304B47]">Paket Tryout yang Dimiliki</h4>
              {state.userPackages.filter(up => up.userId === selectedMember.id).length === 0 ? (
                <p className="text-xs text-[#687D78]">Belum memiliki paket ujian.</p>
              ) : (
                state.userPackages
                  .filter(up => up.userId === selectedMember.id)
                  .map(up => {
                    const p = state.packages.find(pkg => pkg.id === up.packageId);
                    return (
                      <div key={up.id} className="p-3 rounded-xl bg-white border border-[#E3ECE7] text-xs space-y-1">
                        <p className="font-bold text-[#304B47]">{p?.title || up.packageId}</p>
                        <p className="text-[11px] text-[#687D78]">
                          {up.attemptsUsed} dari {up.maxAttempts}x digunakan · Exp: {formatDate(up.expiresAt)}
                        </p>
                      </div>
                    );
                  })
              )}
            </div>

            {/* Attempt History */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-[#304B47]">Riwayat Simulasi</h4>
              {state.attempts.filter(a => a.userId === selectedMember.id).length === 0 ? (
                <p className="text-xs text-[#687D78]">Belum pernah menyelesaikan ujian.</p>
              ) : (
                state.attempts
                  .filter(a => a.userId === selectedMember.id)
                  .map(a => {
                    const p = state.packages.find(pkg => pkg.id === a.packageId);
                    return (
                      <div key={a.id} className="p-3 rounded-xl bg-white border border-[#E3ECE7] text-xs flex justify-between items-center">
                        <div>
                          <p className="font-bold text-[#304B47] truncate max-w-[200px]">{p?.title}</p>
                          <p className="text-[11px] text-[#687D78]">{formatDateTime(a.completedAt || a.startedAt)}</p>
                        </div>
                        <span className="font-bold font-mono text-[#0F9E9A]">{a.totalScore}/{a.maxScore}</span>
                      </div>
                    );
                  })
              )}
            </div>

            {/* Action to Toggle Suspend */}
            <div className="pt-4 border-t border-[#E3ECE7]">
              <button
                onClick={() => setSuspendModalTarget(selectedMember)}
                className={`w-full py-2.5 rounded-xl font-bold text-xs transition-colors ${
                  selectedMember.status === 'active'
                    ? 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100'
                    : 'bg-[#E5F5ED] text-[#0F9E9A] border border-[#A8DDD5] hover:bg-[#A8DDD5]/40'
                }`}
              >
                {selectedMember.status === 'active' ? 'Tangguhkan Akun Member Ini' : 'Aktifkan Kembali Akun Member'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Suspend Confirmation Modal */}
      {suspendModalTarget && (
        <ConfirmModal
          isOpen={!!suspendModalTarget}
          onClose={() => setSuspendModalTarget(null)}
          onConfirm={handleConfirmToggleSuspend}
          title={suspendModalTarget.status === 'active' ? 'Konfirmasi Penangguhan Akun' : 'Konfirmasi Pengaktifan Akun'}
          description={
            suspendModalTarget.status === 'active'
              ? `Apakah Anda yakin ingin menangguhkan akses akun untuk member "${suspendModalTarget.name}"? Member yang ditangguhkan tidak dapat memulai ujian baru.`
              : `Aktifkan kembali akun "${suspendModalTarget.name}" agar member dapat login dan mengerjakan simulasi?`
          }
          isDestructive={suspendModalTarget.status === 'active'}
          confirmText={suspendModalTarget.status === 'active' ? 'Ya, Tangguhkan Akun' : 'Ya, Aktifkan Akun'}
        />
      )}
    </div>
  );
};
