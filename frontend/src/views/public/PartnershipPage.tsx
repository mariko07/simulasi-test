import React, { useState } from 'react';
import { businessClient } from '../../services/businessClient';
import { toast } from '../../services/toast';
import { 
  Building2, 
  Users, 
  CheckCircle2, 
  Send, 
  Check, 
  ShieldCheck, 
  Laptop, 
  BarChart3, 
  HelpCircle 
} from 'lucide-react';

interface PartnershipPageProps {
  onNavigate: (view: string) => void;
}

export const PartnershipPage: React.FC<PartnershipPageProps> = ({ onNavigate }) => {
  const [institutionName, setInstitutionName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [institutionType, setInstitutionType] = useState<'bimbel' | 'sekolah' | 'universitas' | 'perusahaan' | 'instansi'>('bimbel');
  const [estimatedStudents, setEstimatedStudents] = useState<number>(100);
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await businessClient.createLead({
      institutionName,
      contactPerson,
      email,
      phone,
      institutionType,
      estimatedStudents: Number(estimatedStudents) || 50,
      message
    }); toast.success('Pengajuan kemitraan berhasil dikirim'); setSubmitted(true); }
    catch (error) { toast.error(error, 'Gagal mengirim pengajuan'); }
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-7">
      {/* Header */}
      <div className="max-w-2xl space-y-1.5">
        <span className="text-xs font-bold text-[#0F9E9A] bg-[#E5F5ED] px-3 py-1 rounded-full border border-[#A8DDD5] inline-block">
          Solusi B2B & Kelembagaan
        </span>
        <h1 className="text-xl sm:text-2xl font-bold text-[#304B47] tracking-tight">
          Kerjasama Penyelenggaraan Tryout Akbar & Asesmen CBT
        </h1>
        <p className="text-sm sm:text-base text-[#687D78] leading-relaxed">
          Bimbel, sekolah, kampus, dan instansi Anda dapat menyelenggarakan tryout massal tersentralisasi dengan dashboard analitik performa siswa terintegrasi.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Col (7 cols): Value Props */}
        <div className="lg:col-span-7 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="p-4 rounded-2xl bg-white border border-[#E3ECE7] space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[#E5F5ED] text-[#0F9E9A] flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#304B47]">Ujian Serentak Ribuan Siswa</h3>
              <p className="text-xs text-[#687D78] leading-relaxed">
                Infrastruktur siap menampung ribuan peserta ujian bersamaan tanpa kendala lag ataupun sistem crash.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-[#E3ECE7] space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[#E1EFFB] text-[#2B6CB0] flex items-center justify-center">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#304B47]">Rekap Analitik Guru / Instansi</h3>
              <p className="text-xs text-[#687D78] leading-relaxed">
                Dapatkan ekspor data nilai, distribusi skor per subtes, serta peta materi yang paling banyak dijawab keliru oleh siswa.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-[#E3ECE7] space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[#FFE5D6] text-[#DD6B20] flex items-center justify-center">
                <Laptop className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#304B47]">White-label Co-Branding</h3>
              <p className="text-xs text-[#687D78] leading-relaxed">
                Sertakan logo lembaga dan kop resmi sekolah Anda pada halaman login dan sertifikat kelulusan tryout.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-[#E3ECE7] space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[#EEE5FA] text-[#6B46C1] flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#304B47]">Bank Soal Kustom / Kurasi</h3>
              <p className="text-xs text-[#687D78] leading-relaxed">
                Gunakan bank soal terkurasi dari tim kami atau input naskah soal internal rahasia tim pengajar Anda.
              </p>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-[#F8FAF9] border border-[#E3ECE7] space-y-2 text-xs text-[#687D78]">
            <p className="font-bold text-[#304B47]">Informasi Mitra:</p>
            <p>Informasi mitra aktif akan ditampilkan setelah kerja sama terverifikasi.</p>
          </div>
        </div>

        {/* Right Col (5 cols): Lead Form */}
        <div className="lg:col-span-5">
          <div className="bg-white p-7 sm:p-8 rounded-3xl border border-[#E3ECE7] shadow-sm space-y-6">
            <div>
              <h3 className="text-lg font-bold text-[#304B47]">
                Konsultasikan Kebutuhan Tryout
              </h3>
              <p className="text-xs text-[#687D78] mt-1">
                Kirim informasi lembaga Anda. Tim kemitraan kami akan menghubungi dalam waktu 1x24 jam kerja.
              </p>
            </div>

            {submitted ? (
              <div className="p-6 rounded-2xl bg-[#E5F5ED] border border-[#A8DDD5] text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-white text-[#0F9E9A] flex items-center justify-center mx-auto shadow-xs">
                  <Check className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-[#304B47]">Formulir Berhasil Terkirim!</h4>
                <p className="text-xs text-[#687D78]">
                  Data Anda telah masuk ke dashboard admin kami. Perwakilan tim SimulasiTest akan segera menghubungi kontak Anda.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="text-xs font-bold text-[#0F9E9A] underline pt-2"
                >
                  Kirim Pengajuan Lain
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-[#304B47] mb-1">Nama Lembaga / Sekolah</label>
                  <input
                    type="text"
                    required
                    value={institutionName}
                    onChange={(e) => setInstitutionName(e.target.value)}
                    placeholder="Contoh: SMA Negeri 1 Cemerlang"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3ECE7] text-sm text-[#304B47] focus:outline-none focus:border-[#0F9E9A]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-[#304B47] mb-1">Nama Kontak PIC</label>
                    <input
                      type="text"
                      required
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                      placeholder="Bpk / Ibu..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3ECE7] text-sm text-[#304B47] focus:outline-none focus:border-[#0F9E9A]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#304B47] mb-1">Jenis Institusi</label>
                    <select
                      value={institutionType}
                      onChange={(e) => setInstitutionType(e.target.value as any)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#E3ECE7] text-sm text-[#304B47] bg-white focus:outline-none focus:border-[#0F9E9A]"
                    >
                      <option value="bimbel">Bimbel / Privat</option>
                      <option value="sekolah">Sekolah (SMA/SMK)</option>
                      <option value="universitas">Kampus / PTN</option>
                      <option value="perusahaan">Perusahaan</option>
                      <option value="instansi">Instansi Pemda/BUMN</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-[#304B47] mb-1">Alamat Email</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="pic@lembaga.sch.id"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3ECE7] text-sm text-[#304B47] focus:outline-none focus:border-[#0F9E9A]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#304B47] mb-1">Nomor WhatsApp / HP</label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0812xxxxxxxx"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3ECE7] text-sm text-[#304B47] focus:outline-none focus:border-[#0F9E9A]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-[#304B47] mb-1">Estimasi Jumlah Siswa / Peserta</label>
                  <input
                    type="number"
                    min="10"
                    value={estimatedStudents}
                    onChange={(e) => setEstimatedStudents(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3ECE7] text-sm text-[#304B47] focus:outline-none focus:border-[#0F9E9A]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#304B47] mb-1">Catatan Tambahan / Kebutuhan Ujian</label>
                  <textarea
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Contoh: Rencana tryout akbar UTBK pada akhir bulan ini dengan 300 siswa..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E3ECE7] text-sm text-[#304B47] focus:outline-none focus:border-[#0F9E9A]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#0F9E9A] hover:bg-[#0C807D] text-white font-bold text-sm shadow-xs transition-colors flex items-center justify-center gap-2 min-h-[44px]"
                >
                  <Send className="w-4 h-4" />
                  <span>Kirim Pengajuan Kerjasama</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
