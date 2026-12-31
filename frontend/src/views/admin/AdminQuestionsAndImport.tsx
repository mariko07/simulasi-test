import React, { useEffect, useState } from 'react';
import { appStore } from '../../services/store';
import { questionClient, masterClient, type SubcategoryRecord } from '../../services/masterClient';
import { ApiError, assetUrl } from '../../services/apiClient';
import { MasterDataModal } from './MasterDataModal';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { ImageUploadField } from '../../components/admin/ImageUploadField';
import { toast } from '../../services/toast';
import { tierLabels, tierOrder } from '../../components/common/PackageLabels';
import { Question, CategoryId, QuestionStatus, QuestionTier } from '../../types';
import { 
  Database, 
  Plus, 
  Search, 
  Filter, 
  Upload, 
  Download, 
  CheckCircle2, 
  AlertCircle, 
  Smartphone, 
  Monitor, 
  X, 
  Edit, 
  Check, 
  FileText,
  Trash2
} from 'lucide-react';

interface AdminQuestionsProps {
  onNavigate: (view: string, param?: string) => void;
}

const statusLabels: Record<QuestionStatus, string> = { draft: 'Draft', in_review: 'Dalam Review', approved: 'Disetujui', published: 'Published', archived: 'Diarsipkan' };

// --- 1. ADMIN QUESTION BANK ---
export const AdminQuestionBank: React.FC<AdminQuestionsProps> = ({ onNavigate }) => {
  const state = appStore.getState();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [subcategories, setSubcategories] = useState<SubcategoryRecord[]>([]);
  const [showMaster, setShowMaster] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [subcategoryFilter, setSubcategoryFilter] = useState<string>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkStatus, setBulkStatus] = useState<QuestionStatus | ''>('');
  const [tierFilter, setTierFilter] = useState<QuestionTier | 'all'>('all');
  const [bulkTier, setBulkTier] = useState<QuestionTier | ''>('');
  const [bulkAction, setBulkAction] = useState<'delete' | 'status' | 'tier' | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);

  // Question editing modal
  const [editingQuestion, setEditingQuestion] = useState<Partial<Question> | null>(null);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');

  const loadQuestions = async () => {
    const rows = await questionClient.list();
    setQuestions(rows);
    appStore.setQuestions(rows);
  };
  const loadMaster = () => masterClient.adminCategories()
    .then(data => { appStore.setCategories(data.categories); setSubcategories([...data.subcategories].sort((a, b) => a.position - b.position)); })
    .catch(cause => setError(cause instanceof Error ? cause.message : 'Gagal memuat kategori'));
  const subcategoryName = (id?: string | null) => subcategories.find(item => item.id === id)?.name;
  const categoryName = (id: string) => state.categories.find(item => item.id === id)?.name;
  useEffect(() => { void loadQuestions().catch(cause => setError(cause instanceof Error ? cause.message : 'Gagal memuat bank soal')); void loadMaster(); }, []);

  const filteredQuestions = questions.filter(q => {
    const matchSearch = q.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        q.subTopic.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        q.section.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCat = categoryFilter === 'all' || q.categoryId === categoryFilter;
    const matchStat = statusFilter === 'all' || q.status === statusFilter;
    const matchSub = subcategoryFilter === 'all' || (subcategoryFilter === 'none' ? !q.subcategoryId : q.subcategoryId === subcategoryFilter);
    const matchTier = tierFilter === 'all' || (q.tier ?? 'paid') === tierFilter;
    return matchSearch && matchCat && matchStat && matchSub && matchTier;
  });

  const canReview = ['super_admin', 'reviewer'].includes(state.currentUser.role);
  const draftIds = filteredQuestions.filter(q => q.status === 'draft').map(q => q.id);
  const handleApproveAll = async () => {
    if (!window.confirm(`Setujui ${draftIds.length} soal Draft yang sedang tampil?`)) return;
    try { const { approvedCount } = await questionClient.approve(draftIds); toast.success(`${approvedCount} soal disetujui`); await loadQuestions(); setError(''); }
    catch (cause) { setError(cause instanceof ApiError ? cause.message : 'Gagal menyetujui soal'); toast.error(cause, 'Gagal menyetujui soal'); }
  };

  // Bulk actions only ever touch ticked rows that the current filters still show.
  const selected = filteredQuestions.filter(q => selectedIds.includes(q.id));
  const allSelected = filteredQuestions.length > 0 && selected.length === filteredQuestions.length;
  const role = state.currentUser.role;
  const canDelete = role === 'super_admin';
  const statusChoices = (Object.keys(statusLabels) as QuestionStatus[]).filter(status => ['approved', 'published'].includes(status) ? canReview : ['super_admin', 'editor_soal'].includes(role));
  const canSelect = statusChoices.length > 0;
  const deletableCount = selected.filter(q => ['draft', 'archived'].includes(q.status)).length;
  const handleBulk = async () => {
    const ids = selected.map(q => q.id);
    setBulkBusy(true);
    try {
      if (bulkAction === 'delete') {
        const result = await questionClient.bulkDelete(ids);
        const skipped = [result.skippedStatus && `${result.skippedStatus} dilewati karena statusnya`, result.skippedInPackage && `${result.skippedInPackage} dilewati karena dipakai paket`].filter(Boolean).join(', ');
        toast.success(`${result.deletedCount} soal dihapus${skipped ? `, ${skipped}` : ''}`);
      } else if (bulkAction === 'tier' && bulkTier) {
        const result = await questionClient.bulkTier(ids, bulkTier);
        toast.success(`${result.updatedCount} soal dijadikan ${tierLabels[bulkTier]}${result.skippedInPackage ? `, ${result.skippedInPackage} dilewati karena dipakai paket dengan jenis lebih rendah` : ''}`);
      } else if (bulkStatus) {
        const result = await questionClient.bulkStatus(ids, bulkStatus);
        toast.success(`${result.updatedCount} soal diubah ke ${statusLabels[bulkStatus]}${result.skippedInPackage ? `, ${result.skippedInPackage} dilewati karena dipakai paket` : ''}`);
      }
      setSelectedIds([]); setBulkStatus(''); setBulkTier(''); setError('');
      await loadQuestions();
    } catch (cause) { setError(cause instanceof ApiError ? cause.message : 'Aksi massal gagal'); toast.error(cause, 'Aksi massal gagal'); }
    finally { setBulkBusy(false); setBulkAction(null); }
  };

  const handleOpenAdd = () => {
    setEditingQuestion({
      categoryId: (state.categories.find(category => category.id === categoryFilter) ?? state.categories[0])?.id ?? '',
      subcategoryId: null,
      tier: 'paid',
      section: 'TWK',
      subTopic: 'Wawasan Kebangsaan Baru',
      text: '',
      options: [
        { id: 'A', text: '', isCorrect: true },
        { id: 'B', text: '', isCorrect: false },
        { id: 'C', text: '', isCorrect: false },
        { id: 'D', text: '', isCorrect: false },
        { id: 'E', text: '', isCorrect: false }
      ],
      correctOptionId: 'A',
      explanation: '',
      pointsCorrect: 5,
      pointsWrong: 0,
      status: 'draft',
      version: 1
    });
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingQuestion || !editingQuestion.text) return;
    if (!editingQuestion.categoryId) { const message = 'Pilih kategori terlebih dahulu. Buat lewat Kelola Kategori jika belum ada.'; setError(message); toast.error(message); return; }
    const emptyOption = (editingQuestion.options || []).find(option => !option.text?.trim() && !option.imageUrl);
    if (emptyOption || (editingQuestion.options || []).length < 5) { const message = `Pilihan ${emptyOption?.id ?? 'A-E'} harus berisi teks atau gambar`; setError(message); toast.error(message); return; }
    try {
      const input = {
        categoryId: editingQuestion.categoryId, subcategoryId: editingQuestion.subcategoryId || null,
        section: editingQuestion.section || '', subTopic: editingQuestion.subTopic || '', text: editingQuestion.text,
        imageUrl: editingQuestion.imageUrl || null,
        options: editingQuestion.options || [], correctOptionId: editingQuestion.correctOptionId || 'A',
        explanation: editingQuestion.explanation || '', pointsCorrect: editingQuestion.pointsCorrect ?? 5,
        pointsWrong: editingQuestion.pointsWrong ?? 0, status: editingQuestion.status || 'draft',
        reviewerNotes: editingQuestion.reviewerNotes || null,
        tier: editingQuestion.tier || 'paid',
      } as any;
      if (editingQuestion.id) await questionClient.update(editingQuestion.id, input);
      else await questionClient.create(input);
      toast.success(editingQuestion.id ? 'Soal berhasil diperbarui' : 'Soal berhasil ditambahkan');
      await loadQuestions(); setEditingQuestion(null); setError('');
    } catch (cause) { setError(cause instanceof ApiError ? cause.message : 'Gagal menyimpan soal'); toast.error(cause, 'Gagal menyimpan soal'); }
  };

  const handleDeleteQuestion = async (id: string) => {
    if (!window.confirm('Hapus soal ini dari bank soal?')) return;
    try { await questionClient.delete(id); toast.success('Soal berhasil dihapus'); await loadQuestions(); setError(''); }
    catch (cause) { setError(cause instanceof ApiError ? cause.message : 'Gagal menghapus soal'); toast.error(cause, 'Gagal menghapus soal'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#304B47]">Bank Soal Computer Assisted Test (CBT)</h1>
          <p className="text-xs text-[#687D78]">
            Kelola naskah soal, kunci jawaban berbobot, status review kurikulum, dan versi soal.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {state.currentUser.role === 'super_admin' && <button onClick={() => setShowMaster(true)} className="px-4 py-2.5 rounded-xl border border-[#E3ECE7] bg-white hover:bg-[#F8FAF9] text-[#304B47] text-xs font-bold transition-colors">Kelola Kategori</button>}
          {canReview && draftIds.length > 0 && <button onClick={() => void handleApproveAll()} className="px-4 py-2.5 rounded-xl border border-[#A8DDD5] bg-[#E5F5ED] hover:bg-[#A8DDD5]/40 text-[#0F9E9A] text-xs font-bold transition-colors flex items-center gap-1.5"><Check className="w-3.5 h-3.5" /><span>Setujui semua ({draftIds.length})</span></button>}
          <button
            onClick={() => onNavigate('admin-import-questions')}
            className="px-4 py-2.5 rounded-xl border border-[#E3ECE7] bg-white hover:bg-[#F8FAF9] text-[#304B47] text-xs font-bold transition-colors flex items-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import Massal</span>
          </button>
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2.5 rounded-xl bg-[#0F9E9A] hover:bg-[#0C807D] text-white text-xs font-bold transition-colors flex items-center gap-1.5 shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Soal Baru</span>
          </button>
        </div>
      </div>

      {error && <div className="p-3 rounded-xl bg-[#FFE5D6] border border-[#FBD38D] text-[#DD6B20] text-xs font-semibold">{error}</div>}

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white border border-[#E3ECE7] grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-4 relative">
          <Search className="w-4 h-4 text-[#687D78] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari teks soal, subtes, topik..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#E3ECE7] text-xs text-[#304B47] focus:outline-none focus:border-[#0F9E9A]"
          />
        </div>

        <div className="sm:col-span-2">
          <select
            value={categoryFilter}
            onChange={(e) => { setCategoryFilter(e.target.value); setSubcategoryFilter('all'); }}
            className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7] text-xs text-[#304B47] bg-white focus:outline-none focus:border-[#0F9E9A]"
          >
            <option value="all">Semua Kategori</option>
            {state.categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </div>

        <div className="sm:col-span-2">
          <select
            aria-label="Filter subkategori"
            value={subcategoryFilter}
            onChange={(e) => setSubcategoryFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7] text-xs text-[#304B47] bg-white focus:outline-none focus:border-[#0F9E9A]"
          >
            <option value="all">Semua Subkategori</option>
            <option value="none">Tanpa subkategori</option>
            {subcategories.filter(item => categoryFilter === 'all' || item.categoryId === categoryFilter).map(item => <option key={item.id} value={item.id}>{categoryFilter === 'all' ? `${categoryName(item.categoryId)} / ${item.name}` : item.name}</option>)}
          </select>
        </div>

        <div className="sm:col-span-2">
          <select aria-label="Filter jenis akses" value={tierFilter} onChange={e => setTierFilter(e.target.value as QuestionTier | 'all')} className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7] text-xs text-[#304B47] bg-white focus:outline-none focus:border-[#0F9E9A]">
            <option value="all">Semua Jenis</option>
            {tierOrder.map(tier => <option key={tier} value={tier}>{tierLabels[tier]}</option>)}
          </select>
        </div>

        <div className="sm:col-span-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7] text-xs text-[#304B47] bg-white focus:outline-none focus:border-[#0F9E9A]"
          >
            <option value="all">Semua Status</option>
            <option value="draft">Draft</option>
            <option value="in_review">Dalam Review</option>
            <option value="approved">Disetujui</option>
            <option value="published">Published</option>
            <option value="archived">Diarsipkan</option>
          </select>
        </div>
      </div>

      {canSelect && selected.length > 0 && <div className="p-3 rounded-2xl bg-[#E5F5ED] border border-[#A8DDD5] flex flex-wrap items-center gap-2 text-xs">
        <span className="font-bold text-[#304B47] mr-auto">{selected.length} soal dipilih</span>
        <select aria-label="Status baru untuk soal terpilih" value={bulkStatus} onChange={e => setBulkStatus(e.target.value as QuestionStatus | '')} className="px-3 py-2 rounded-xl border border-[#E3ECE7] bg-white text-[#304B47]">
          <option value="">Ubah status ke...</option>
          {statusChoices.map(status => <option key={status} value={status}>{statusLabels[status]}</option>)}
        </select>
        <button type="button" disabled={!bulkStatus} onClick={() => setBulkAction('status')} className="px-4 py-2 rounded-xl bg-[#0F9E9A] hover:bg-[#0C807D] text-white font-bold disabled:opacity-40">Ubah Status</button>
        <select aria-label="Jenis akses baru untuk soal terpilih" value={bulkTier} onChange={e => setBulkTier(e.target.value as QuestionTier | '')} className="px-3 py-2 rounded-xl border border-[#E3ECE7] bg-white text-[#304B47]">
          <option value="">Ubah jenis ke...</option>
          {tierOrder.map(tier => <option key={tier} value={tier}>{tierLabels[tier]}</option>)}
        </select>
        <button type="button" disabled={!bulkTier} onClick={() => setBulkAction('tier')} className="px-4 py-2 rounded-xl bg-[#0F9E9A] hover:bg-[#0C807D] text-white font-bold disabled:opacity-40">Ubah Jenis</button>
        {canDelete && <button type="button" onClick={() => setBulkAction('delete')} className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold">Hapus Terpilih</button>}
        <button type="button" onClick={() => setSelectedIds([])} className="px-4 py-2 rounded-xl border border-[#E3ECE7] bg-white text-[#687D78] font-bold">Batalkan pilihan</button>
      </div>}

      <ConfirmModal
        isOpen={bulkAction !== null}
        onClose={() => { if (!bulkBusy) setBulkAction(null); }}
        onConfirm={() => void handleBulk()}
        isLoading={bulkBusy}
        isDestructive={bulkAction === 'delete'}
        title={bulkAction === 'delete' ? `Hapus ${selected.length} soal terpilih?` : bulkAction === 'tier' ? `Ubah jenis ${selected.length} soal?` : `Ubah status ${selected.length} soal?`}
        confirmText={bulkAction === 'delete' ? 'Ya, hapus' : 'Ya, ubah'}
        description={bulkAction === 'delete'
          ? `${deletableCount} soal berstatus Draft/Diarsipkan akan dihapus permanen. ${selected.length - deletableCount} soal dengan status lain dilewati. Soal yang dipakai di paket juga tidak dihapus.`
          : bulkAction === 'tier'
          ? `${selected.length} soal akan dijadikan ${bulkTier ? tierLabels[bulkTier] : ''}. Soal yang dipakai paket dengan jenis lebih rendah dilewati.`
          : `${selected.length} soal akan diubah ke ${bulkStatus ? statusLabels[bulkStatus] : ''}. Soal yang dipakai di paket tidak bisa dipindah ke Draft, Dalam Review, atau Diarsipkan.`}
      />

      {/* Questions Table */}
      <div className="bg-white rounded-3xl border border-[#E3ECE7] overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAF9] border-b border-[#E3ECE7] text-[#687D78] font-bold">
              <tr>
                {canSelect && <th className="pl-4 pr-2 py-3 w-8"><input type="checkbox" aria-label="Pilih semua soal yang tampil" checked={allSelected} disabled={filteredQuestions.length === 0} onChange={() => setSelectedIds(allSelected ? [] : filteredQuestions.map(q => q.id))} /></th>}
                <th className="px-2 py-3 w-8">No</th>
                <th className="px-3 py-3">Teks Butir Soal</th>
                <th className="px-3 py-3">Subkategori</th>
                <th className="px-3 py-3">Jenis</th>
                <th className="px-3 py-3">Subtes & Topik</th>
                <th className="px-3 py-3 whitespace-nowrap">Kunci & Skor</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3 w-24 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3ECE7]">
              {filteredQuestions.length === 0 ? (
                <tr>
                  <td colSpan={canSelect ? 9 : 8} className="p-8 text-center text-[#687D78]">
                    Tidak ada butir soal yang sesuai dengan filter.
                  </td>
                </tr>
              ) : (
                filteredQuestions.map((q, idx) => (
                  <tr key={q.id} className="hover:bg-[#F8FAF9] transition-colors">
                    {canSelect && <td className="pl-4 pr-2 py-3"><input type="checkbox" aria-label={`Pilih soal nomor ${idx + 1}`} checked={selectedIds.includes(q.id)} onChange={e => setSelectedIds(current => e.target.checked ? [...current, q.id] : current.filter(id => id !== q.id))} /></td>}
                    <td className="px-2 py-3 font-mono text-[#687D78]">{idx + 1}</td>
                    <td className="px-3 py-3 min-w-[180px] max-w-sm">
                      <p className="font-semibold text-[#304B47] line-clamp-2">{q.text}</p>
                    </td>
                    <td className="px-3 py-3">
                      <span className="font-bold text-[#304B47] block max-w-[170px] truncate" title={subcategoryName(q.subcategoryId) ?? undefined}>{subcategoryName(q.subcategoryId) ?? '-'}</span>
                      <span className="text-[11px] text-[#687D78] block max-w-[170px] truncate">{categoryName(q.categoryId)}</span>
                    </td>
                    <td className="px-3 py-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${q.tier === 'premium' ? 'bg-amber-100 text-amber-900' : q.tier === 'free' ? 'bg-emerald-50 text-emerald-800' : 'bg-[#E6F7F6] text-[#0F9E9A]'}`}>{tierLabels[q.tier ?? 'paid']}</span>
                    </td>
                    <td className="px-3 py-3">
                      <span className="font-bold text-[#0F9E9A] block">{q.section}</span>
                      <span className="text-[11px] text-[#687D78]">{q.subTopic}</span>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <span className="font-mono font-bold text-[#0F9E9A] block">Opsi {q.correctOptionId}</span>
                      <span className="text-[11px] text-[#687D78] tabular-nums">+{q.pointsCorrect} / -{q.pointsWrong}</span>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        q.status === 'published' ? 'bg-[#E5F5ED] text-[#0F9E9A]' :
                        q.status === 'in_review' ? 'bg-[#FFE5D6] text-[#DD6B20]' :
                        q.status === 'approved' ? 'bg-[#E1EFFB] text-[#2B6CB0]' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {q.status}
                      </span>
                      <span className="block mt-1 pl-1 font-mono text-[10px] text-[#687D78]">versi {q.version || 1}</span>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center justify-center gap-1.5">
                        <button type="button" onClick={() => setEditingQuestion(q)} aria-label="Edit / Pratinjau" title="Edit / Pratinjau" className="w-8 h-8 flex items-center justify-center rounded-lg border border-[#E3ECE7] text-[#0F9E9A] hover:bg-[#E5F5ED] hover:border-[#A8DDD5] transition-colors">
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        {state.currentUser.role === 'super_admin' && <button type="button" onClick={() => void handleDeleteQuestion(q.id)} aria-label="Hapus" title="Hapus" className="w-8 h-8 flex items-center justify-center rounded-lg border border-[#E3ECE7] text-red-600 hover:bg-red-50 hover:border-red-200 transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* QUESTION EDITOR & PREVIEW MODAL */}
      {editingQuestion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#304B47]/40 backdrop-blur-xs" onClick={() => setEditingQuestion(null)} />
          <div className="relative w-full max-w-5xl bg-white rounded-3xl shadow-2xl border border-[#E3ECE7] p-6 max-h-[90vh] overflow-y-auto z-10 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#E3ECE7]">
              <div>
                <span className="text-xs font-bold text-[#0F9E9A]">Editor Soal CBT (v{editingQuestion.version || 1})</span>
                <h3 className="text-lg font-bold text-[#304B47]">
                  {editingQuestion.id ? 'Edit Butir Soal' : 'Tambah Soal Baru'}
                </h3>
              </div>

              {/* Preview Toggle Device */}
              <div className="flex items-center gap-2">
                <div className="flex items-center bg-[#F8FAF9] border border-[#E3ECE7] p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setPreviewDevice('desktop')}
                    className={`p-1.5 rounded-lg ${previewDevice === 'desktop' ? 'bg-white shadow-2xs text-[#0F9E9A]' : 'text-[#687D78]'}`}
                    title="Pratinjau Desktop"
                  >
                    <Monitor className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice('mobile')}
                    className={`p-1.5 rounded-lg ${previewDevice === 'mobile' ? 'bg-white shadow-2xs text-[#0F9E9A]' : 'text-[#687D78]'}`}
                    title="Pratinjau HP"
                  >
                    <Smartphone className="w-4 h-4" />
                  </button>
                </div>
                <button onClick={() => setEditingQuestion(null)} className="p-1 text-[#687D78]">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Form Fields (7 cols) */}
              <form onSubmit={handleSaveQuestion} className="lg:col-span-7 space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-[#304B47] mb-1">Kategori</label>
                    <select
                      value={editingQuestion.categoryId}
                      onChange={(e) => setEditingQuestion({ ...editingQuestion, categoryId: e.target.value as CategoryId, subcategoryId: null })}
                      className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7] bg-white text-[#304B47]"
                    >
                      {!editingQuestion.categoryId && <option value="">Pilih kategori</option>}
                      {state.categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-[#304B47] mb-1">Status Workflow</label>
                    <select
                      value={editingQuestion.status}
                      onChange={(e) => setEditingQuestion({ ...editingQuestion, status: e.target.value as QuestionStatus })}
                      className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7] bg-white text-[#304B47]"
                    >
                      <option value="draft">Draft (Draf)</option>
                      <option value="in_review">Dalam Review</option>
                      <option value="approved">Disetujui</option>
                      <option value="published">Published</option>
                      <option value="archived">Diarsipkan</option>
                    </select>
                  </div>
                </div>

                <div><label className="block font-bold text-[#304B47] mb-1">Jenis Akses</label><select aria-label="Jenis Akses" value={editingQuestion.tier ?? 'paid'} onChange={e => setEditingQuestion({ ...editingQuestion, tier: e.target.value as QuestionTier })} className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7] bg-white text-[#304B47]">{tierOrder.map(tier => <option key={tier} value={tier}>{tierLabels[tier]}{tier === 'premium' ? ' (soal terbaru)' : ''}</option>)}</select></div>

                <div><label className="block font-bold text-[#304B47] mb-1">Subkategori (opsional)</label><select value={editingQuestion.subcategoryId || ''} onChange={e => setEditingQuestion({ ...editingQuestion, subcategoryId: e.target.value || null })} className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7] bg-white text-[#304B47]"><option value="">Tanpa subkategori</option>{subcategories.filter(item => item.categoryId === editingQuestion.categoryId).map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-[#304B47] mb-1">Subtes / Bagian</label>
                    <input
                      type="text"
                      required
                      value={editingQuestion.section}
                      onChange={(e) => setEditingQuestion({ ...editingQuestion, section: e.target.value })}
                      placeholder="Contoh: TWK, TIU, TKP, PU..."
                      className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#304B47] mb-1">Subtopik Materi</label>
                    <input
                      type="text"
                      required
                      value={editingQuestion.subTopic}
                      onChange={(e) => setEditingQuestion({ ...editingQuestion, subTopic: e.target.value })}
                      placeholder="Contoh: Silogisme, Pancasila..."
                      className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7]"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="block font-bold text-[#304B47]">Teks Pertanyaan Soal</label>
                    <ImageUploadField label="Gambar soal" value={editingQuestion.imageUrl} onChange={imageUrl => setEditingQuestion({ ...editingQuestion, imageUrl })} />
                  </div>
                  <textarea
                    rows={4}
                    required
                    value={editingQuestion.text}
                    onChange={(e) => setEditingQuestion({ ...editingQuestion, text: e.target.value })}
                    placeholder="Tuliskan butir soal di sini..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3ECE7] text-sm text-[#304B47]"
                  />
                </div>

                {/* 5 Options */}
                <div className="space-y-2">
                  <label className="block font-bold text-[#304B47]">Pilihan Jawaban (A - E)</label>
                  <p className="text-[10px] text-[#687D78]">Isi teks, unggah gambar dengan ikon gambar, atau keduanya. Untuk soal figural cukup gambar saja.</p>
                  {['A', 'B', 'C', 'D', 'E'].map((optId, idx) => {
                    const opt: Question['options'][number] = editingQuestion.options?.[idx] || { id: optId as Question['options'][number]['id'], text: '', isCorrect: optId === 'A' };
                    return (
                      <div key={optId} className="flex items-center gap-2">
                        <span className={`w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 ${
                          editingQuestion.correctOptionId === optId ? 'bg-[#0F9E9A] text-white' : 'bg-[#F8FAF9] border border-[#E3ECE7] text-[#687D78]'
                        }`}>
                          {optId}
                        </span>
                        <input
                          type="text"
                          required={!opt.imageUrl}
                          value={opt.text}
                          onChange={(e) => {
                            const newOptions = [...(editingQuestion.options || [])];
                            newOptions[idx] = { ...opt, text: e.target.value };
                            setEditingQuestion({ ...editingQuestion, options: newOptions });
                          }}
                          placeholder={opt.imageUrl ? 'Teks opsional (gambar terpasang)' : `Teks pilihan opsi ${optId}...`}
                          className="flex-1 min-w-0 px-3 py-1.5 rounded-xl border border-[#E3ECE7]"
                        />
                        <ImageUploadField label={`Gambar pilihan ${optId}`} value={opt.imageUrl} onChange={imageUrl => {
                          const newOptions = [...(editingQuestion.options || [])];
                          newOptions[idx] = { ...opt, imageUrl };
                          setEditingQuestion({ ...editingQuestion, options: newOptions });
                        }} />
                        <input type="number" min="0" max="1000" value={opt.weight ?? ''} onChange={e => { const newOptions = [...(editingQuestion.options || [])]; newOptions[idx] = { ...opt, weight: e.target.value === '' ? undefined : Number(e.target.value) }; setEditingQuestion({ ...editingQuestion, options: newOptions }); }} placeholder="Skor" title="Skor pilihan" className="w-16 px-2 py-1.5 rounded-xl border border-[#E3ECE7]" />
                        <button
                          type="button"
                          onClick={() => setEditingQuestion({ ...editingQuestion, correctOptionId: optId as any })}
                          className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold border transition-colors ${
                            editingQuestion.correctOptionId === optId
                              ? 'bg-[#E5F5ED] text-[#0F9E9A] border-[#A8DDD5]'
                              : 'bg-white text-[#687D78] border-[#E3ECE7]'
                          }`}
                        >
                          {editingQuestion.correctOptionId === optId ? '✓ Kunci' : 'Set Kunci'}
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Weights & Points */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block font-bold text-[#304B47] mb-1">Poin Jika Benar</label>
                    <input
                      type="number"
                      value={editingQuestion.pointsCorrect ?? 5}
                      onChange={(e) => setEditingQuestion({ ...editingQuestion, pointsCorrect: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#304B47] mb-1">Pengurang Jika Salah</label>
                    <input
                      type="number"
                      value={editingQuestion.pointsWrong ?? 0}
                      onChange={(e) => setEditingQuestion({ ...editingQuestion, pointsWrong: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-[#304B47] mb-1">Rasionalisasi Pembahasan Lengkap</label>
                  <textarea
                    rows={3}
                    required
                    value={editingQuestion.explanation}
                    onChange={(e) => setEditingQuestion({ ...editingQuestion, explanation: e.target.value })}
                    placeholder="Jelaskan alasan kunci jawaban dan kenapa opsi lain salah..."
                    className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7]"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingQuestion(null)}
                    className="px-4 py-2 rounded-xl border border-[#E3ECE7] font-semibold text-[#687D78]"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#0F9E9A] text-white font-bold hover:bg-[#0C807D]"
                  >
                    Simpan Soal CBT
                  </button>
                </div>
              </form>

              {/* Right Column: Live Simulator Preview (5 cols) */}
              <div className="lg:col-span-5 bg-[#F8FAF9] p-4 rounded-3xl border border-[#E3ECE7] space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[#E3ECE7] text-xs font-bold text-[#687D78]">
                  <span>Pratinjau Live Siswa ({previewDevice})</span>
                  <span className="text-[#0F9E9A]">Status: {editingQuestion.status}</span>
                </div>

                {/* Device Frame */}
                <div className={`mx-auto bg-white p-4 rounded-2xl border border-[#E3ECE7] shadow-sm space-y-3 ${
                  previewDevice === 'mobile' ? 'max-w-[280px]' : 'w-full'
                }`}>
                  <div className="flex items-center justify-between text-[11px] text-[#687D78] pb-1 border-b border-[#E3ECE7]">
                    <span>Soal Preview</span>
                    <span className="font-bold text-[#0F9E9A]">{editingQuestion.section}</span>
                  </div>

                  <p className="text-xs font-semibold text-[#304B47] leading-relaxed">
                    {editingQuestion.text || 'Teks butir pertanyaan akan tampil di sini...'}
                  </p>
                  {editingQuestion.imageUrl && <img src={assetUrl(editingQuestion.imageUrl)} alt="Gambar soal" className="max-h-44 object-contain rounded-xl" />}

                  <div className="space-y-1.5 pt-1">
                    {['A', 'B', 'C', 'D', 'E'].map((optId, idx) => {
                      const opt = editingQuestion.options?.[idx];
                      const isKey = editingQuestion.correctOptionId === optId;
                      return (
                        <div key={optId} className={`p-2 rounded-lg border text-[11px] flex items-center justify-between ${
                          isKey ? 'bg-[#E5F5ED] border-[#A8DDD5] text-[#0F9E9A] font-bold' : 'border-[#E3ECE7] text-[#687D78]'
                        }`}>
                          <span className="flex items-center gap-2">{optId}. {opt?.imageUrl && <img src={assetUrl(opt.imageUrl)} alt={`Pilihan ${optId}`} className="max-h-14 object-contain rounded" />}{opt?.text || (opt?.imageUrl ? '' : 'Pilihan opsi...')}</span>
                          {isKey && <span className="text-[10px]">✓ Kunci</span>}
                        </div>
                      );
                    })}
                  </div>

                  {editingQuestion.explanation && (
                    <div className="p-2.5 rounded-xl bg-[#F8FAF9] border border-[#E3ECE7] text-[10px] text-[#687D78] leading-relaxed">
                      <strong>Pembahasan:</strong> {editingQuestion.explanation}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {showMaster && <MasterDataModal onClose={() => { setShowMaster(false); void loadMaster(); }} />}
    </div>
  );
};

