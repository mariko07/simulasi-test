import React, { useState, useEffect } from 'react';
import { appStore } from '../../services/store';
import { businessClient } from '../../services/businessClient';
import { toast } from '../../services/toast';
import { orderStatusClass, orderStatusLabel, paymentMethodLabel, rupiah } from '../../services/orderStatus';
import { 
  Receipt, 
  Coins, 
  History, 
  TrendingUp, 
  Trophy, 
  User, 
  HelpCircle, 
  CheckCircle2, 
  AlertCircle, 
  XCircle, 
  Clock, 
  Send, 
  RotateCcw,
  ExternalLink,
  ChevronRight
} from 'lucide-react';

interface MemberViewProps {
  onNavigate: (view: string, param?: string) => void;
}

// --- 1. MEMBER TRANSACTIONS (Top Up Rupiah) ---
export const MemberTransactions: React.FC<MemberViewProps> = ({ onNavigate }) => {
  const state = appStore.getState();
  const currentUser = state.currentUser;
  const orders = state.orders.filter(o => o.userId === currentUser.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#304B47]">Riwayat Transaksi Top Up</h1>
          <p className="text-xs text-[#687D78]">Daftar pemesanan paket poin rupiah Anda.</p>
        </div>
        <button
          onClick={() => onNavigate('member-topup')}
          className="px-4 py-2 rounded-xl bg-[#0F9E9A] text-white font-bold text-xs hover:bg-[#0C807D]"
        >
          + Top Up Poin Baru
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-[#E3ECE7] overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAF9] border-b border-[#E3ECE7] text-[#687D78] font-bold">
              <tr>
                <th className="p-4">No. Referensi</th>
                <th className="p-4">Waktu</th>
                <th className="p-4">Paket Poin</th>
                <th className="p-4">Metode</th>
                <th className="p-4">Nominal</th>
                <th className="p-4">Total Poin</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3ECE7]">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-[#687D78]">
                    Belum ada riwayat transaksi.
                  </td>
                </tr>
              ) : (
                orders.map((o) => (
                  <tr key={o.id} className="hover:bg-[#F8FAF9] transition-colors">
                    <td className="p-4 font-mono font-bold text-[#304B47]">{o.orderNumber}</td>
                    <td className="p-4 text-[#687D78]">{o.createdAt}</td>
                    <td className="p-4 font-medium text-[#304B47]">{o.planName}</td>
                    <td className="p-4 text-[#687D78]">{paymentMethodLabel(o)}</td>
                    <td className="p-4 font-bold text-[#304B47]">{rupiah(o.transferAmount ?? o.rupiahAmount)}</td>
                    <td className="p-4 font-mono font-bold text-[#0F9E9A]">+{o.totalPoints} Poin</td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${orderStatusClass[o.status] ?? 'bg-gray-100 text-gray-700'}`}>
                        {orderStatusLabel[o.status] ?? o.status}
                      </span>
                      {o.status === 'rejected' && o.reviewNote && <p className="mt-1 text-[10px] text-red-700">{o.reviewNote}</p>}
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

// --- 2. MEMBER POINT LEDGER (Mutasi Lengkap) ---
export const MemberPointLedger: React.FC<MemberViewProps> = () => {
  const state = appStore.getState();
  const currentUser = state.currentUser;
  const ledgers = state.ledgers.filter(l => l.userId === currentUser.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#304B47]">Buku Kas & Mutasi Poin (Ledger)</h1>
        <p className="text-xs text-[#687D78]">Transparansi penuh seluruh aliran masuk dan keluar poin akun Anda.</p>
      </div>

      <div className="bg-white rounded-3xl border border-[#E3ECE7] overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAF9] border-b border-[#E3ECE7] text-[#687D78] font-bold">
              <tr>
                <th className="p-4">Waktu</th>
                <th className="p-4">Tipe Mutasi</th>
                <th className="p-4">Perubahan</th>
                <th className="p-4">Saldo Akhir</th>
                <th className="p-4">Keterangan</th>
                <th className="p-4">Dicatat Oleh</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3ECE7]">
              {ledgers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-[#687D78]">
                    Belum ada riwayat mutasi poin.
                  </td>
                </tr>
              ) : (
                ledgers.map((l) => (
                  <tr key={l.id} className="hover:bg-[#F8FAF9] transition-colors">
                    <td className="p-4 text-[#687D78]">{l.createdAt}</td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded-md bg-[#F8FAF9] border border-[#E3ECE7] text-[10px] font-bold text-[#687D78]">
                        {l.type}
                      </span>
                    </td>
                    <td className={`p-4 font-mono font-bold ${l.pointsDelta > 0 ? 'text-[#0F9E9A]' : 'text-red-600'}`}>
                      {l.pointsDelta > 0 ? `+${l.pointsDelta}` : l.pointsDelta} Poin
                    </td>
                    <td className="p-4 font-mono font-bold text-[#304B47]">
                      {l.balanceAfter} Poin
                    </td>
                    <td className="p-4 text-[#304B47]">{l.description}</td>
                    <td className="p-4 text-[#687D78] text-[11px]">{l.performedBy || 'System'}</td>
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

// --- 3. MEMBER SIMULATIONS (Riwayat Ujian & Pembahasan) ---
export const MemberSimulations: React.FC<MemberViewProps> = ({ onNavigate }) => {
  const state = appStore.getState();
  const currentUser = state.currentUser;
  const attempts = state.attempts.filter(a => a.userId === currentUser.id && a.status === 'completed');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#304B47]">Riwayat Simulasi Ujian</h1>
        <p className="text-xs text-[#687D78]">Lihat kembali skor dan pembahasan dari seluruh ujian yang pernah Anda selesaikan.</p>
      </div>

      <div className="space-y-4">
        {attempts.length === 0 ? (
          <div className="p-12 text-center rounded-3xl bg-white border border-[#E3ECE7] space-y-3">
            <p className="text-sm font-bold text-[#304B47]">Belum Ada Simulasi yang Selesai</p>
            <p className="text-xs text-[#687D78]">Mulai latihan dengan Mini Tryout Gratis sekarang.</p>
            <button
              onClick={() => onNavigate('public-free-tryout')}
              className="px-4 py-2 bg-[#0F9E9A] text-white font-bold rounded-xl text-xs"
            >
              Coba Ujian Gratis
            </button>
          </div>
        ) : (
          attempts.map((att) => {
            const pkg = state.packages.find(p => p.id === att.packageId);
            return (
              <div
                key={att.id}
                className="p-6 rounded-3xl bg-white border border-[#E3ECE7] shadow-2xs hover:shadow-sm transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                      att.passingGradeReached ? 'bg-[#E5F5ED] text-[#0F9E9A]' : 'bg-[#FFE5D6] text-[#DD6B20]'
                    }`}>
                      {att.passingGradeReached ? 'Lolos Passing Grade' : 'Belum Lolos'}
                    </span>
                    <span className="text-xs text-[#687D78]">Selesai: {att.completedAt}</span>
                  </div>

                  <h3 className="text-base font-bold text-[#304B47]">
                    {pkg ? pkg.title : 'Paket Ujian'}
                  </h3>

                  <div className="flex items-center gap-4 text-xs text-[#687D78]">
                    <span>Benar: <strong className="text-[#0F9E9A]">{att.correctCount}</strong></span>
                    <span>Salah: <strong className="text-red-600">{att.wrongCount}</strong></span>
                    <span>Kosong: <strong>{att.emptyCount}</strong></span>
                    <span>Waktu: <strong>{Math.floor(att.timeSpentSeconds / 60)}m</strong></span>
                  </div>
                </div>

                <div className="flex items-center gap-4 self-end md:self-auto">
                  <div className="text-right">
                    <span className="text-[11px] text-[#687D78] block">Skor Total</span>
                    <span className="text-2xl font-black text-[#0F9E9A] font-mono tabular-nums">
                      {att.totalScore} / {att.maxScore}
                    </span>
                  </div>
                  <button
                    onClick={() => onNavigate(`ujian-${att.packageId}`, att.id)}
                    className="px-4 py-2.5 rounded-xl bg-[#E5F5ED] hover:bg-[#0F9E9A] hover:text-white text-[#0F9E9A] font-bold text-xs transition-colors border border-[#A8DDD5]"
                  >
                    Buka Pembahasan
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

// --- 4. MEMBER PROGRESS & ANALYTICS ---
export const MemberProgress: React.FC<MemberViewProps> = () => {
  const completed = appStore.getState().attempts.filter(a => a.status === 'completed' && a.userId === appStore.getState().currentUser.id);
  const sectionScores = new Map<string, { score: number; maxScore: number }>();
  completed.forEach(attempt => attempt.sectionBreakdown.forEach(section => {
    const current = sectionScores.get(section.section) || { score: 0, maxScore: 0 };
    sectionScores.set(section.section, { score: current.score + section.score, maxScore: current.maxScore + section.maxScore });
  }));
  const weakTopics = [...new Set(completed.flatMap(attempt => attempt.weakTopics))];
  const latest = completed[0];
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-[#304B47]">Progres & Analisis Belajar</h1>
        <p className="text-xs text-[#687D78]">Grafik perkembangan performa dan akurasi per subtopik ujian.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-3xl bg-white border border-[#E3ECE7] space-y-4">
          <h3 className="text-sm font-bold text-[#304B47]">Akurasi Rata-Rata Berdasarkan Bidang</h3>
          
          <div className="space-y-3">
            {[...sectionScores].map(([label, scores], idx) => ({ label, val: scores.maxScore > 0 ? Math.max(0, Math.round(scores.score / scores.maxScore * 100)) : 0, color: ['bg-[#0F9E9A]', 'bg-[#2B6CB0]', 'bg-[#6B46C1]', 'bg-[#DD6B20]'][idx % 4] })).map((bar, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#304B47] font-medium">{bar.label}</span>
                  <span className="font-bold text-[#304B47] tabular-nums font-mono">{bar.val}%</span>
                </div>
                <div className="w-full bg-[#F8FAF9] border border-[#E3ECE7] h-2.5 rounded-full overflow-hidden">
                  <div className={`${bar.color} h-full`} style={{ width: `${bar.val}%` }} />
                </div>
              </div>
            ))}
            {sectionScores.size === 0 && <p className="text-xs text-[#687D78]">Belum ada hasil ujian.</p>}
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-[#E3ECE7] space-y-4">
          <h3 className="text-sm font-bold text-[#304B47]">Rekomendasi Jadwal Latihan</h3>
          <div className="space-y-3 text-xs text-[#687D78] leading-relaxed">
            <p>
              {weakTopics.length ? <>Berdasarkan hasil ujian Anda, tingkatkan latihan pada <strong>{weakTopics.join(', ')}</strong>.</> : 'Selesaikan simulasi untuk melihat rekomendasi latihan.'}
            </p>
            <div className="p-3.5 rounded-2xl bg-[#E5F5ED] border border-[#A8DDD5] text-[#304B47] space-y-1">
              <span className="font-bold">Target Ambang Batas:</span>
              <p>{latest ? `Hasil terakhir: ${latest.totalScore} dari ${latest.maxScore} poin. ${latest.passingGradeReached ? 'Ambang batas tercapai.' : 'Ambang batas belum tercapai.'}` : 'Hasil passing grade akan tampil setelah ujian selesai.'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- 5. MEMBER LEADERBOARD ---
export const MemberLeaderboard: React.FC<MemberViewProps> = () => {
  const [ranks, setRanks] = useState<Awaited<ReturnType<typeof businessClient.leaderboard>>>([]);
  useEffect(() => { businessClient.leaderboard().then(setRanks).catch(() => {}); }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#304B47]">Leaderboard Ujian</h1>
          <p className="text-xs text-[#687D78]">Peringkat skor peserta tryout pada simulasi resmi bertimer.</p>
        </div>
        <span className="text-[11px] px-3 py-1 bg-[#FFF1C9] text-[#B7791F] font-bold rounded-lg border border-[#FEEBC8] self-start sm:self-auto">
          Hasil Ujian Tercatat
        </span>
      </div>

      <div className="bg-white rounded-3xl border border-[#E3ECE7] overflow-hidden shadow-2xs">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F8FAF9] border-b border-[#E3ECE7] text-[#687D78] font-bold">
            <tr>
              <th className="p-4 w-14 text-center">Peringkat</th>
              <th className="p-4">Nama Peserta</th>
              <th className="p-4">Paket Simulasi</th>
              <th className="p-4">Waktu Pengerjaan</th>
              <th className="p-4 text-right">Skor Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E3ECE7]">
            {ranks.map((r) => (
              <tr key={r.rank} className={`hover:bg-[#F8FAF9] ${r.userId === appStore.getState().currentUser.id ? 'bg-[#E5F5ED]/40 font-bold' : ''}`}>
                <td className="p-4 text-center font-bold">
                  {r.rank === 1 ? '🥇 1' : r.rank === 2 ? '🥈 2' : r.rank === 3 ? '🥉 3' : r.rank}
                </td>
                <td className="p-4 text-[#304B47]">{r.name}</td>
                <td className="p-4 text-[#687D78]">{r.package}</td>
                <td className="p-4 text-[#687D78]">{r.time}</td>
                <td className="p-4 text-right font-mono font-extrabold text-[#0F9E9A] text-sm">{r.score}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// --- 6. MEMBER PROFILE ---
export const MemberProfile: React.FC<MemberViewProps> = () => {
  const state = appStore.getState();
  const currentUser = state.currentUser;
  const [name, setName] = useState(currentUser.name);
  const [phone, setPhone] = useState(currentUser.phone || '');
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try { appStore.setAuthenticatedUser(await businessClient.updateProfile(name, phone)); toast.success('Profil berhasil diperbarui'); setSaved(true); setTimeout(() => setSaved(false), 2000); }
    catch (error) { toast.error(error, 'Gagal menyimpan profil'); }
  };

  const handleResetDemoData = async () => {
    try { appStore.setBusinessData(await businessClient.memberData()); window.location.reload(); }
    catch (error) { toast.error(error, 'Gagal memuat ulang data'); }
  };

  return (
    <div className="max-w-[700px] space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-[#304B47]">Pengaturan Profil & Akun</h1>
        <p className="text-xs text-[#687D78]">Kelola informasi identitas akun member Anda.</p>
      </div>

      <div className="p-8 rounded-3xl bg-white border border-[#E3ECE7] shadow-2xs space-y-6">
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-[#304B47] mb-1">Nama Lengkap</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3ECE7] text-sm text-[#304B47] focus:outline-none focus:border-[#0F9E9A]"
            />
          </div>

          <div>
            <label className="block font-bold text-[#304B47] mb-1">Alamat Email</label>
            <input
              type="email"
              disabled
              value={currentUser.email}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3ECE7] text-sm text-[#687D78] bg-gray-50 cursor-not-allowed"
            />
            <span className="text-[11px] text-[#687D78] mt-1 block">Alamat email akun tidak dapat diubah di halaman ini.</span>
          </div>

          <div>
            <label className="block font-bold text-[#304B47] mb-1">Nomor WhatsApp / HP</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3ECE7] text-sm text-[#304B47] focus:outline-none focus:border-[#0F9E9A]"
            />
          </div>

          <div className="pt-2 flex items-center justify-between">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#0F9E9A] hover:bg-[#0C807D] text-white font-bold text-xs shadow-xs transition-colors"
            >
              Simpan Perubahan
            </button>
            {saved && (
              <span className="text-xs text-[#0F9E9A] font-bold">✓ Profil berhasil disimpan</span>
            )}
          </div>
        </form>

        <div className="pt-6 border-t border-[#E3ECE7] space-y-3">
          <h4 className="text-xs font-bold text-[#304B47]">Penyegaran Data Akun</h4>
          <p className="text-xs text-[#687D78] leading-relaxed">
            Muat ulang profil, saldo poin, transaksi, dan hasil ujian terbaru dari server.
          </p>
          <button
            type="button"
            onClick={handleResetDemoData}
            className="px-4 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold border border-amber-200 transition-colors flex items-center gap-2"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Muat Ulang Data Akun</span>
          </button>
        </div>
      </div>
    </div>
  );
};

// --- 7. MEMBER HELP ---
export const MemberHelp: React.FC<MemberViewProps> = () => {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await businessClient.createTicket(subject, message); toast.success('Tiket bantuan berhasil dikirim'); appStore.setBusinessData(await businessClient.memberData()); setSubmitted(true); setSubject(''); setMessage(''); setTimeout(() => setSubmitted(false), 3000); }
    catch (error) { toast.error(error, 'Gagal mengirim tiket'); }
  };

  return (
    <div className="max-w-[700px] space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-[#304B47]">Pusat Bantuan & Tiket Support</h1>
        <p className="text-xs text-[#687D78]">Sampaikan pertanyaan atau kendala teknis simulasi kepada tim kami.</p>
      </div>

      <div className="p-8 rounded-3xl bg-white border border-[#E3ECE7] shadow-2xs space-y-6">
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-[#304B47] mb-1">Subjek Pertanyaan</label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Contoh: Kendala tampilan timer pengerjaan..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3ECE7] text-sm text-[#304B47] focus:outline-none focus:border-[#0F9E9A]"
            />
          </div>

          <div>
            <label className="block font-bold text-[#304B47] mb-1">Pesan Lengkap</label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tuliskan detail pertanyaan atau kendala yang Anda alami..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3ECE7] text-sm text-[#304B47] focus:outline-none focus:border-[#0F9E9A]"
            />
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-[#0F9E9A] hover:bg-[#0C807D] text-white font-bold text-xs shadow-xs transition-colors flex items-center gap-2"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Kirim Tiket Bantuan</span>
          </button>

          {submitted && (
            <p className="text-xs text-[#0F9E9A] font-bold pt-2">
              ✓ Tiket bantuan berhasil terkirim dan tercatat di admin!
            </p>
          )}
        </form>
      </div>
    </div>
  );
};
