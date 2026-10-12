import React, { useState } from 'react';
import { ChevronRight, ShieldCheck, CheckCircle2, HelpCircle } from 'lucide-react';

interface StaticPageProps {
  onNavigate: (view: string) => void;
}

export const AboutPage: React.FC<StaticPageProps> = ({ onNavigate }) => {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <div className="space-y-3">
        <span className="text-xs font-bold text-[#0F9E9A] bg-[#E5F5ED] px-3 py-1 rounded-full border border-[#A8DDD5]">
          Tentang Kami
        </span>
        <h1 className="text-xl sm:text-2xl font-bold text-[#304B47] tracking-tight">
          Membangun Masa Depan Asesmen Digital yang Terarah & Adil
        </h1>
        <p className="text-base text-[#687D78] leading-relaxed">
          SimulasiTest didirikan dengan satu misi: menyediakan media latihan ujian berbasis komputer yang transparan, mudah diakses di seluruh Indonesia, dan disertai analisis perbaikan yang nyata.
        </p>
      </div>

      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E3ECE7] space-y-4">
        <h2 className="text-lg font-bold text-[#304B47]">Mengapa Kami Berbeda?</h2>
        <div className="space-y-3 text-sm text-[#687D78]">
          <p>
            Banyak platform tryout hanya menampilkan nilai akhir tanpa memberikan konteks pembelajaran. Di SimulasiTest, setiap butir soal dibedah mengapa opsi jawaban benar dipilih dan mengapa opsi lainnya keliru.
          </p>
          <p>
            Kami juga menerapkan sistem poin tanpa skema langganan jebakan (subscription trap). Anda hanya mengeluarkan poin untuk paket yang benar-benar Anda butuhkan.
          </p>
        </div>
      </div>

      <div className="p-3.5 sm:p-4 rounded-xl bg-[#E5F5ED] border border-[#A8DDD5] flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-[#0F9E9A] shrink-0 mt-0.5" />
        <div className="text-xs text-[#304B47] leading-relaxed">
          <strong>Pernyataan Independensi:</strong> SimulasiTest adalah entitas independen penyedia media evaluasi belajar dan tidak terafiliasi secara institusional dengan Badan Kepegawaian Negara (BKN), Balai Pengelolaan Pengujian Pendidikan (BP3/SNPMB), Lembaga Pengelola Dana Pendidikan (LPDP), maupun panitia instansi pemerintah lainnya.
        </div>
      </div>
    </div>
  );
};

