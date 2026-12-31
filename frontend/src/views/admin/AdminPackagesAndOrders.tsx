import React, { useState, useEffect } from 'react';
import { formatDateTime } from '../../services/dateFormat';
import { appStore } from '../../services/store';
import { packageClient } from '../../services/examClient';
import { masterClient, questionClient, type SubcategoryRecord } from '../../services/masterClient';
import { businessClient } from '../../services/businessClient';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { PackageLabels, tierLabels, tierOrder } from '../../components/common/PackageLabels';
import { toast } from '../../services/toast';
import { apiUrl } from '../../services/apiClient';
import { orderStatusClass, orderStatusLabel, paymentMethodLabel, rupiah } from '../../services/orderStatus';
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
  ShieldCheck,
  Edit,
  Trash2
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
  const [subcategories, setSubcategories] = useState<SubcategoryRecord[]>([]);
  const [subcategoryFilter, setSubcategoryFilter] = useState('all');
  useEffect(() => { questionClient.list().then(setAvailableQuestions).catch(() => {}); packageClient.adminList().then(setAdminPackages).catch(() => {}); masterClient.adminCategories().then(data => { appStore.setCategories(data.categories); setSubcategories([...data.subcategories].sort((a, b) => a.position - b.position)); }).catch(() => {}); }, []);
  useEffect(() => { setSubcategoryFilter('all'); }, [editingPkg?.id, editingPkg?.categoryId]);

  const categoryName = (id: string) => state.categories.find(item => item.id === id)?.name ?? id;
  // Mirrors the server rules: free < paid < premium, and a subcategory package keeps to its subcategory
  const packageTier = !editingPkg?.pointsCost && editingPkg?.pointsCost !== undefined ? 'free' : editingPkg?.isPremium ? 'premium' : 'paid';
  const fits = (q: (typeof availableQuestions)[number]) => tierOrder.indexOf(q.tier ?? 'paid') <= tierOrder.indexOf(packageTier) && (!editingPkg?.subcategoryId || q.subcategoryId === editingPkg.subcategoryId);
  const shownQuestions = availableQuestions.filter(q => ['approved', 'published'].includes(q.status) && fits(q) && (!!editingPkg?.subcategoryId || subcategoryFilter === 'all' || q.subcategoryId === subcategoryFilter));
  const misfitIds = availableQuestions.filter(q => editingPkg?.questionIds?.includes(q.id) && !fits(q)).map(q => q.id);
  const selectedIds = editingPkg?.questionIds ?? [];
  const allShownSelected = shownQuestions.length > 0 && shownQuestions.every(q => selectedIds.includes(q.id));
  const toggleShown = () => {
    const shown = shownQuestions.map(q => q.id);
    setEditingPkg({ ...editingPkg, questionIds: allShownSelected ? selectedIds.filter(id => !shown.includes(id)) : [...new Set([...selectedIds, ...shown])] });
  };

  const packages = adminPackages;

  const handleOpenAdd = () => {
    setEditingPkg({
      title: '',
      categoryId: state.categories.find(category => category.id === 'asn')?.id || state.categories[0]?.id,
      description: '',
      pointsCost: 20,
      isPremium: false,
      subcategoryId: null,
      durationMinutes: 90,
      totalQuestions: 50,
      accessDays: 30,
      maxAttempts: 3,
      isPublished: true,
      reviewerName: 'Tim Akademik ZonaTest.id',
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
      const input = { ...editingPkg, slug: editingPkg.slug || editingPkg.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), totalQuestions: editingPkg.id ? editingPkg.totalQuestions : (editingPkg.questionIds?.length || 0), questionIds: editingPkg.questionIds || [], tags: editingPkg.tags || [], scoring: editingPkg.scoring || {}, syllabus: editingPkg.syllabus || [], isFeatured: !!editingPkg.isFeatured, isUpcoming: !!editingPkg.isUpcoming, subcategoryId: editingPkg.subcategoryId || null, isPremium: !!editingPkg.isPremium && (editingPkg.pointsCost ?? 0) > 0 } as ExamPackage;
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
                <th className="px-4 py-3">Nama Paket</th>
                <th className="px-3 py-3">Kategori</th>
                <th className="px-3 py-3">Harga</th>
                <th className="px-3 py-3 whitespace-nowrap">Soal & Durasi</th>
                <th className="px-3 py-3 whitespace-nowrap">Aturan Akses</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3 w-24 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3ECE7]">
              {packages.map((p) => (
                <tr key={p.id} className="hover:bg-[#F8FAF9] transition-colors">
                  <td className="px-4 py-3 min-w-[220px] max-w-md">
                    <p className="font-bold text-[#304B47] line-clamp-2">{p.title}</p>
                    <div className="my-0.5 empty:hidden"><PackageLabels pkg={p} /></div>
                    <p className="text-[11px] text-[#687D78] line-clamp-1" title={p.description}>{p.description}</p>
                  </td>
                  <td className="px-3 py-3 max-w-[180px] text-[#304B47] font-semibold">{categoryName(p.categoryId)}</td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${p.pointsCost === 0 ? 'bg-emerald-50 text-emerald-800' : 'bg-[#FFF1C9] text-[#8A5A12]'}`}>{p.pointsCost === 0 ? 'Gratis' : `${p.pointsCost} Poin`}</span>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <span className="block font-bold text-[#304B47]">{p.totalQuestions} Soal</span>
                    <span className="text-[11px] text-[#687D78]">{p.durationMinutes} menit</span>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <span className="block font-bold text-[#304B47]">{p.accessDays} Hari</span>
                    <span className="text-[11px] text-[#687D78]">{p.maxAttempts}x kuota</span>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      p.isPublished ? 'bg-[#E5F5ED] text-[#0F9E9A]' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {p.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center justify-center gap-1.5">
                      <button type="button" onClick={() => setEditingPkg(p)} aria-label="Kelola" title="Kelola" className="w-8 h-8 flex items-center justify-center rounded-lg border border-[#E3ECE7] text-[#0F9E9A] hover:bg-[#E5F5ED] hover:border-[#A8DDD5] transition-colors">
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button type="button" onClick={() => setDeletingPkg(p)} aria-label="Hapus" title="Hapus" className="w-8 h-8 flex items-center justify-center rounded-lg border border-[#E3ECE7] text-red-600 hover:bg-red-50 hover:border-red-200 transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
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
                    onChange={(e) => setEditingPkg({ ...editingPkg, categoryId: e.target.value as CategoryId, subcategoryId: null })}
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

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#304B47] mb-1">Subkategori</label>
                  <select aria-label="Subkategori paket" value={editingPkg.subcategoryId ?? ''} onChange={e => setEditingPkg({ ...editingPkg, subcategoryId: e.target.value || null })} className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7] bg-white text-[#304B47]">
                    <option value="">Semua subkategori</option>
                    {subcategories.filter(item => item.categoryId === editingPkg.categoryId).map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                  </select>
                </div>
                <label className={`flex items-center gap-2 self-end px-3 py-2 rounded-xl border font-bold ${editingPkg.pointsCost === 0 ? 'border-[#E3ECE7] text-[#687D78]' : 'border-amber-300 bg-amber-50 text-amber-900 cursor-pointer'}`}>
                  <input type="checkbox" checked={!!editingPkg.isPremium && editingPkg.pointsCost !== 0} disabled={editingPkg.pointsCost === 0} onChange={e => setEditingPkg({ ...editingPkg, isPremium: e.target.checked })} />
                  Paket Premium (soal terbaru)
                </label>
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
                <p className="text-[11px] text-[#687D78]">Paket ini berjenis <strong>{tierLabels[packageTier]}</strong>: hanya soal berjenis {tierOrder.slice(0, tierOrder.indexOf(packageTier) + 1).map(tier => tierLabels[tier]).join(', ')} yang bisa dipilih.</p>
                {misfitIds.length > 0 && <div role="alert" className="p-3 rounded-xl bg-[#FFE5D6] border border-[#FBD38D] text-[#9C4A12] flex items-center justify-between gap-3">
                  <span>{misfitIds.length} soal terpilih tidak sesuai jenis atau subkategori paket ini.</span>
                  <button type="button" onClick={() => setEditingPkg({ ...editingPkg, questionIds: selectedIds.filter(id => !misfitIds.includes(id)) })} className="px-3 py-1.5 rounded-lg bg-white border border-[#FBD38D] font-bold whitespace-nowrap">Keluarkan</button>
                </div>}
                <div className="flex gap-2">
                  <select aria-label="Filter soal paket per subkategori" disabled={!!editingPkg.subcategoryId} value={subcategoryFilter} onChange={e => setSubcategoryFilter(e.target.value)} className="flex-1 px-3 py-2 rounded-xl border border-[#E3ECE7] bg-white text-[#304B47]">
                    <option value="all">Semua soal</option>
                    {subcategories.filter(item => item.categoryId === editingPkg.categoryId).map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                  </select>
                  <button type="button" onClick={toggleShown} disabled={shownQuestions.length === 0} className="px-3 py-2 rounded-xl border border-[#A8DDD5] bg-[#E5F5ED] text-[#0F9E9A] font-bold whitespace-nowrap disabled:opacity-40">{allShownSelected ? 'Batal pilih semua' : 'Pilih semua'} ({shownQuestions.length})</button>
                </div>
                <div className="max-h-40 overflow-y-auto rounded-xl border border-[#E3ECE7] p-3 space-y-2">
                  {shownQuestions.length === 0 && <p className="text-[#687D78]">Belum ada soal berstatus Disetujui atau Published di sini. Setujui dulu di Bank Soal.</p>}
                  {shownQuestions.map(q => (
                    <label key={q.id} className="flex items-start gap-2 text-[#304B47] cursor-pointer">
                      <input type="checkbox" checked={editingPkg.questionIds?.includes(q.id) || false} onChange={e => setEditingPkg({ ...editingPkg, questionIds: e.target.checked ? [...(editingPkg.questionIds || []), q.id] : (editingPkg.questionIds || []).filter(id => id !== q.id) })} />
                      <span>{categoryName(q.categoryId)} · {subcategories.find(item => item.id === q.subcategoryId)?.name ?? 'Tanpa subkategori'} · {q.section} · {tierLabels[q.tier ?? 'paid']} · {q.text}</span>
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
  const [reviewing, setReviewing] = useState<Order | null>(null);

  // Members create orders while this page is open, so it reloads on opening and every 15 seconds.
  useEffect(() => {
    const refresh = () => businessClient.adminData().then(data => { appStore.setBusinessData(data); setOrderError(''); })
      .catch(error => setOrderError(error instanceof Error ? error.message : 'Gagal memuat transaksi'));
    refresh();
    const interval = window.setInterval(refresh, 15_000);
    return () => window.clearInterval(interval);
  }, []);

  const orders = state.orders;
  const waitingCount = orders.filter(o => o.status === 'awaiting_review').length;

  const filteredOrders = orders.filter(o => {
    const matchSearch = o.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        o.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        o.userEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        String(o.transferAmount ?? '').includes(searchTerm.replace(/\D/g, '') || '\u0000');
    const matchStatus = statusFilter === 'all' || o.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#304B47]">Manajemen Transaksi Top Up</h1>
        <p className="text-xs text-[#687D78]">
          Cocokkan nominal transfer (termasuk kode unik) dengan mutasi rekening/QRIS, lalu setujui atau tolak pembayaran.
        </p>
      </div>
      {orderError && <p role="alert" className="text-xs text-red-700">{orderError}</p>}
      {waitingCount > 0 && (
        <button type="button" onClick={() => setStatusFilter('awaiting_review')} className="w-full text-left p-3.5 rounded-2xl bg-sky-50 border border-sky-200 text-xs font-bold text-sky-800 flex items-center gap-2">
          <Clock className="w-4 h-4" />{waitingCount} order menunggu verifikasi. Klik untuk menampilkan.
        </button>
      )}

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white border border-[#E3ECE7] flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#687D78] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari order, nama, email, nominal..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#E3ECE7] text-xs text-[#304B47] focus:outline-none focus:border-[#0F9E9A]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-[#E3ECE7] text-xs text-[#304B47] bg-white focus:outline-none focus:border-[#0F9E9A]"
        >
          <option value="all">Semua Status</option>
          {(Object.keys(orderStatusLabel) as PaymentStatus[]).map(status => <option key={status} value={status}>{orderStatusLabel[status]}</option>)}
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
                <th className="p-4">Nominal Transfer</th>
                <th className="p-4">Poin</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Verifikasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3ECE7]">
              {filteredOrders.length === 0 && (
                <tr><td colSpan={7} className="p-8 text-center text-[#687D78]">Tidak ada order.</td></tr>
              )}
              {filteredOrders.map((o) => (
                <tr key={o.id} className="hover:bg-[#F8FAF9] transition-colors">
                  <td className="p-4 font-mono font-bold text-[#304B47]">
                    {o.orderNumber}
                    <span className="block text-[10px] text-[#687D78] font-sans font-normal">{new Date(o.createdAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                  </td>
                  <td className="p-4">
                    <p className="font-bold text-[#304B47]">{o.userName}</p>
                    <p className="text-[11px] text-[#687D78]">{o.userEmail}</p>
                  </td>
                  <td className="p-4">
                    <p className="font-medium text-[#304B47]">{o.planName}</p>
                    <p className="text-[10px] text-[#687D78]">{paymentMethodLabel(o)}</p>
                  </td>
                  <td className="p-4">
                    <p className="font-bold text-[#304B47] font-mono">{rupiah(o.transferAmount ?? o.rupiahAmount)}</p>
                    {o.uniqueCode > 0 && <p className="text-[10px] text-[#687D78]">kode unik {o.uniqueCode}</p>}
                  </td>
                  <td className="p-4 font-mono font-bold text-[#0F9E9A]">+{o.totalPoints}</td>
                  <td className="p-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${orderStatusClass[o.status] ?? 'bg-gray-100 text-gray-700'}`}>
                      {orderStatusLabel[o.status] ?? o.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    {o.status !== 'paid' && !o.isSimulation ? (
                      <button onClick={() => { setOrderError(''); setReviewing(o); }} className={`px-3 py-1.5 rounded-lg font-bold text-[11px] ${o.status === 'awaiting_review' ? 'bg-[#0F9E9A] text-white hover:bg-[#0C807D]' : 'border border-[#E3ECE7] text-[#304B47] hover:bg-[#F8FAF9]'}`}>
                        {o.status === 'awaiting_review' ? 'Periksa' : 'Detail'}
                      </button>
                    ) : o.hasProof ? (
                      <button onClick={() => setReviewing(o)} className="px-3 py-1.5 rounded-lg border border-[#E3ECE7] text-[#304B47] font-bold text-[11px] hover:bg-[#F8FAF9]">Bukti</button>
                    ) : <span className="text-[10px] text-[#687D78]">-</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {reviewing && <OrderReviewModal order={reviewing} onClose={() => setReviewing(null)} onError={setOrderError} />}
    </div>
  );
};

const OrderReviewModal: React.FC<{ order: Order; onClose: () => void; onError: (message: string) => void }> = ({ order, onClose, onError }) => {
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmApprove, setConfirmApprove] = useState(false);
  const canReview = order.status !== 'paid' && !order.isSimulation;
  const details = order.paymentDetails;

  const act = async (action: 'approve' | 'reject') => {
    if (busy) return;
    if (action === 'reject' && note.trim().length < 3) { toast.error(null, 'Tulis alasan penolakan (minimal 3 karakter)'); return; }
    setBusy(true);
    try {
      if (action === 'approve') await businessClient.approveOrder(order.id, note.trim() || undefined);
      else await businessClient.rejectOrder(order.id, note.trim());
      toast.success(action === 'approve' ? `Order ${order.orderNumber} disetujui, ${order.totalPoints} poin masuk ke ${order.userName}` : `Order ${order.orderNumber} ditolak`);
      appStore.setBusinessData(await businessClient.adminData());
      onError(''); onClose();
    } catch (error) { onError(error instanceof Error ? error.message : 'Gagal memperbarui order'); toast.error(error, 'Gagal memperbarui order'); }
    finally { setBusy(false); setConfirmApprove(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#304B47]/40 backdrop-blur-xs" onClick={onClose} />
      <div role="dialog" aria-modal="true" className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-[#E3ECE7] p-6 max-h-[90vh] overflow-y-auto z-10 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#E3ECE7]">
          <div>
            <h3 className="text-lg font-extrabold text-[#304B47]">Verifikasi Pembayaran</h3>
            <p className="text-xs text-[#687D78] font-mono">{order.orderNumber}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Tutup" className="p-2 rounded-xl hover:bg-[#F8FAF9]"><X className="w-4 h-4" /></button>
        </div>

        <div className={`grid grid-cols-1 gap-4 ${order.hasProof ? 'sm:grid-cols-2' : ''}`}>
          <div className="space-y-2 text-xs">
            <div className="p-4 rounded-2xl bg-[#F8FAF9] border border-[#E3ECE7] space-y-1.5">
              <p className="text-[#687D78]">Nominal yang harus masuk</p>
              <p className="text-2xl font-black text-[#0F9E9A] font-mono">{rupiah(order.transferAmount ?? order.rupiahAmount)}</p>
              <p className="text-[#687D78]">Harga {rupiah(order.rupiahAmount)} + kode unik {order.uniqueCode}</p>
            </div>
            <p><span className="text-[#687D78]">Pembeli:</span> <strong className="text-[#304B47]">{order.userName}</strong> ({order.userEmail})</p>
            <p><span className="text-[#687D78]">Paket:</span> <strong className="text-[#304B47]">{order.planName}</strong></p>
            <p><span className="text-[#687D78]">Tujuan:</span> <strong className="text-[#304B47]">{details ? (details.type === 'bank' ? `${details.label} ${details.accountNumber} a.n. ${details.accountHolder}` : `QRIS ${details.label} a.n. ${details.accountHolder}`) : paymentMethodLabel(order)}</strong></p>
            <p><span className="text-[#687D78]">Status:</span> <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${orderStatusClass[order.status] ?? ''}`}>{orderStatusLabel[order.status] ?? order.status}</span></p>
            {order.proofUploadedAt && <p><span className="text-[#687D78]">Bukti dikirim:</span> {new Date(order.proofUploadedAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</p>}
            {order.reviewNote && <p><span className="text-[#687D78]">Catatan:</span> {order.reviewNote}</p>}
          </div>
          {/* Only orders from the old receipt flow have an image. */}
          {order.hasProof && (
            <div className="rounded-2xl border border-[#E3ECE7] bg-[#F8FAF9] flex items-center justify-center min-h-48 p-2">
              <a href={apiUrl(businessClient.proofPath(order.id))} target="_blank" rel="noreferrer" title="Buka ukuran penuh">
                <img src={apiUrl(businessClient.proofPath(order.id))} alt="Bukti transfer" className="max-h-80 rounded-xl" />
              </a>
            </div>
          )}
        </div>

        {canReview && (
          <div className="space-y-3 pt-3 border-t border-[#E3ECE7]">
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Setujui hanya setelah dana {rupiah(order.transferAmount ?? order.rupiahAmount)} benar-benar terlihat di mutasi rekening/QRIS. Poin langsung masuk dan tidak bisa dibatalkan selain lewat koreksi poin.</span>
            </div>
            <textarea value={note} onChange={e => setNote(e.target.value)} rows={2} maxLength={500} placeholder="Catatan (wajib bila menolak, mis. dana tidak ditemukan di mutasi)" className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7] text-xs" />
            <div className="flex flex-col sm:flex-row justify-end gap-2">
              <button type="button" disabled={busy} onClick={() => act('reject')} className="px-4 py-2 rounded-xl border border-red-200 bg-red-50 text-red-700 font-bold text-xs hover:bg-red-100 disabled:opacity-50">Tolak Pembayaran</button>
              <button type="button" disabled={busy} onClick={() => setConfirmApprove(true)} className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 disabled:opacity-50"><CheckCircle2 className="w-4 h-4" />Setujui & Tambah {order.totalPoints} Poin</button>
            </div>
          </div>
        )}
      </div>
      <ConfirmModal
        isOpen={confirmApprove}
        title="Setujui pembayaran?"
        description={`Dana ${rupiah(order.transferAmount ?? order.rupiahAmount)} sudah masuk? ${order.totalPoints} poin akan ditambahkan ke akun ${order.userName}.`}
        confirmText="Ya, Setujui"
        isLoading={busy}
        onConfirm={() => act('approve')}
        onClose={() => setConfirmApprove(false)}
      />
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
                  <td className="p-4 text-[#687D78]">{formatDateTime(l.createdAt)}</td>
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
