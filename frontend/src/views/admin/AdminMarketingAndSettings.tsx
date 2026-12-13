import React, { useEffect, useState } from 'react';
import { appStore } from '../../services/store';
import { businessClient, type PaymentAccountInput } from '../../services/businessClient';
import { assetUrl } from '../../services/apiClient';
import { SimulasiTestLogo } from '../../components/common/SimulasiTestLogo';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { toast } from '../../services/toast';
import { Article, LeadPartner, SupportTicket, type Branding, type PaymentAccount } from '../../types';
import { 
  FileText, 
  MessageSquare, 
  HelpCircle, 
  ShieldAlert, 
  Settings, 
  Plus, 
  Edit, 
  Check, 
  RotateCcw, 
  ExternalLink, 
  X,
  Mail,
  Phone,
  Landmark,
  QrCode,
  Trash2
} from 'lucide-react';

interface AdminViewsProps {
  onNavigate: (view: string, param?: string) => void;
}

// --- 1. ADMIN CMS ARTICLES & SEO ---
export const AdminCMSArticles: React.FC<AdminViewsProps> = () => {
  const state = appStore.getState();
  const articles = state.articles;
  const [editingArticle, setEditingArticle] = useState<Partial<Article> | null>(null);

  const handleOpenAdd = () => {
    setEditingArticle({
      title: '',
      slug: '',
      category: 'Tips & Panduan',
      summary: '',
      content: '',
      author: 'Tim Akademik SimulasiTest',
      readTimeMinutes: 5,
      tags: ['Edukasi', 'Tips Ujian'],
      imageUrl: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=800&q=80',
      metaTitle: '',
      metaDescription: ''
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingArticle || !editingArticle.title) return;
    try {
      const input = { ...editingArticle, slug: editingArticle.slug || editingArticle.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') } as Article;
      if (editingArticle.id) await businessClient.updateArticle(editingArticle.id, input); else await businessClient.createArticle(input);
      toast.success(editingArticle.id ? 'Artikel berhasil diperbarui' : 'Artikel berhasil ditambahkan');
      appStore.setBusinessData(await businessClient.adminData()); setEditingArticle(null);
    } catch (error) { toast.error(error, 'Gagal menyimpan artikel'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#304B47]">CMS Artikel & Optimasi SEO</h1>
          <p className="text-xs text-[#687D78]">Kelola artikel edukasi, metadata pencarian, dan konten landing page.</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 rounded-xl bg-[#0F9E9A] hover:bg-[#0C807D] text-white text-xs font-bold transition-colors flex items-center gap-1.5 shadow-xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Tulis Artikel Baru</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-[#E3ECE7] overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAF9] border-b border-[#E3ECE7] text-[#687D78] font-bold">
              <tr>
                <th className="p-4">Judul Artikel</th>
                <th className="p-4">Kategori</th>
                <th className="p-4">Penulis</th>
                <th className="p-4">Tanggal Rilis</th>
                <th className="p-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3ECE7]">
              {articles.map((art) => (
                <tr key={art.id} className="hover:bg-[#F8FAF9] transition-colors">
                  <td className="p-4 max-w-sm">
                    <p className="font-bold text-[#304B47] line-clamp-1">{art.title}</p>
                    <p className="text-[11px] text-[#687D78] line-clamp-1">{art.summary}</p>
                  </td>
                  <td className="p-4 font-semibold text-[#0F9E9A]">{art.category}</td>
                  <td className="p-4 text-[#687D78]">{art.author}</td>
                  <td className="p-4 text-[#687D78]">{art.publishedAt}</td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => setEditingArticle(art)}
                      className="px-3 py-1.5 rounded-lg border border-[#E3ECE7] hover:bg-[#F8FAF9] text-[#304B47] font-bold"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editingArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#304B47]/40 backdrop-blur-xs" onClick={() => setEditingArticle(null)} />
          <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-[#E3ECE7] p-6 max-h-[90vh] overflow-y-auto z-10 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E3ECE7]">
              <h3 className="text-lg font-bold text-[#304B47]">
                {editingArticle.id ? 'Edit Artikel' : 'Tulis Artikel Baru'}
              </h3>
              <button onClick={() => setEditingArticle(null)} className="p-1 text-[#687D78]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-[#304B47] mb-1">Judul Artikel</label>
                <input
                  type="text"
                  required
                  value={editingArticle.title}
                  onChange={(e) => setEditingArticle({ ...editingArticle, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#304B47] mb-1">Kategori</label>
                  <input
                    type="text"
                    value={editingArticle.category}
                    onChange={(e) => setEditingArticle({ ...editingArticle, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#304B47] mb-1">Penulis</label>
                  <input
                    type="text"
                    value={editingArticle.author}
                    onChange={(e) => setEditingArticle({ ...editingArticle, author: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#304B47] mb-1">Ringkasan (Summary)</label>
                <textarea
                  rows={2}
                  value={editingArticle.summary}
                  onChange={(e) => setEditingArticle({ ...editingArticle, summary: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#304B47] mb-1">Isi Konten Artikel</label>
                <textarea
                  rows={6}
                  required
                  value={editingArticle.content}
                  onChange={(e) => setEditingArticle({ ...editingArticle, content: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#304B47] mb-1">URL Gambar Header</label>
                <input
                  type="text"
                  value={editingArticle.imageUrl}
                  onChange={(e) => setEditingArticle({ ...editingArticle, imageUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E3ECE7]"
                />
              </div>

              <div className="pt-3 border-t border-[#E3ECE7] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingArticle(null)}
                  className="px-4 py-2 rounded-xl border border-[#E3ECE7] text-[#687D78] font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#0F9E9A] text-white font-bold hover:bg-[#0C807D]"
                >
                  Simpan Artikel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// --- 2. ADMIN LEADS KERJASAMA LEMBAGA ---
export const AdminLeads: React.FC<AdminViewsProps> = () => {
  const state = appStore.getState();
  const leads = state.leads;

  const handleUpdateStatus = async (leadId: string, status: LeadPartner['status']) => {
    try { await businessClient.updateLeadStatus(leadId, status); toast.success('Status lead berhasil diperbarui'); appStore.setBusinessData(await businessClient.adminData()); }
    catch (error) { toast.error(error, 'Gagal mengubah status lead'); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#304B47]">Lead Kerjasama Lembaga (B2B)</h1>
        <p className="text-xs text-[#687D78]">Permintaan kemitraan tryout massal dari sekolah, bimbel, dan kampus.</p>
      </div>

      <div className="bg-white rounded-3xl border border-[#E3ECE7] overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAF9] border-b border-[#E3ECE7] text-[#687D78] font-bold">
              <tr>
                <th className="p-4">Nama Lembaga</th>
                <th className="p-4">Kontak PIC</th>
                <th className="p-4">Jenis</th>
                <th className="p-4">Est. Siswa</th>
                <th className="p-4">Catatan Permintaan</th>
                <th className="p-4">Status Follow-up</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3ECE7]">
              {leads.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-[#687D78]">
                    Belum ada pengajuan kerjasama lembaga.
                  </td>
                </tr>
              ) : (
                leads.map((l) => (
                  <tr key={l.id} className="hover:bg-[#F8FAF9] transition-colors">
                    <td className="p-4 font-bold text-[#304B47]">{l.institutionName}</td>
                    <td className="p-4 text-[#687D78]">
                      <p className="font-semibold text-[#304B47]">{l.contactPerson}</p>
                      <p className="text-[11px]">{l.email} · {l.phone}</p>
                    </td>
                    <td className="p-4 uppercase text-[#0F9E9A] font-bold">{l.institutionType}</td>
                    <td className="p-4 font-mono font-bold text-[#304B47]">{l.estimatedStudents} Siswa</td>
                    <td className="p-4 max-w-xs text-[#687D78] text-[11px]">{l.message || '-'}</td>
                    <td className="p-4">
                      <select
                        value={l.status}
                        onChange={(e) => handleUpdateStatus(l.id, e.target.value as any)}
                        className="px-2.5 py-1 rounded-lg border border-[#E3ECE7] text-xs font-bold text-[#304B47] bg-white"
                      >
                        <option value="baru">Baru</option>
                        <option value="dihubungi">Dihubungi</option>
                        <option value="proses">Dalam Proses</option>
                        <option value="selesai">Kerjasama Aktif</option>
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// --- 3. ADMIN TICKETS ---
export const AdminTickets: React.FC<AdminViewsProps> = () => {
  const state = appStore.getState();
  const tickets = state.tickets;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#304B47]">Tiket Bantuan Pelanggan</h1>
        <p className="text-xs text-[#687D78]">Laporan kendala atau pertanyaan dari member platform.</p>
      </div>

      <div className="bg-white rounded-3xl border border-[#E3ECE7] overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAF9] border-b border-[#E3ECE7] text-[#687D78] font-bold">
              <tr>
                <th className="p-4">No. Tiket</th>
                <th className="p-4">Member</th>
                <th className="p-4">Subjek Pertanyaan</th>
                <th className="p-4">Prioritas</th>
                <th className="p-4">Status</th>
                <th className="p-4">Waktu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3ECE7]">
              {tickets.map((t) => (
                <tr key={t.id} className="hover:bg-[#F8FAF9] transition-colors">
                  <td className="p-4 font-mono font-bold text-[#0F9E9A]">{t.ticketNumber}</td>
                  <td className="p-4">
                    <p className="font-bold text-[#304B47]">{t.userName}</p>
                    <p className="text-[11px] text-[#687D78]">{t.userEmail}</p>
                  </td>
                  <td className="p-4 max-w-sm">
                    <p className="font-bold text-[#304B47]">{t.subject}</p>
                    <p className="text-[11px] text-[#687D78] line-clamp-1">{t.message}</p>
                  </td>
                  <td className="p-4 uppercase text-[#687D78] font-bold">{t.priority}</td>
                  <td className="p-4">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E5F5ED] text-[#0F9E9A]">
                      {t.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="p-4 text-[#687D78]">{t.createdAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// --- 4. ADMIN ROLES MATRIX ---
export const AdminRolesMatrix: React.FC<AdminViewsProps> = () => {
  const roles = [
    { role: 'Super Admin', desc: 'Akses penuh ke seluruh modul, konfigurasi sistem, dan audit ledger', bankSoal: 'Full', orders: 'Full', member: 'Full', cms: 'Full' },
    { role: 'Editor Soal', desc: 'Membuat dan mengedit draf butir soal CBT', bankSoal: 'Create/Edit', orders: 'No Access', member: 'View Only', cms: 'No Access' },
    { role: 'Reviewer Kurikulum', desc: 'Meninjau kisi-kisi dan menyetujui (approve) naskah soal', bankSoal: 'Approve', orders: 'No Access', member: 'No Access', cms: 'Review' },
    { role: 'Finance', desc: 'Memantau verifikasi transaksi payment dan koreksi buku kas', bankSoal: 'View Only', orders: 'Full', member: 'Ledger Only', cms: 'No Access' },
    { role: 'Customer Service', desc: 'Menangani tiket bantuan member dan memeriksa status order', bankSoal: 'View Only', orders: 'View Only', member: 'Support', cms: 'No Access' },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold text-[#304B47]">Matriks Hak Akses Peran (RBAC)</h1>
        <p className="text-xs text-[#687D78]">
          Pratinjau struktur perizinan Role-Based Access Control untuk tim operasional platform.
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-[#E5F5ED] border border-[#A8DDD5] text-xs text-[#304B47]">
        <strong>Hak Akses:</strong> Izin setiap peran ditegakkan oleh middleware backend Hono pada seluruh API administrasi.
      </div>

      <div className="bg-white rounded-3xl border border-[#E3ECE7] overflow-hidden shadow-2xs">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F8FAF9] border-b border-[#E3ECE7] text-[#687D78] font-bold">
            <tr>
              <th className="p-4">Peran (Role)</th>
              <th className="p-4">Deskripsi Tugas</th>
              <th className="p-4">Bank Soal</th>
              <th className="p-4">Payment & Order</th>
              <th className="p-4">Member Data</th>
              <th className="p-4">CMS Artikel</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E3ECE7]">
            {roles.map((r, idx) => (
              <tr key={idx} className="hover:bg-[#F8FAF9]">
                <td className="p-4 font-bold text-[#0F9E9A]">{r.role}</td>
                <td className="p-4 text-[#687D78]">{r.desc}</td>
                <td className="p-4 font-semibold text-[#304B47]">{r.bankSoal}</td>
                <td className="p-4 font-semibold text-[#304B47]">{r.orders}</td>
                <td className="p-4 font-semibold text-[#304B47]">{r.member}</td>
                <td className="p-4 font-semibold text-[#304B47]">{r.cms}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// --- 5. ADMIN SETTINGS & RESET DATA DEMO ---
export const AdminSettings: React.FC<AdminViewsProps> = () => {
  const handleResetData = async () => {
    try { appStore.setBusinessData(await businessClient.adminData()); window.location.reload(); }
    catch (error) { toast.error(error, 'Gagal memuat ulang data'); }
  };

  return (
    <div className="max-w-[700px] space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-[#304B47]">Pengaturan Sistem & Demonstrasi</h1>
        <p className="text-xs text-[#687D78]">Ringkasan konfigurasi dan penyegaran data administrasi.</p>
      </div>

      {appStore.getState().currentUser.role === 'super_admin' && <><BrandingManager /><PaymentAccountsManager /></>}

      <div className="p-8 rounded-3xl bg-white border border-[#E3ECE7] shadow-2xs space-y-6">
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-[#304B47]">Konfigurasi Aplikasi</h3>
          <div className="p-4 rounded-2xl bg-[#F8FAF9] border border-[#E3ECE7] text-xs space-y-2 text-[#687D78]">
            <div className="flex justify-between">
              <span>Masa Akses Default Paket:</span>
              <strong className="text-[#304B47]">30 Hari</strong>
            </div>
            <div className="flex justify-between">
              <span>Kuota Percobaan Default:</span>
              <strong className="text-[#304B47]">3x Ujian</strong>
            </div>
            <div className="flex justify-between">
              <span>Saldo Awal Pendaftar Baru:</span>
              <strong className="text-[#0F9E9A]">{appStore.getState().signupBonusPoints ?? 35} Poin</strong>
            </div>
            <div className="flex justify-between">
              <span>Penyimpanan Interaksi:</span>
              <strong className="text-[#304B47]">MySQL dan Redis</strong>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#E3ECE7] space-y-3">
          <h3 className="text-sm font-bold text-red-700">Penyegaran Data Admin</h3>
          <p className="text-xs text-[#687D78] leading-relaxed">
            Memuat ulang data transaksi, member, dan aktivitas terbaru dari server tanpa mengubah data tersimpan.
          </p>
          <button
            type="button"
            onClick={handleResetData}
            className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-xs transition-colors flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Muat Ulang Data Admin</span>
          </button>
        </div>
      </div>
    </div>
  );
};

// --- SITE LOGO ---
const BrandingManager: React.FC = () => {
  const saved = appStore.getState().branding;
  const [draft, setDraft] = useState<Branding>(saved);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const changed = draft.logoUrl !== saved.logoUrl || draft.showText !== saved.showText;

  const handleFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { setFormError('Ukuran logo maksimal 2 MB.'); return; }
    setUploading(true); setFormError('');
    try { const logoUrl = await businessClient.uploadLogo(file); setDraft(current => ({ ...current, logoUrl })); }
    catch (error) { setFormError(error instanceof Error ? error.message : 'Gagal mengunggah logo'); }
    finally { setUploading(false); }
  };

  const handleSave = async () => {
    setSaving(true); setFormError('');
    try {
      const branding = await businessClient.updateBranding(draft);
      appStore.setBusinessData({ branding }); setDraft(branding);
      toast.success('Logo disimpan');
    } catch (error) { setFormError(error instanceof Error ? error.message : 'Gagal menyimpan logo'); }
    finally { setSaving(false); }
  };

  return (
    <div className="p-8 rounded-3xl bg-white border border-[#E3ECE7] shadow-2xs space-y-4">
      <div>
        <h3 className="text-sm font-bold text-[#304B47]">Logo Aplikasi</h3>
        <p className="text-xs text-[#687D78]">Tampil di semua halaman. PNG, JPG, GIF, atau WEBP, maksimal 2 MB. Disarankan PNG dengan latar transparan.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="p-5 rounded-2xl bg-[#0F9E9A] flex items-center justify-center overflow-hidden"><SimulasiTestLogo variant="light" size="md" branding={draft} /></div>
        <div className="p-5 rounded-2xl bg-white border border-[#E3ECE7] flex items-center justify-center overflow-hidden"><SimulasiTestLogo variant="dark" size="md" branding={draft} /></div>
      </div>

      {draft.logoUrl && (
        <label className="flex items-start gap-2 text-xs text-[#304B47]">
          <input type="checkbox" className="mt-0.5" checked={draft.showText} onChange={e => setDraft({ ...draft, showText: e.target.checked })} />
          <span><strong>Tampilkan tulisan “SimulasiTest” di samping logo</strong><br /><span className="text-[#687D78]">Matikan jika gambar logo sudah memuat nama. Saat aktif, logo juga dipakai sebagai ikon tab browser.</span></span>
        </label>
      )}

      {formError && <p role="alert" className="text-xs text-red-700">{formError}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <label className="px-4 py-2 rounded-xl border border-[#E3ECE7] text-xs font-bold text-[#304B47] cursor-pointer hover:bg-[#F8FAF9]">
          {uploading ? 'Mengunggah...' : 'Pilih Gambar'}
          <input type="file" accept="image/png,image/jpeg,image/gif,image/webp" onChange={handleFile} disabled={uploading || saving} className="sr-only" />
        </label>
        {draft.logoUrl && <button type="button" disabled={uploading || saving} onClick={() => { setFormError(''); setDraft({ logoUrl: null, showText: true }); }} className="px-4 py-2 rounded-xl border border-[#E3ECE7] text-xs font-semibold text-[#687D78] hover:bg-[#F8FAF9] disabled:opacity-50">Kembalikan Logo Bawaan</button>}
        <button type="button" onClick={handleSave} disabled={!changed || uploading || saving} className="px-4 py-2 rounded-xl bg-[#0F9E9A] hover:bg-[#0C807D] disabled:opacity-50 text-white text-xs font-bold">{saving ? 'Menyimpan...' : 'Simpan'}</button>
        {changed && !uploading && <span className="text-xs text-[#687D78]">Belum disimpan</span>}
      </div>
    </div>
  );
};

// --- PAYMENT ACCOUNTS (bank transfer and QRIS) ---
const emptyAccount: PaymentAccountInput = { type: 'bank', label: '', accountNumber: '', accountHolder: '', qrImageUrl: null, isActive: true, sortOrder: 0 };

const PaymentAccountsManager: React.FC = () => {
  const [accounts, setAccounts] = useState<PaymentAccount[] | null>(null);
  const [editing, setEditing] = useState<{ id?: string; value: PaymentAccountInput } | null>(null);
  const [deleting, setDeleting] = useState<PaymentAccount | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState('');

  const load = () => businessClient.adminPaymentAccounts().then(setAccounts).catch(error => { setAccounts([]); toast.error(error, 'Gagal memuat metode pembayaran'); });
  useEffect(() => { void load(); }, []);

  const update = (patch: Partial<PaymentAccountInput>) => setEditing(current => current && { ...current, value: { ...current.value, ...patch } });

  const handleQrFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { setFormError('Ukuran gambar QR maksimal 2 MB.'); return; }
    setUploading(true); setFormError('');
    try { update({ qrImageUrl: await businessClient.uploadPaymentImage(file) }); }
    catch (error) { setFormError(error instanceof Error ? error.message : 'Gagal mengunggah gambar QR'); }
    finally { setUploading(false); }
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editing || saving) return;
    const value = editing.value;
    if (value.type === 'bank' && !value.accountNumber?.trim()) { setFormError('Nomor rekening wajib diisi.'); return; }
    if (value.type === 'qris' && !value.qrImageUrl) { setFormError('Upload gambar QRIS terlebih dahulu.'); return; }
    setSaving(true); setFormError('');
    const input = { ...value, accountNumber: value.type === 'bank' ? value.accountNumber : null, qrImageUrl: value.type === 'qris' ? value.qrImageUrl : null };
    try {
      if (editing.id) await businessClient.updatePaymentAccount(editing.id, input); else await businessClient.createPaymentAccount(input);
      toast.success('Metode pembayaran disimpan');
      setEditing(null); await load();
    } catch (error) { setFormError(error instanceof Error ? error.message : 'Gagal menyimpan'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try { await businessClient.deletePaymentAccount(deleting.id); toast.success('Metode pembayaran dihapus'); setDeleting(null); await load(); }
    catch (error) { toast.error(error, 'Gagal menghapus'); }
  };

  const inputClass = 'w-full px-3 py-2 rounded-xl border border-[#E3ECE7] text-xs text-[#304B47] focus:outline-none focus:border-[#0F9E9A]';

  return (
    <div className="p-8 rounded-3xl bg-white border border-[#E3ECE7] shadow-2xs space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-[#304B47]">Rekening & QRIS Pembayaran</h3>
          <p className="text-xs text-[#687D78]">Ditampilkan ke member saat top up poin. Order yang sudah dibuat tetap memakai data saat order dibuat.</p>
        </div>
        <button type="button" onClick={() => { setFormError(''); setEditing({ value: { ...emptyAccount, sortOrder: accounts?.length ?? 0 } }); }} className="shrink-0 px-3 py-2 rounded-xl bg-[#0F9E9A] hover:bg-[#0C807D] text-white text-xs font-bold flex items-center gap-1.5">
          <Plus className="w-3.5 h-3.5" />Tambah
        </button>
      </div>

      {accounts === null ? <p className="text-xs text-[#687D78]">Memuat...</p> : accounts.length === 0 ? (
        <p className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800">Belum ada rekening atau QRIS. Member belum bisa top up sampai minimal satu metode aktif.</p>
      ) : (
        <div className="space-y-2">
          {accounts.map(account => (
            <div key={account.id} className="p-3.5 rounded-2xl border border-[#E3ECE7] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#F8FAF9] border border-[#E3ECE7] flex items-center justify-center text-[#0F9E9A] shrink-0 overflow-hidden">
                  {account.type === 'qris' && account.qrImageUrl ? <img src={assetUrl(account.qrImageUrl)} alt="" className="w-full h-full object-cover" /> : account.type === 'bank' ? <Landmark className="w-5 h-5" /> : <QrCode className="w-5 h-5" />}
                </div>
                <div className="min-w-0 text-xs">
                  <p className="font-bold text-[#304B47] truncate">{account.type === 'bank' ? `${account.label} · ${account.accountNumber}` : `QRIS ${account.label}`}</p>
                  <p className="text-[#687D78] truncate">a.n. {account.accountHolder}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${account.isActive ? 'bg-[#E5F5ED] text-[#0F9E9A]' : 'bg-gray-100 text-gray-600'}`}>{account.isActive ? 'Aktif' : 'Nonaktif'}</span>
                <button type="button" onClick={() => { setFormError(''); const { id, createdAt: _createdAt, ...value } = account; setEditing({ id, value }); }} className="p-2 rounded-lg border border-[#E3ECE7] hover:bg-[#F8FAF9]" aria-label="Ubah"><Edit className="w-3.5 h-3.5" /></button>
                <button type="button" onClick={() => setDeleting(account)} className="p-2 rounded-lg border border-[#E3ECE7] hover:bg-red-50 text-red-600" aria-label="Hapus"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#304B47]/40 backdrop-blur-xs" onClick={() => setEditing(null)} />
          <form onSubmit={handleSave} role="dialog" aria-modal="true" className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-[#E3ECE7] p-6 z-10 space-y-3 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-[#E3ECE7]">
              <h3 className="text-base font-extrabold text-[#304B47]">{editing.id ? 'Ubah' : 'Tambah'} Metode Pembayaran</h3>
              <button type="button" onClick={() => setEditing(null)} aria-label="Tutup" className="p-1.5 rounded-lg hover:bg-[#F8FAF9]"><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(['bank', 'qris'] as const).map(type => (
                <button key={type} type="button" onClick={() => update({ type })} className={`py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${editing.value.type === type ? 'bg-[#E5F5ED] border-[#0F9E9A] text-[#0F9E9A]' : 'border-[#E3ECE7] text-[#687D78]'}`}>
                  {type === 'bank' ? <><Landmark className="w-4 h-4" />Rekening Bank</> : <><QrCode className="w-4 h-4" />QRIS</>}
                </button>
              ))}
            </div>
            <label className="block space-y-1 text-xs font-bold text-[#304B47]">
              <span>{editing.value.type === 'bank' ? 'Nama Bank' : 'Nama Merchant QRIS'}</span>
              <input required minLength={2} maxLength={128} value={editing.value.label} onChange={e => update({ label: e.target.value })} placeholder={editing.value.type === 'bank' ? 'BCA' : 'Simulasi Test'} className={inputClass} />
            </label>
            {editing.value.type === 'bank' && (
              <label className="block space-y-1 text-xs font-bold text-[#304B47]">
                <span>Nomor Rekening</span>
                <input required inputMode="numeric" maxLength={63} value={editing.value.accountNumber ?? ''} onChange={e => update({ accountNumber: e.target.value })} placeholder="1234567890" className={inputClass} />
              </label>
            )}
            <label className="block space-y-1 text-xs font-bold text-[#304B47]">
              <span>Atas Nama</span>
              <input required minLength={2} maxLength={255} value={editing.value.accountHolder} onChange={e => update({ accountHolder: e.target.value })} placeholder="PT Simulasi Test Indonesia" className={inputClass} />
            </label>
            {editing.value.type === 'qris' && (
              <div className="space-y-1.5 text-xs">
                <span className="font-bold text-[#304B47]">Gambar QRIS</span>
                {editing.value.qrImageUrl && <img src={assetUrl(editing.value.qrImageUrl)} alt="QRIS" className="w-40 h-40 object-contain rounded-xl border border-[#E3ECE7]" />}
                <label className="inline-block px-3 py-2 rounded-xl border border-[#E3ECE7] font-bold text-[#304B47] cursor-pointer hover:bg-[#F8FAF9]">
                  {uploading ? 'Mengunggah...' : editing.value.qrImageUrl ? 'Ganti Gambar' : 'Upload Gambar QRIS'}
                  <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleQrFile} disabled={uploading} className="hidden" />
                </label>
              </div>
            )}
            <div className="grid grid-cols-2 gap-3 items-end">
              <label className="block space-y-1 text-xs font-bold text-[#304B47]">
                <span>Urutan Tampil</span>
                <input type="number" min={0} max={1000} value={editing.value.sortOrder} onChange={e => update({ sortOrder: Number(e.target.value) || 0 })} className={inputClass} />
              </label>
              <label className="flex items-center gap-2 text-xs font-bold text-[#304B47] pb-2">
                <input type="checkbox" checked={editing.value.isActive} onChange={e => update({ isActive: e.target.checked })} />
                Aktif (tampil ke member)
              </label>
            </div>
            {formError && <p role="alert" className="text-xs text-red-700">{formError}</p>}
            <div className="pt-2 border-t border-[#E3ECE7] flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-xl border border-[#E3ECE7] text-xs font-semibold text-[#687D78]">Batal</button>
              <button type="submit" disabled={saving || uploading} className="px-4 py-2 rounded-xl bg-[#0F9E9A] hover:bg-[#0C807D] disabled:opacity-50 text-white text-xs font-bold">{saving ? 'Menyimpan...' : 'Simpan'}</button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        isOpen={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="Hapus metode pembayaran?"
        description={deleting ? `${deleting.type === 'bank' ? deleting.label + ' ' + deleting.accountNumber : 'QRIS ' + deleting.label} tidak akan tampil lagi ke member. Order yang sudah dibuat tidak terpengaruh. Untuk menyembunyikan sementara, cukup nonaktifkan.` : ''}
        confirmText="Hapus"
        isDestructive
      />
    </div>
  );
};
