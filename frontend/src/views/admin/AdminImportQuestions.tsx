import React, { useEffect, useState } from 'react';
import { Check, CheckCircle2, Download, Upload } from 'lucide-react';
import { appStore } from '../../services/store';
import { importClient, masterClient, questionClient, type ImportRow, type SubcategoryRecord } from '../../services/masterClient';
import { ApiError } from '../../services/apiClient';
import type { Category, QuestionTier } from '../../types';
import { ImageUploadField } from '../../components/admin/ImageUploadField';
import { toast } from '../../services/toast';
import { tierLabels, tierOrder } from '../../components/common/PackageLabels';

const ids = ['A', 'B', 'C', 'D', 'E'] as const;
const inputClass = 'w-full px-3 py-2 rounded-xl border border-[#E3ECE7] bg-white text-[#304B47] text-xs';
// Same rules as backend/src/modules/questions/model.ts: TKP scores every option 1-5 and has no single key.
const isTkp = (question: ImportRow['question']) => {
  const code = /\b(TWK|TIU|TKP)\b/i;
  return (question.subTopic?.match(code) ?? question.section?.match(code))?.[1].toUpperCase() === 'TKP';
};
const tkpScoring = (question: ImportRow['question']) => {
  const options = question.options ?? [];
  if (options.length !== 5 || !options.every(option => Number.isInteger(option.weight) && option.weight! >= 1 && option.weight! <= 5)) return null;
  const best = Math.max(...options.map(option => option.weight!));
  return { correctOptionId: options.find(option => option.weight === best)!.id, pointsCorrect: best };
};
const summarize =(row: ImportRow) => {
  const errors: string[] = [];
  if (!row.question.text?.trim()) errors.push('Teks soal kosong');
  if (!ids.every(id => { const option = row.question.options?.find(item => item.id === id); return option?.text?.trim() || option?.imageUrl; })) errors.push('Pilihan A-E harus berisi teks atau gambar');
  if (!row.question.explanation?.trim()) errors.push('Pembahasan kosong');
  if (isTkp(row.question)) {
    if (!tkpScoring(row.question)) errors.push('Skor TKP belum lengkap (A-E bernilai 1-5)');
  } else {
    if (!ids.includes(row.question.correctOptionId)) errors.push('Kunci tidak valid');
    if (row.question.pointsCorrect < 0) errors.push('Skor tidak ditemukan');
    const weights = row.question.options?.map(option => option.weight);
    if (weights?.some(weight => weight !== undefined) && weights.some(weight => weight === undefined)) errors.push('Skor tiap pilihan harus lengkap A-E');
  }
  if (row.duplicateId) errors.push('Duplikat soal');
  return errors;
};