export const FaqPage: React.FC<StaticPageProps> = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const faqs = [
    {
      q: 'Bagaimana cara mendaftar dan mencoba ujian di SimulasiTest?',
      a: 'Anda dapat mendaftar dengan email dan nomor WhatsApp aktif. Setelah mendaftar, akun Anda langsung mendapatkan saldo demo 35 poin. Anda juga dapat langsung mencoba Mini Tryout Gratis tanpa biaya poin sama sekali.'
    },
    {
      q: 'Apakah pengerjaan ujian dapat dilanjutkan jika koneksi internet terputus?',
      a: 'Ya! Mesin CAT kami menyimpan jawaban Anda secara berkala di penyimpanan lokal browser. Jika koneksi terputus atau layar tertutup, Anda dapat membuka kembali halaman tryout dan menekan "Lanjutkan Ujian" selama waktu pengerjaan belum habis.'
    },
    {
      q: 'Apakah nilai tryout di SimulasiTest menjamin kelolosan ujian resmi?',
      a: 'Skor yang diperoleh pada platform ini merupakan indikator pemahaman internal dan simulasi prediksi. Kami tidak pernah dan tidak berhak memberikan jaminan kelolosan pasti, karena kelulusan seleksi resmi sepenuhnya bergantung pada performa Anda di hari ujian sesungguhnya serta kebijakan panitia seleksi nasional.'
    },
    {
      q: 'Bagaimana jika saldo poin saya habis?',
      a: 'Anda dapat melakukan top up poin kapan saja mulai dari paket Starter Rp10.000 (10 poin) hingga paket Premium Rp250.000 (300 poin). Pada prototipe ini, simulator pembayaran demo disediakan untuk mencoba seluruh alur tanpa uang sungguhan.'
    },
    {
      q: 'Apakah naskah soal diupdate secara berkala?',
      a: 'Benar. Tim kurator dan widyaiswara kami secara rutin memperbarui bank soal mengikuti perkembangan pedoman MenPAN-RB, aturan SNPMB, dan standar uji kompetensi profesi terbaru.'
    }
  ];

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <div className="space-y-3 text-center">
        <span className="text-xs font-bold text-[#0F9E9A] bg-[#E5F5ED] px-3 py-1 rounded-full border border-[#A8DDD5]">
          Pusat Bantuan
        </span>
        <h1 className="text-xl sm:text-2xl font-bold text-[#304B47] tracking-tight">
          Pertanyaan yang Sering Diajukan
        </h1>
        <p className="text-sm text-[#687D78]">
          Temukan jawaban atas pertanyaan umum seputar teknis simulasi, sistem poin, dan masa aktif paket.
        </p>
      </div>

      <div className="space-y-3">
        {faqs.map((faq, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={idx} className="rounded-2xl bg-white border border-[#E3ECE7] overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="w-full p-3.5 sm:p-4 text-left font-bold text-xs sm:text-sm text-[#304B47] flex items-center justify-between gap-4 hover:bg-[#F8FAF9] transition-colors"
              >
                <span>{faq.q}</span>
                <ChevronRight className={`w-4 h-4 text-[#687D78] shrink-0 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
              </button>
              {isOpen && (
                <div className="p-3.5 sm:p-4 pt-1 text-xs text-[#687D78] leading-relaxed border-t border-[#E3ECE7]/50">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const TermsPage: React.FC<StaticPageProps> = () => {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      <div className="space-y-2">
        <h1 className="text-xl sm:text-2xl font-bold text-[#304B47]">Syarat & Ketentuan Penggunaan</h1>
        <p className="text-xs text-[#687D78]">Terakhir diperbarui: 1 Maret 2026</p>
      </div>

      <div className="space-y-6 text-sm text-[#687D78] leading-relaxed bg-white p-5 sm:p-6 rounded-2xl border border-[#E3ECE7]">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#304B47]">1. Ketentuan Umum Akun</h2>
          <p>Setiap pengguna bertanggung jawab menjaga kerahasiaan kredensial akun masing-masing. Akun bersifat personal dan tidak diperkenankan dipinjamkan atau diperjualbelikan kepada pihak lain.</p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#304B47]">2. Hak Cipta Konten & Bank Soal</h2>
          <p>Seluruh naskah soal, opsi pilihan, grafik pendukung, dan penjelasan pembahasan yang tersedia di SimulasiTest dilindungi hak cipta. Dilarang menggandakan, menyebarluaskan, atau mengkomersialkan ulang materi tanpa izin tertulis.</p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#304B47]">3. Sistem Poin & Percobaan Ujian</h2>
          <p>Setiap pembelian paket memberikan kuota pengerjaan sesuai deskripsi paket (reguler 3x percobaan selama 30 hari). Poin yang telah ditukarkan tidak dapat dibatalkan atau dikembalikan kecuali terjadi kendala teknis diverifikasi oleh tim support.</p>
        </section>
      </div>
    </div>
  );
};

export const PrivacyPage: React.FC<StaticPageProps> = () => {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      <div className="space-y-2">
        <h1 className="text-xl sm:text-2xl font-bold text-[#304B47]">Kebijakan Privasi & Perlindungan Data</h1>
        <p className="text-xs text-[#687D78]">Terakhir diperbarui: 1 Maret 2026</p>
      </div>

      <div className="space-y-6 text-sm text-[#687D78] leading-relaxed bg-white p-5 sm:p-6 rounded-2xl border border-[#E3ECE7]">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#304B47]">1. Pengumpulan Informasi</h2>
          <p>Kami mengumpulkan informasi kontak seperti nama lengkap, alamat email, nomor telepon, dan data aktivitas pengerjaan simulasi semata-mata untuk keperluan personalisasi pembelajaran dan laporan statistik ujian Anda.</p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#304B47]">2. Keamanan Data & Transaksi</h2>
          <p>Seluruh riwayat mutasi poin dicatat dalam buku kas digital (ledger) terproteksi. Data Anda tidak akan pernah dijual atau dialihkan kepada pihak ketiga untuk keperluan periklanan tanpa persetujuan eksplisit.</p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#304B47]">3. Data Prototipe</h2>
          <p>Pada versi prototipe ini, sebagian data aktivitas disimpan di media browser lokal (localStorage) untuk memastikan Anda dapat menguji seluruh kemampuan sistem secara mandiri tanpa memerlukan server eksternal berbayar.</p>
        </section>
      </div>
    </div>
  );
};
