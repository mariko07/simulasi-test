import React, { useState } from 'react';
import { appStore } from '../../services/store';
import { Question, CategoryId, QuestionStatus } from '../../types';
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
  FileText 
} from 'lucide-react';

interface AdminQuestionsProps {
  onNavigate: (view: string, param?: string) => void;
}

// --- 1. ADMIN QUESTION BANK ---
export const AdminQuestionBank: React.FC<AdminQuestionsProps> = ({ onNavigate }) => {
  const state = appStore.getState();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Question editing modal
  const [editingQuestion, setEditingQuestion] = useState<Partial<Question> | null>(null);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');

  const questions = state.questions;

  const filteredQuestions = questions.filter(q => {
    const matchSearch = q.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        q.subTopic.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        q.section.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCat = categoryFilter === 'all' || q.categoryId === categoryFilter;
    const matchStat = statusFilter === 'all' || q.status === statusFilter;
    return matchSearch && matchCat && matchStat;
  });

  const handleOpenAdd = () => {
    setEditingQuestion({
      categoryId: 'asn',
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

  const handleSaveQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingQuestion || !editingQuestion.text) return;
    appStore.saveQuestion(editingQuestion);
    setEditingQuestion(null);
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

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white border border-[#E3ECE7] grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-6 relative">
          <Search className="w-4 h-4 text-[#687D78] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari teks soal, subtes, topik..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#E3ECE7] text-xs text-[#304B47] focus:outline-none focus:border-[#0F9E9A]"
          />
        </div>

        <div className="sm:col-span-3">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7] text-xs text-[#304B47] bg-white focus:outline-none focus:border-[#0F9E9A]"
          >
            <option value="all">Semua Kategori</option>
            <option value="asn">ASN & CPNS</option>
            <option value="kampus">Masuk Kampus (SNBT)</option>
            <option value="beasiswa">Beasiswa LPDP</option>
            <option value="kerja">Kerja & BUMN</option>
            <option value="profesi">Profesi & Sertifikasi</option>
          </select>
        </div>

        <div className="sm:col-span-3">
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

      {/* Questions Table */}
      <div className="bg-white rounded-3xl border border-[#E3ECE7] overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAF9] border-b border-[#E3ECE7] text-[#687D78] font-bold">
              <tr>
                <th className="p-4 w-12">No</th>
                <th className="p-4">Teks Butir Soal</th>
                <th className="p-4">Subtes & Topik</th>
                <th className="p-4">Kunci</th>
                <th className="p-4">Bobot Skor</th>
                <th className="p-4">Versi</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3ECE7]">
              {filteredQuestions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-[#687D78]">
                    Tidak ada butir soal yang sesuai dengan filter.
                  </td>
                </tr>
              ) : (
                filteredQuestions.map((q, idx) => (
                  <tr key={q.id} className="hover:bg-[#F8FAF9] transition-colors">
                    <td className="p-4 font-mono text-[#687D78]">{idx + 1}</td>
                    <td className="p-4 max-w-sm">
                      <p className="font-semibold text-[#304B47] line-clamp-2">{q.text}</p>
                    </td>
                    <td className="p-4">
                      <span className="font-bold text-[#0F9E9A] block">{q.section}</span>
                      <span className="text-[11px] text-[#687D78]">{q.subTopic}</span>
                    </td>
                    <td className="p-4 font-mono font-bold text-[#0F9E9A]">
                      Opsi {q.correctOptionId}
                    </td>
                    <td className="p-4 tabular-nums">
                      +{q.pointsCorrect} / -{q.pointsWrong}
                    </td>
                    <td className="p-4 font-mono text-[#687D78]">
                      v{q.version || 1}
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        q.status === 'published' ? 'bg-[#E5F5ED] text-[#0F9E9A]' :
                        q.status === 'in_review' ? 'bg-[#FFE5D6] text-[#DD6B20]' :
                        q.status === 'approved' ? 'bg-[#E1EFFB] text-[#2B6CB0]' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {q.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => setEditingQuestion(q)}
                        className="px-3 py-1.5 rounded-lg border border-[#E3ECE7] hover:bg-[#F8FAF9] text-[#304B47] font-bold"
                      >
                        Edit / Pratinjau
                      </button>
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
                      onChange={(e) => setEditingQuestion({ ...editingQuestion, categoryId: e.target.value as CategoryId })}
                      className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7] bg-white text-[#304B47]"
                    >
                      <option value="asn">ASN dan Pemerintahan</option>
                      <option value="kampus">Masuk Kampus (SNBT)</option>
                      <option value="beasiswa">Beasiswa LPDP</option>
                      <option value="kerja">Kerja dan Psikotes</option>
                      <option value="profesi">Profesi dan Sertifikasi</option>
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
                  <label className="block font-bold text-[#304B47] mb-1">Teks Pertanyaan Soal</label>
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
                  {['A', 'B', 'C', 'D', 'E'].map((optId, idx) => {
                    const opt = editingQuestion.options?.[idx] || { id: optId as any, text: '', isCorrect: optId === 'A' };
                    return (
                      <div key={optId} className="flex items-center gap-2">
                        <span className={`w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 ${
                          editingQuestion.correctOptionId === optId ? 'bg-[#0F9E9A] text-white' : 'bg-[#F8FAF9] border border-[#E3ECE7] text-[#687D78]'
                        }`}>
                          {optId}
                        </span>
                        <input
                          type="text"
                          required
                          value={opt.text}
                          onChange={(e) => {
                            const newOptions = [...(editingQuestion.options || [])];
                            newOptions[idx] = { ...opt, text: e.target.value };
                            setEditingQuestion({ ...editingQuestion, options: newOptions });
                          }}
                          placeholder={`Teks pilihan opsi ${optId}...`}
                          className="flex-1 px-3 py-1.5 rounded-xl border border-[#E3ECE7]"
                        />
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

                  <div className="space-y-1.5 pt-1">
                    {['A', 'B', 'C', 'D', 'E'].map((optId, idx) => {
                      const opt = editingQuestion.options?.[idx];
                      const isKey = editingQuestion.correctOptionId === optId;
                      return (
                        <div key={optId} className={`p-2 rounded-lg border text-[11px] flex items-center justify-between ${
                          isKey ? 'bg-[#E5F5ED] border-[#A8DDD5] text-[#0F9E9A] font-bold' : 'border-[#E3ECE7] text-[#687D78]'
                        }`}>
                          <span>{optId}. {opt?.text || 'Pilihan opsi...'}</span>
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
    </div>
  );
};

// --- 2. ADMIN IMPORT QUESTIONS WIZARD ---
export const AdminImportQuestions: React.FC<AdminQuestionsProps> = ({ onNavigate }) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [fileName, setFileName] = useState<string>('template_soal_cpns_2026.csv');
  const [importedRows, setImportedRows] = useState<number>(0);

  // Demo preview data for import verification
  const previewRows = [
    { row: 1, section: 'TWK', subTopic: 'Bhinneka Tunggal Ika', text: 'Prinsip kesatuan dalam keberagaman suku dan budaya bangsa...', key: 'B', valid: true },
    { row: 2, section: 'TIU', subTopic: 'Deret Angka', text: 'Tentukan bilangan kelanjutan pola: 4, 9, 19, 39, ...', key: 'C', valid: true },
    { row: 3, section: 'TKP', subTopic: 'Jejaring Kerja', text: 'Rekan satu tim enggan berkoordinasi dalam proyek strategis...', key: 'E', valid: true },
  ];

  const handleDownloadTemplate = () => {
    alert('Mengunduh template CSV resmi: format naskah soal memuat kolom Section, SubTopic, Text, OptionA, OptionB, OptionC, OptionD, OptionE, CorrectKey, PointsCorrect, Explanation.');
  };

  const handleConfirmImport = () => {
    // Generate demo imported questions
    const sampleImport: Question[] = previewRows.map((r, i) => ({
      id: `q-imp-${Date.now()}-${i}`,
      categoryId: 'asn',
      section: r.section,
      subTopic: r.subTopic,
      text: r.text,
      options: [
        { id: 'A', text: 'Pilihan opsi jawaban A', isCorrect: r.key === 'A' },
        { id: 'B', text: 'Pilihan opsi jawaban B', isCorrect: r.key === 'B' },
        { id: 'C', text: 'Pilihan opsi jawaban C', isCorrect: r.key === 'C' },
        { id: 'D', text: 'Pilihan opsi jawaban D', isCorrect: r.key === 'D' },
        { id: 'E', text: 'Pilihan opsi jawaban E', isCorrect: r.key === 'E' },
      ],
      correctOptionId: r.key as any,
      explanation: 'Pembahasan rasionalisasi otomatis hasil import naskah kurikulum.',
      pointsCorrect: 5,
      pointsWrong: 0,
      status: 'approved',
      version: 1,
      updatedAt: new Date().toISOString().slice(0, 10)
    }));

    appStore.importQuestions(sampleImport);
    setImportedRows(sampleImport.length);
    setStep(3);
  };

  return (
    <div className="max-w-[840px] space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-[#304B47]">Import Naskah Soal Massal</h1>
        <p className="text-xs text-[#687D78]">
          Unggah puluhan butir soal sekaligus melalui format spreadsheet CSV/Excel terstandar.
        </p>
      </div>

      {/* Wizard Steps Bar */}
      <div className="p-4 rounded-2xl bg-white border border-[#E3ECE7] flex items-center justify-between text-xs font-bold">
        <span className={step >= 1 ? 'text-[#0F9E9A]' : 'text-[#687D78]'}>1. Unduh Template</span>
        <span>→</span>
        <span className={step >= 2 ? 'text-[#0F9E9A]' : 'text-[#687D78]'}>2. Pratinjau & Validasi Data</span>
        <span>→</span>
        <span className={step === 3 ? 'text-[#0F9E9A]' : 'text-[#687D78]'}>3. Selesai</span>
      </div>

      {step === 1 && (
        <div className="p-8 rounded-3xl bg-white border border-[#E3ECE7] shadow-2xs space-y-6">
          <div className="space-y-2">
            <h3 className="text-base font-bold text-[#304B47]">Langkah 1: Unduh Format Template CSV</h3>
            <p className="text-xs text-[#687D78]">
              Pastikan susunan kolom tidak diubah agar algoritma parser dapat membaca opsi dan bobot skor dengan presisi.
            </p>
            <button
              onClick={handleDownloadTemplate}
              className="px-4 py-2.5 rounded-xl bg-[#E5F5ED] hover:bg-[#A8DDD5]/40 text-[#0F9E9A] font-bold text-xs border border-[#A8DDD5] flex items-center gap-2 mt-2"
            >
              <Download className="w-4 h-4" />
              <span>Download Template_Soal_SimulasiTest.csv</span>
            </button>
          </div>

          <div className="pt-4 border-t border-[#E3ECE7] space-y-3">
            <h4 className="text-xs font-bold text-[#304B47]">Pilih File Naskah yang Sudah Diisi:</h4>
            <div className="p-8 rounded-2xl border-2 border-dashed border-[#A8DDD5] bg-[#F8FAF9] text-center space-y-3">
              <Upload className="w-8 h-8 text-[#0F9E9A] mx-auto" />
              <p className="text-xs font-bold text-[#304B47]">Klik untuk memilih file CSV atau drag-and-drop</p>
              <p className="text-[11px] text-[#687D78]">Format didukung: .CSV, .XLSX (Maksimal 5MB)</p>
              <input
                type="file"
                accept=".csv,.xlsx"
                onChange={(e) => {
                  if (e.target.files?.[0]) setFileName(e.target.files[0].name);
                }}
                className="hidden"
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
                className="inline-block px-4 py-2 rounded-xl bg-white border border-[#E3ECE7] text-xs font-bold text-[#304B47] cursor-pointer hover:bg-[#F8FAF9]"
              >
                Pilih Dokumen
              </label>
              <p className="text-[11px] text-[#0F9E9A] font-mono">File siap: {fileName}</p>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={() => setStep(2)}
              className="px-6 py-2.5 rounded-xl bg-[#0F9E9A] text-white font-bold text-xs hover:bg-[#0C807D]"
            >
              Lanjutkan ke Validasi →
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="p-8 rounded-3xl bg-white border border-[#E3ECE7] shadow-2xs space-y-6">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-[#304B47]">Langkah 2: Pratinjau & Validasi Baris Data</h3>
            <p className="text-xs text-[#687D78]">
              Catatan demo: Menampilkan simulasi 3 baris terdeteksi dari berkas "{fileName}".
            </p>
          </div>

          {/* Validation Checklist */}
          <div className="p-4 rounded-2xl bg-[#E5F5ED] border border-[#A8DDD5] flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-[#0F9E9A] font-bold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Seluruh baris naskah valid! Tidak ditemukan error format atau opsi kosong.</span>
            </div>
            <span className="font-mono font-bold text-[#304B47]">3 Baris Lolos</span>
          </div>

          <div className="border border-[#E3ECE7] rounded-2xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAF9] border-b border-[#E3ECE7] text-[#687D78] font-bold">
                <tr>
                  <th className="p-3">Baris</th>
                  <th className="p-3">Subtes</th>
                  <th className="p-3">Topik</th>
                  <th className="p-3">Penggalan Soal</th>
                  <th className="p-3">Kunci</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3ECE7]">
                {previewRows.map((r) => (
                  <tr key={r.row}>
                    <td className="p-3 font-mono">{r.row}</td>
                    <td className="p-3 font-bold text-[#0F9E9A]">{r.section}</td>
                    <td className="p-3">{r.subTopic}</td>
                    <td className="p-3 max-w-xs truncate">{r.text}</td>
                    <td className="p-3 font-mono font-bold">{r.key}</td>
                    <td className="p-3 text-[#0F9E9A] font-bold">✓ Valid</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              onClick={() => setStep(1)}
              className="px-4 py-2 rounded-xl border border-[#E3ECE7] text-xs font-semibold text-[#687D78]"
            >
              ← Kembali
            </button>
            <button
              onClick={handleConfirmImport}
              className="px-6 py-2.5 rounded-xl bg-[#0F9E9A] text-white font-bold text-xs hover:bg-[#0C807D]"
            >
              Konfirmasi Import ke Bank Soal
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="p-8 rounded-3xl bg-white border border-[#E3ECE7] text-center space-y-4 shadow-2xs">
          <div className="w-14 h-14 rounded-full bg-[#E5F5ED] text-[#0F9E9A] flex items-center justify-center mx-auto">
            <Check className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-[#304B47]">Import Soal Berhasil!</h3>
            <p className="text-xs text-[#687D78]">
              {importedRows} butir soal baru telah ditambahkan ke bank soal aktif dan siap dimasukkan ke paket tryout.
            </p>
          </div>
          <button
            onClick={() => onNavigate('admin-questions')}
            className="px-6 py-2.5 rounded-xl bg-[#0F9E9A] text-white font-bold text-xs hover:bg-[#0C807D]"
          >
            Lihat di Bank Soal →
          </button>
        </div>
      )}
    </div>
  );
};
