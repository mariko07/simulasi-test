import React, { useState, useEffect } from 'react';
import { appStore } from '../../services/store';
import { packageClient } from '../../services/examClient';
import { questionClient } from '../../services/masterClient';
import { businessClient } from '../../services/businessClient';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { toast } from '../../services/toast';
import { ExamPackage, Order, PointLedger, CategoryId, PaymentStatus } from '../../types';
import { 
  Package, 
  Plus, 
  Search, 
  CreditCard, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle2, 
  X, 
  Clock, 
  Coins, 
  ShieldCheck 
} from 'lucide-react';

interface AdminViewsProps {
  onNavigate: (view: string, param?: string) => void;
}

// --- 1. ADMIN PACKAGES ---
export const AdminPackages: React.FC<AdminViewsProps> = ({ onNavigate }) => {
  const state = appStore.getState();
  const [editingPkg, setEditingPkg] = useState<Partial<ExamPackage> | null>(null);
  const [availableQuestions, setAvailableQuestions] = useState<import('../../types').Question[]>([]);
  const [adminPackages, setAdminPackages] = useState<ExamPackage[]>([]);
  const [packageError, setPackageError] = useState('');
  const [deletingPkg, setDeletingPkg] = useState<ExamPackage | null>(null);
  useEffect(() => { questionClient.list().then(setAvailableQuestions).catch(() => {}); packageClient.adminList().then(setAdminPackages).catch(() => {}); }, []);

  const packages = adminPackages;

  const handleOpenAdd = () => {
    setEditingPkg({
      title: '',
      categoryId: state.categories.find(category => category.id === 'asn')?.id || state.categories[0]?.id,
      description: '',
      pointsCost: 20,
      durationMinutes: 90,
      totalQuestions: 50,
      accessDays: 30,
      maxAttempts: 3,
      isPublished: true,
      reviewerName: 'Tim Akademik SimulasiTest',
      reviewerRole: 'Reviewer Kurikulum',
      sections: [{ id: 'Umum', name: 'Subtes Utama', questionCount: 50 }],
      syllabus: ['Penguasaan Dasar Asesmen'],
      questionIds: []
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPkg || !editingPkg.title) return;
    try {
      const input = { ...editingPkg, slug: editingPkg.slug || editingPkg.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), totalQuestions: editingPkg.id ? editingPkg.totalQuestions : (editingPkg.questionIds?.length || 0), questionIds: editingPkg.questionIds || [], tags: editingPkg.tags || [], scoring: editingPkg.scoring || {}, syllabus: editingPkg.syllabus || [], isFeatured: !!editingPkg.isFeatured, isUpcoming: !!editingPkg.isUpcoming } as ExamPackage;
      if (editingPkg.id) await packageClient.update(editingPkg.id, input); else await packageClient.create(input);
      toast.success(editingPkg.id ? 'Paket berhasil diperbarui' : 'Paket berhasil ditambahkan');
      setAdminPackages(await packageClient.adminList());
      appStore.setPackages(await packageClient.list());
      setEditingPkg(null); setPackageError('');
    } catch (error) { setPackageError(error instanceof Error ? error.message : 'Gagal menyimpan paket'); toast.error(error, 'Gagal menyimpan paket'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#304B47]">Manajemen Paket Tryout</h1>
          <p className="text-xs text-[#687D78]">
            Kelola rilis paket ujian, harga poin, durasi, masa aktif, dan kuota pengerjaan.
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 rounded-xl bg-[#0F9E9A] hover:bg-[#0C807D] text-white text-xs font-bold transition-colors flex items-center gap-1.5 shadow-xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Buat Paket Baru</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-[#E3ECE7] overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAF9] border-b border-[#E3ECE7] text-[#687D78] font-bold">
              <tr>
                <th className="p-4">Nama Paket</th>
                <th className="p-4">Kategori</th>
                <th className="p-4">Harga Poin</th>
                <th className="p-4">Soal & Durasi</th>
                <th className="p-4">Aturan Akses</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3ECE7]">
              {packages.map((p) => (
                <tr key={p.id} className="hover:bg-[#F8FAF9] transition-colors">
                  <td className="p-4">
                    <p className="font-bold text-[#304B47]">{p.title}</p>
                    <p className="text-[11px] text-[#687D78] line-clamp-1">{p.description}</p>
                  </td>
                  <td className="p-4 uppercase text-[#0F9E9A] font-bold">{p.categoryId}</td>
                  <td className="p-4 font-mono font-bold text-[#0F9E9A]">
                    {p.pointsCost === 0 ? 'Gratis (0)' : `${p.pointsCost} Poin`}
                  </td>
                  <td className="p-4 text-[#687D78]">
                    {p.totalQuestions} Soal · {p.durationMinutes}m
                  </td>
                  <td className="p-4 text-[#687D78]">
                    {p.accessDays} Hari · {p.maxAttempts}x Kuota
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      p.isPublished ? 'bg-[#E5F5ED] text-[#0F9E9A]' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {p.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => setEditingPkg(p)}
                      className="px-3 py-1.5 rounded-lg border border-[#E3ECE7] hover:bg-[#F8FAF9] text-[#304B47] font-bold"
                    >
                      Kelola
                    </button>
                    <button onClick={() => setDeletingPkg(p)} className="ml-2 px-3 py-1.5 rounded-lg border border-[#E3ECE7] text-red-600 font-bold">Hapus</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Package Form Modal */}
      {editingPkg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#304B47]/40 backdrop-blur-xs" onClick={() => setEditingPkg(null)} />
          <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-[#E3ECE7] p-6 max-h-[90vh] overflow-y-auto z-10 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E3ECE7]">
              <h3 className="text-lg font-bold text-[#304B47]">
                {editingPkg.id ? 'Edit Paket Tryout' : 'Buat Paket Baru'}
              </h3>
              <button onClick={() => setEditingPkg(null)} className="p-1 text-[#687D78]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              {packageError && <p role="alert" className="p-3 rounded-xl bg-red-50 text-red-700">{packageError}</p>}
              <div>
                <label className="block font-bold text-[#304B47] mb-1">Judul Paket</label>
                <input
                  type="text"
                  required
                  value={editingPkg.title}
                  onChange={(e) => setEditingPkg({ ...editingPkg, title: e.target.value })}
                  placeholder="Contoh: Paket Intensif CPNS SKD 2026"
                  className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#304B47] mb-1">Kategori</label>
                  <select
                    value={editingPkg.categoryId}
                    onChange={(e) => setEditingPkg({ ...editingPkg, categoryId: e.target.value as CategoryId })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7] bg-white text-[#304B47]"
                  >
                    {state.categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-[#304B47] mb-1">Harga Akses (Poin)</label>
                  <input
                    type="number"
                    min="0"
                    value={editingPkg.pointsCost ?? 15}
                    onChange={(e) => setEditingPkg({ ...editingPkg, pointsCost: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-[#304B47] mb-1">Durasi (Menit)</label>
                  <input
                    type="number"
                    value={editingPkg.durationMinutes ?? 90}
                    onChange={(e) => setEditingPkg({ ...editingPkg, durationMinutes: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#304B47] mb-1">Masa Akses (Hari)</label>
                  <input
                    type="number"
                    value={editingPkg.accessDays ?? 30}
                    onChange={(e) => setEditingPkg({ ...editingPkg, accessDays: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#304B47] mb-1">Kuota Attempt</label>
                  <input
                    type="number"
                    value={editingPkg.maxAttempts ?? 3}
                    onChange={(e) => setEditingPkg({ ...editingPkg, maxAttempts: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#304B47] mb-1">Deskripsi Singkat</label>
                <textarea
                  rows={2}
                  value={editingPkg.description}
                  onChange={(e) => setEditingPkg({ ...editingPkg, description: e.target.value })}
                  placeholder="Ringkasan isi paket..."
                  className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7]"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="pub-check"
                  checked={editingPkg.isPublished ?? true}
                  onChange={(e) => setEditingPkg({ ...editingPkg, isPublished: e.target.checked })}
                  className="rounded text-[#0F9E9A]"
                />
                <label htmlFor="pub-check" className="font-bold text-[#304B47] cursor-pointer">
                  Tampilkan di Katalog Member & Publik (Published)
                </label>
              </div>

              <div className="space-y-2 border-t border-[#E3ECE7] pt-3">
                <label className="block font-bold text-[#304B47]">Soal Paket ({editingPkg.questionIds?.length || 0} dipilih)</label>
                <div className="max-h-40 overflow-y-auto rounded-xl border border-[#E3ECE7] p-3 space-y-2">
                  {availableQuestions.filter(q => ['approved', 'published'].includes(q.status)).map(q => (
                    <label key={q.id} className="flex items-start gap-2 text-[#304B47] cursor-pointer">
                      <input type="checkbox" checked={editingPkg.questionIds?.includes(q.id) || false} onChange={e => setEditingPkg({ ...editingPkg, questionIds: e.target.checked ? [...(editingPkg.questionIds || []), q.id] : (editingPkg.questionIds || []).filter(id => id !== q.id) })} />
                      <span>{q.categoryId.toUpperCase()} · {q.section} · {q.text}</span>
                    </label>
                  ))}
                </div>
                <label className="block font-bold text-[#304B47]">Passing Grade Total (opsional)</label>
                <input type="number" min="0" value={editingPkg.scoring?.overallPassingScore ?? ''} onChange={e => setEditingPkg({ ...editingPkg, scoring: { ...editingPkg.scoring, overallPassingScore: e.target.value === '' ? undefined : Number(e.target.value) } })} className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7]" />
                {(editingPkg.sections || []).map((section, index) => (
                  <div key={section.id} className="grid grid-cols-2 gap-2 items-center">
                    <span className="text-[#687D78]">Passing Grade {section.name}</span>
                    <input type="number" min="0" value={section.passingScore ?? ''} onChange={e => setEditingPkg({ ...editingPkg, sections: editingPkg.sections?.map((item, i) => i === index ? { ...item, passingScore: e.target.value === '' ? undefined : Number(e.target.value) } : item) })} className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7]" />
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-[#E3ECE7] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingPkg(null)}
                  className="px-4 py-2 rounded-xl border border-[#E3ECE7] font-semibold text-[#687D78]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#0F9E9A] text-white font-bold hover:bg-[#0C807D]"
                >
                  Simpan Paket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <ConfirmModal isOpen={!!deletingPkg} onClose={() => setDeletingPkg(null)} onConfirm={async () => { if (!deletingPkg) return; try { await packageClient.delete(deletingPkg.id); toast.success('Paket berhasil dihapus'); setAdminPackages(await packageClient.adminList()); appStore.setPackages(await packageClient.list()); setDeletingPkg(null); } catch (error) { setPackageError(error instanceof Error ? error.message : 'Gagal menghapus paket'); toast.error(error, 'Gagal menghapus paket'); setDeletingPkg(null); } }} title="Hapus Paket" description="Hapus paket yang belum memiliki peserta atau riwayat ujian?" confirmText="Hapus" isDestructive />
      {!editingPkg && packageError && <p role="alert" className="text-xs text-red-700">{packageError}</p>}
    </div>
  );
};

// --- 2. ADMIN ORDERS ---
export const AdminOrders: React.FC<AdminViewsProps> = () => {
  const state = appStore.getState();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [orderError, setOrderError] = useState('');

  const orders = state.orders;

  const filteredOrders = orders.filter(o => {
    const matchSearch = o.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        o.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        o.userEmail.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'all' || o.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleSimulateStatus = async (orderId: string, status: PaymentStatus) => {
    try { await businessClient.adminSimulateOrder(orderId, status as 'paid' | 'failed' | 'expired'); toast.success(`Status order berhasil diubah menjadi ${({ paid: 'Lunas', failed: 'Gagal', expired: 'Kedaluwarsa' } as Record<string, string>)[status] ?? status}`); appStore.setBusinessData(await businessClient.adminData()); setOrderError(''); }
    catch (error) { setOrderError(error instanceof Error ? error.message : 'Gagal memperbarui order'); toast.error(error, 'Gagal memperbarui order'); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#304B47]">Manajemen Transaksi Top Up</h1>
        <p className="text-xs text-[#687D78]">
          Pantau order masuk, metode pembayaran, dan status transaksi.
        </p>
      </div>
      {orderError && <p role="alert" className="text-xs text-red-700">{orderError}</p>}

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white border border-[#E3ECE7] flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#687D78] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari order number, nama, email..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#E3ECE7] text-xs text-[#304B47] focus:outline-none focus:border-[#0F9E9A]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-[#E3ECE7] text-xs text-[#304B47] bg-white focus:outline-none focus:border-[#0F9E9A]"
        >
          <option value="all">Semua Status</option>
          <option value="paid">PAID (Lunas)</option>
          <option value="pending">PENDING (Menunggu)</option>
          <option value="failed">FAILED (Gagal)</option>
          <option value="expired">EXPIRED (Kedaluwarsa)</option>
        </select>
      </div>

      <div className="bg-white rounded-3xl border border-[#E3ECE7] overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAF9] border-b border-[#E3ECE7] text-[#687D78] font-bold">
              <tr>
                <th className="p-4">No. Order</th>
                <th className="p-4">Nama Pembeli</th>
                <th className="p-4">Paket & Metode</th>
                <th className="p-4">Nominal Rp</th>
                <th className="p-4">Poin Dikredit</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Simulasi Webhook</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3ECE7]">
              {filteredOrders.map((o) => (
                <tr key={o.id} className="hover:bg-[#F8FAF9] transition-colors">
                  <td className="p-4 font-mono font-bold text-[#304B47]">
                    {o.orderNumber}
                    <span className="block text-[10px] text-[#687D78]">{o.createdAt}</span>
                  </td>
                  <td className="p-4">
                    <p className="font-bold text-[#304B47]">{o.userName}</p>
                    <p className="text-[11px] text-[#687D78]">{o.userEmail}</p>
                  </td>
                  <td className="p-4">
                    <p className="font-medium text-[#304B47]">{o.planName}</p>
                    <p className="text-[10px] text-[#687D78] uppercase">{o.paymentMethod}</p>
                  </td>
                  <td className="p-4 font-bold text-[#304B47]">
                    Rp{o.rupiahAmount.toLocaleString('id-ID')}
                  </td>
                  <td className="p-4 font-mono font-bold text-[#0F9E9A]">
                    +{o.totalPoints} Poin
                  </td>
                  <td className="p-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      o.status === 'paid' ? 'bg-[#E5F5ED] text-[#0F9E9A]' :
                      o.status === 'failed' ? 'bg-red-50 text-red-700' :
                      o.status === 'expired' ? 'bg-gray-100 text-gray-700' :
                      'bg-amber-50 text-amber-800'
                    }`}>
                      {o.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-1">
                    {import.meta.env.DEV && o.isSimulation && o.status !== 'paid' && (
                      <button
                        onClick={() => handleSimulateStatus(o.id, 'paid')}
                        className="px-2 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[10px] hover:bg-emerald-700"
                        title="Simulasikan Webhook Paid"
                      >
                        Set Lunas
                      </button>
                    )}
                    {import.meta.env.DEV && o.isSimulation && o.status === 'pending' && (
                      <button
                        onClick={() => handleSimulateStatus(o.id, 'failed')}
                        className="px-2 py-1 rounded-lg bg-red-100 text-red-700 font-bold text-[10px] hover:bg-red-200"
                      >
                        Gagal
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// --- 3. ADMIN POINT LEDGER & CORRECTION AUDIT ---
export const AdminPointLedger: React.FC<AdminViewsProps> = () => {
  const state = appStore.getState();
  const ledgers = state.ledgers;
  const members = state.users.filter(u => u.role === 'member');

  // Correction form
  const [selectedUserId, setSelectedUserId] = useState<string>(members[0]?.id || '');
  useEffect(() => { if (!selectedUserId && members[0]) setSelectedUserId(members[0].id); }, [members.length, selectedUserId]);
  const [pointsDelta, setPointsDelta] = useState<number>(10);
  const [reason, setReason] = useState<string>('Penyesuaian saldo kendala teknis simulasi');
  const [reference, setReference] = useState<string>('AUDIT-CORR-01');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const handleRequestCorrection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId || pointsDelta === 0 || !reason) return;

    try {
      await businessClient.correctPoints({ userId: selectedUserId, pointsDelta, reason, reference });
      appStore.setBusinessData(await businessClient.adminData());
      setFeedbackMsg(`Koreksi poin sebesar ${pointsDelta > 0 ? `+${pointsDelta}` : pointsDelta} berhasil dicatat dan diverifikasi di buku kas ledger.`);
      toast.success(`Koreksi poin ${pointsDelta > 0 ? `+${pointsDelta}` : pointsDelta} berhasil dicatat`);
      setTimeout(() => setFeedbackMsg(null), 3000);
    } catch (err: any) {
      toast.error(err, 'Gagal mencatat koreksi poin');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-[#304B47]">Buku Kas Ledger Poin & Audit Koreksi</h1>
        <p className="text-xs text-[#687D78]">
          Catatan mutasi transparan seluruh platform dengan jejak audit permanen.
        </p>
      </div>

      {/* Manual Point Correction Form Box */}
      <div className="p-6 sm:p-7 rounded-3xl bg-white border border-[#E3ECE7] shadow-2xs space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#0F9E9A]" />
          <div>
            <h3 className="text-sm font-bold text-[#304B47]">Formulir Audit Koreksi Poin Manual</h3>
            <p className="text-[11px] text-[#687D78]">
              Tidak ada tombol edit saldo langsung. Seluruh perubahan wajib melalui mutasi audit beralasan jelas.
            </p>
          </div>
        </div>

        {feedbackMsg && (
          <div className="p-3.5 rounded-xl bg-[#E5F5ED] border border-[#A8DDD5] text-xs font-bold text-[#0F9E9A]">
            {feedbackMsg}
          </div>
        )}

        <form onSubmit={handleRequestCorrection} className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="block font-bold text-[#304B47] mb-1">Pilih Member Target</label>
            <select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7] bg-white text-[#304B47]"
            >
              {members.map(m => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.points} Poin)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-[#304B47] mb-1">Nilai Penyesuaian (+ / -)</label>
            <input
              type="number"
              required
              value={pointsDelta}
              onChange={(e) => setPointsDelta(Number(e.target.value))}
              placeholder="Contoh: 15 atau -10"
              className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7]"
            />
          </div>

          <div>
            <label className="block font-bold text-[#304B47] mb-1">Alasan Penyesuaian</label>
            <input
              type="text"
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Alasan audit..."
              className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7]"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#0F9E9A] hover:bg-[#0C807D] text-white font-bold text-xs transition-colors shadow-xs"
            >
              Catat Koreksi Audit
            </button>
          </div>
        </form>
      </div>

      {/* Ledger Table */}
      <div className="bg-white rounded-3xl border border-[#E3ECE7] overflow-hidden shadow-2xs">
        <div className="p-4 border-b border-[#E3ECE7] flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#304B47]">Seluruh Entri Mutasi Poin ({ledgers.length})</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAF9] border-b border-[#E3ECE7] text-[#687D78] font-bold">
              <tr>
                <th className="p-4">Waktu</th>
                <th className="p-4">Member</th>
                <th className="p-4">Tipe Mutasi</th>
                <th className="p-4">Perubahan</th>
                <th className="p-4">Saldo Akhir</th>
                <th className="p-4">Keterangan</th>
                <th className="p-4">Auditor / Sistem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3ECE7]">
              {ledgers.map((l) => (
                <tr key={l.id} className="hover:bg-[#F8FAF9] transition-colors">
                  <td className="p-4 text-[#687D78]">{l.createdAt}</td>
                  <td className="p-4 font-bold text-[#304B47]">{l.userName}</td>
                  <td className="p-4">
                    <span className="px-2 py-0.5 rounded-md bg-[#F8FAF9] border border-[#E3ECE7] text-[10px] font-bold text-[#687D78]">
                      {l.type}
                    </span>
                  </td>
                  <td className={`p-4 font-mono font-bold ${l.pointsDelta > 0 ? 'text-[#0F9E9A]' : 'text-red-600'}`}>
                    {l.pointsDelta > 0 ? `+${l.pointsDelta}` : l.pointsDelta} Poin
                  </td>
                  <td className="p-4 font-mono font-bold text-[#304B47]">{l.balanceAfter} Poin</td>
                  <td className="p-4 text-[#304B47]">{l.description}</td>
                  <td className="p-4 text-[#687D78] text-[11px]">{l.performedBy || 'System'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