export const AdminImportQuestions: React.FC<{ onNavigate: (view: string, param?: string) => void }> = ({ onNavigate }) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [file, setFile] = useState<File | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState('');
  const [subcategories, setSubcategories] = useState<SubcategoryRecord[]>([]);
  const [subcategoryId, setSubcategoryId] = useState('');
  const [section, setSection] = useState('Umum');
  const [tier, setTier] = useState<QuestionTier>('paid');
  const [subTopic, setSubTopic] = useState('Import PDF');
  const [draftId, setDraftId] = useState('');
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [selectedRow, setSelectedRow] = useState<number | null>(null);
  const [savedCount, setSavedCount] = useState(0);
  const [failed, setFailed] = useState<{ row: number; reason: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { masterClient.adminCategories().then(data => { setCategories(data.categories); setSubcategories(data.subcategories); setCategoryId(data.categories[0]?.id ?? ''); }).catch(() => setError('Kategori gagal dimuat dari server.')); }, []);
  const updateRow = (rowNumber: number, change: Partial<ImportRow['question']>) => {
    // Text, options and images all count toward the duplicate check, so changing any of them clears the
    // preview's duplicate flag; the server checks again on confirmation.
    setRows(current => current.map(row => {
      if (row.row !== rowNumber) return row;
      const affectsDuplicate = ('text' in change && change.text !== row.question.text) || 'options' in change || 'imageUrl' in change;
      let question = { ...row.question, ...change };
      if (isTkp(question)) question = { ...question, ...tkpScoring(question) };
      return { ...row, question, issues: [], duplicateId: affectsDuplicate ? undefined : row.duplicateId };
    }));
  };
  const handlePreview = async () => {
    if (!file) { setError('Pilih PDF terlebih dahulu.'); return; }
    setBusy(true); setError('');
    try { const preview = await importClient.preview(file, categoryId, subcategoryId, section, subTopic, tier); setDraftId(preview.draftId); setRows(preview.rows); setSelectedRow(preview.rows[0]?.row ?? null); setStep(2); }
    catch (cause) { setError(cause instanceof ApiError ? cause.message : 'PDF gagal diproses.'); }
    finally { setBusy(false); }
  };
  const handleConfirm = async () => {
    setBusy(true); setError('');
    try {
      const result = await importClient.confirm(draftId, rows); setSavedCount(result.savedCount); setFailed(result.failed);
      if (result.savedCount) toast.success(`${result.savedCount} soal berhasil diimpor ke bank soal${result.failedCount ? `, ${result.failedCount} gagal` : ''}`);
      else toast.error(`Tidak ada soal yang tersimpan, ${result.failedCount} gagal`);
      appStore.setQuestions(await questionClient.list()); setStep(3);
    }
    catch (cause) { setError(cause instanceof ApiError ? cause.message : 'Import gagal disimpan.'); toast.error(cause, 'Import gagal disimpan'); }
    finally { setBusy(false); }
  };
  const downloadExample = () => {
    const sample = 'Nomor 1\n[TWK • Pilar Negara]\nPertanyaan soal TWK...\nA. Pilihan A\nB. Pilihan B\nC. Pilihan C\nD. Pilihan D\nE. Pilihan E\nKunci: B\nSkor: 5\nPembahasan: Penjelasan jawaban.\n\nNomor 2\n[TIU • Deret Angka]\nPertanyaan soal TIU...\nA. Pilihan A\nB. Pilihan B\nC. Pilihan C\nD. Pilihan D\nE. Pilihan E\nKunci: D\nSkor: 5\nPembahasan: Penjelasan jawaban.\n\nNomor 3\n[TKP • Anti-Radikalisme]\nPertanyaan soal TKP...\nA. Pilihan A\nB. Pilihan B\nC. Pilihan C\nD. Pilihan D\nE. Pilihan E\nKunci: D\nSkor: D=5, C=4, E=3, A=2, B=1\nPembahasan: Skor 5: alasan. Skor 4: alasan. Skor 3: alasan. Skor 2: alasan. Skor 1: alasan.';
    const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([sample], { type: 'text/plain' })); link.download = 'contoh-format-soal-pdf.txt'; link.click(); URL.revokeObjectURL(link.href);
  };
  const selected = rows.find(row => row.row === selectedRow);
  const selectedIndex = rows.findIndex(row => row.row === selectedRow);
  const validCount = rows.filter(row => row.included !== false && summarize(row).length === 0).length;
  const failedCount = rows.filter(row => row.included !== false && summarize(row).length > 0).length;

  return (
    <div className="space-y-8">
      <div><h1 className="text-2xl font-extrabold text-[#304B47]">Import Naskah Soal Massal</h1><p className="text-xs text-[#687D78]">Unggah butir soal dari PDF teks, periksa hasil parsing, lalu konfirmasi sebelum menyimpan.</p></div>
      <div className="p-4 rounded-2xl bg-white border border-[#E3ECE7] flex items-center justify-between text-xs font-bold"><span className={step >= 1 ? 'text-[#0F9E9A]' : 'text-[#687D78]'}>1. Unduh Template</span><span>→</span><span className={step >= 2 ? 'text-[#0F9E9A]' : 'text-[#687D78]'}>2. Pratinjau & Validasi Data</span><span>→</span><span className={step === 3 ? 'text-[#0F9E9A]' : 'text-[#687D78]'}>3. Selesai</span></div>
      {error && <div className="p-3 rounded-xl bg-[#FFE5D6] border border-[#FBD38D] text-[#DD6B20] text-xs font-semibold">{error}</div>}
      {step === 1 && <div className="p-8 rounded-3xl bg-white border border-[#E3ECE7] shadow-2xs space-y-6">
        <div className="space-y-2"><h3 className="text-base font-bold text-[#304B47]">Langkah 1: Unduh Format Template PDF</h3><p className="text-xs text-[#687D78]">Gunakan nomor soal, opsi A-E, Kunci, Skor, dan Pembahasan sesuai contoh.</p><button onClick={downloadExample} className="px-4 py-2.5 rounded-xl bg-[#E5F5ED] hover:bg-[#A8DDD5]/40 text-[#0F9E9A] font-bold text-xs border border-[#A8DDD5] flex items-center gap-2 mt-2"><Download className="w-4 h-4" />Download Contoh Format Soal</button></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3"><label className="text-xs font-bold">Kategori<select value={categoryId} onChange={e => { setCategoryId(e.target.value); setSubcategoryId(''); }} className={`${inputClass} mt-1`}>{categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label><label className="text-xs font-bold">Subkategori (opsional)<select value={subcategoryId} onChange={e => setSubcategoryId(e.target.value)} className={`${inputClass} mt-1`}><option value="">Tanpa subkategori</option>{subcategories.filter(item => item.categoryId === categoryId).sort((a, b) => a.position - b.position).map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><label className="text-xs font-bold">Jenis Akses<select value={tier} onChange={e => setTier(e.target.value as QuestionTier)} className={`${inputClass} mt-1`}>{tierOrder.map(item => <option key={item} value={item}>{tierLabels[item]}{item === 'premium' ? ' (soal terbaru)' : ''}</option>)}</select></label><label className="text-xs font-bold">Subtes / Bagian (TWK/TIU/TKP)<input value={section} onChange={e => setSection(e.target.value)} className={`${inputClass} mt-1`} /></label><label className="text-xs font-bold">Topik<input value={subTopic} onChange={e => setSubTopic(e.target.value)} className={`${inputClass} mt-1`} /></label></div>
        <div className="pt-4 border-t border-[#E3ECE7] space-y-3"><h4 className="text-xs font-bold text-[#304B47]">Pilih File Naskah:</h4><div className="p-8 rounded-2xl border-2 border-dashed border-[#A8DDD5] bg-[#F8FAF9] text-center space-y-3"><Upload className="w-8 h-8 text-[#0F9E9A] mx-auto" /><p className="text-xs font-bold text-[#304B47]">Klik untuk memilih file PDF</p><p className="text-[11px] text-[#687D78]">Format didukung: .PDF teks (Maksimal 5MB)</p><input type="file" accept=".pdf,application/pdf" onChange={e => setFile(e.target.files?.[0] || null)} className="hidden" id="file-upload" /><label htmlFor="file-upload" className="inline-block px-4 py-2 rounded-xl bg-white border border-[#E3ECE7] text-xs font-bold text-[#304B47] cursor-pointer hover:bg-[#F8FAF9]">Pilih Dokumen</label><p className="text-[11px] text-[#0F9E9A] font-mono">File siap: {file?.name || 'Belum dipilih'}</p></div></div>
        <div className="flex justify-end pt-2"><button disabled={busy || !file || !categoryId} onClick={handlePreview} className="px-6 py-2.5 rounded-xl bg-[#0F9E9A] text-white font-bold text-xs hover:bg-[#0C807D] disabled:opacity-40">{busy ? 'Memproses PDF...' : 'Lanjutkan ke Validasi →'}</button></div>
      </div>}
      {step === 2 && <div className="p-8 rounded-3xl bg-white border border-[#E3ECE7] shadow-2xs space-y-6">
        <div className="space-y-1"><h3 className="text-base font-bold text-[#304B47]">Langkah 2: Pratinjau & Validasi Soal</h3><p className="text-xs text-[#687D78]">Periksa dan koreksi hasil PDF "{file?.name}". Klik baris untuk mengedit.</p></div>
        <div className="p-4 rounded-2xl bg-[#E5F5ED] border border-[#A8DDD5] flex items-center justify-between text-xs"><div className="flex items-center gap-2 text-[#0F9E9A] font-bold"><CheckCircle2 className="w-4 h-4 shrink-0" /><span>{validCount} soal valid, {failedCount} perlu koreksi atau dilewati.</span></div><span className="font-mono font-bold text-[#304B47]">{rows.length} Baris</span></div>
        <div className="border border-[#E3ECE7] rounded-2xl overflow-x-auto"><table className="w-full text-left text-xs"><thead className="bg-[#F8FAF9] border-b border-[#E3ECE7] text-[#687D78] font-bold"><tr><th className="p-3">Pilih</th><th className="p-3">Baris</th><th className="p-3">Subtes / Bagian</th><th className="p-3">Penggalan Soal</th><th className="p-3">Kunci</th><th className="p-3">Status</th></tr></thead><tbody className="divide-y divide-[#E3ECE7]">{rows.map(row => <tr key={row.row} onClick={() => setSelectedRow(row.row)} className="cursor-pointer hover:bg-[#F8FAF9]"><td className="p-3"><input type="checkbox" checked={row.included !== false} onClick={event => event.stopPropagation()} onChange={e => setRows(current => current.map(item => item.row === row.row ? { ...item, included: e.target.checked } : item))} /></td><td className="p-3 font-mono">{row.row}</td><td className="p-3 font-bold text-[#0F9E9A]">{row.question.section}</td><td className="p-3 max-w-xs truncate">{row.question.text}</td><td className="p-3 font-mono font-bold">{isTkp(row.question) ? 'Bobot' : row.question.correctOptionId}</td><td className={`p-3 font-bold ${summarize(row).length ? 'text-[#DD6B20]' : 'text-[#0F9E9A]'}`}>{summarize(row).length ? summarize(row).join('; ') : '✓ Valid'}</td></tr>)}</tbody></table></div>
        {selected && <div key={selected.row} className="p-4 rounded-2xl bg-[#F8FAF9] border border-[#E3ECE7] space-y-3 text-xs"><h4 className="font-bold text-[#304B47]">Koreksi Soal Nomor {selected.row}</h4><div className="grid grid-cols-2 gap-2"><label className="font-bold">Subtes / Bagian (TWK/TIU/TKP)<input value={selected.question.section} onChange={e => updateRow(selected.row, { section: e.target.value })} className={`${inputClass} mt-1`} /></label><label className="font-bold">Topik<input value={selected.question.subTopic} onChange={e => updateRow(selected.row, { subTopic: e.target.value })} className={`${inputClass} mt-1`} /></label></div><div className="flex items-center justify-between gap-2"><span className="font-bold">Teks Soal</span><ImageUploadField label="Gambar soal" value={selected.question.imageUrl} onChange={imageUrl => updateRow(selected.row, { imageUrl })} /></div><label className="block"><textarea aria-label="Teks Soal" rows={3} value={selected.question.text} onChange={e => updateRow(selected.row, { text: e.target.value })} className={`${inputClass} mt-1`} /></label><div className="grid grid-cols-1 sm:grid-cols-2 gap-2">{ids.map(id => { const option = selected.question.options.find(item => item.id === id)!; return <div key={id} className="flex gap-2 items-center"><span className="font-bold">{id}</span><input value={option.text} placeholder={option.imageUrl ? 'Teks opsional (gambar terpasang)' : ''} onChange={e => updateRow(selected.row, { options: selected.question.options.map(item => item.id === id ? { ...item, text: e.target.value } : item) })} className={inputClass} /><ImageUploadField label={`Gambar pilihan ${id}`} value={option.imageUrl} onChange={imageUrl => updateRow(selected.row, { options: selected.question.options.map(item => item.id === id ? { ...item, imageUrl } : item) })} /><input type="number" min="0" max="1000" placeholder="Skor" title="Skor pilihan" value={option.weight ?? ''} onChange={e => updateRow(selected.row, { options: selected.question.options.map(item => item.id === id ? { ...item, weight: e.target.value === '' ? undefined : Number(e.target.value) } : item) })} className="w-16 px-2 py-2 rounded-xl border border-[#E3ECE7]" /></div>; })}</div>{isTkp(selected.question) ? <p className="text-[#687D78]">Soal TKP tidak memakai satu kunci benar. Isi skor 1-5 pada setiap pilihan di atas.</p> : <div className="grid grid-cols-2 gap-2"><label className="font-bold">Kunci<select value={selected.question.correctOptionId} onChange={e => updateRow(selected.row, { correctOptionId: e.target.value as typeof ids[number] })} className={`${inputClass} mt-1`}><option value="">Pilih kunci</option>{ids.map(id => <option key={id}>{id}</option>)}</select></label><label className="font-bold">Skor Benar<input type="number" min="0" max="1000" value={selected.question.pointsCorrect} onChange={e => updateRow(selected.row, { pointsCorrect: Number(e.target.value) })} className={`${inputClass} mt-1`} /></label></div>}<label className="block font-bold">Pembahasan<textarea rows={3} value={selected.question.explanation} onChange={e => updateRow(selected.row, { explanation: e.target.value })} className={`${inputClass} mt-1`} /></label></div>}
        {selected && <nav aria-label="Navigasi koreksi soal" className="space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2"><button type="button" disabled={selectedIndex <= 0} onClick={() => setSelectedRow(rows[selectedIndex - 1].row)} className="px-4 py-2 rounded-xl border border-[#E3ECE7] font-bold text-[#304B47] disabled:opacity-40">← Soal Sebelumnya</button><span className="font-semibold text-[#687D78]">{selectedIndex + 1} dari {rows.length}</span><button type="button" disabled={selectedIndex >= rows.length - 1} onClick={() => setSelectedRow(rows[selectedIndex + 1].row)} className="px-4 py-2 rounded-xl bg-[#0F9E9A] text-white font-bold disabled:opacity-40">Soal Berikutnya →</button></div>
          <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">{rows.map(row => <button type="button" key={row.row} onClick={() => setSelectedRow(row.row)} aria-current={row.row === selectedRow} title={summarize(row).join('; ') || 'Valid'} className={`w-9 py-1.5 rounded-lg border font-mono font-bold ${row.row === selectedRow ? 'bg-[#0F9E9A] border-[#0F9E9A] text-white' : summarize(row).length ? 'bg-[#FFE5D6] border-[#FBD38D] text-[#DD6B20]' : 'bg-white border-[#E3ECE7] text-[#304B47]'}`}>{row.row}</button>)}</div>
        </nav>}
        <div className="flex items-center justify-between pt-2"><button onClick={() => setStep(1)} className="px-4 py-2 rounded-xl border border-[#E3ECE7] text-xs font-semibold text-[#687D78]">← Kembali</button><button disabled={busy || validCount === 0} onClick={handleConfirm} className="px-6 py-2.5 rounded-xl bg-[#0F9E9A] text-white font-bold text-xs hover:bg-[#0C807D] disabled:opacity-40">{busy ? 'Menyimpan...' : 'Konfirmasi Import ke Bank Soal'}</button></div>
      </div>}
      {step === 3 && <div className="p-8 rounded-3xl bg-white border border-[#E3ECE7] text-center space-y-4 shadow-2xs"><div className="w-14 h-14 rounded-full bg-[#E5F5ED] text-[#0F9E9A] flex items-center justify-center mx-auto"><Check className="w-7 h-7" /></div><div className="space-y-1"><h3 className="text-lg font-bold text-[#304B47]">Import Soal Selesai</h3><p className="text-xs text-[#687D78]">{savedCount} butir soal tersimpan sebagai draft. {failed.length} gagal diproses.</p>{failed.map(item => <p key={item.row} className="text-xs text-[#DD6B20]">Baris {item.row}: {item.reason}</p>)}</div><button onClick={() => onNavigate('admin-questions')} className="px-6 py-2.5 rounded-xl bg-[#0F9E9A] text-white font-bold text-xs hover:bg-[#0C807D]">Lihat di Bank Soal →</button></div>}
    </div>
  );
};
