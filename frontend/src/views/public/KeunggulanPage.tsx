import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { appStore } from '../../services/store';
import { ImageWithFallback } from '../../components/common/ImageWithFallback';
import { assetUrl } from '../../services/apiClient';
import { ScrollProgress } from '../../components/public/ScrollProgress';
import { useScrollEffects } from '../../hooks/useScrollEffects';
import { 
  CheckCircle2, 
  ArrowRight, 
  Clock, 
  FileText, 
  Coins, 
  ChevronRight, 
  HelpCircle,
  Users,
  Sparkles,
  Laptop
} from 'lucide-react';

const EASE_PREMIUM = [0.22, 1, 0.36, 1] as const;

interface KeunggulanPageProps {
  onNavigate: (view: string, param?: string) => void;
  onOpenAuth?: (tab: 'login' | 'register') => void;
}

export const KeunggulanPage: React.FC<KeunggulanPageProps> = ({ onNavigate, onOpenAuth }) => {
  const rootRef = useScrollEffects<HTMLDivElement>();
  const state = appStore.getState();
  const packages = state.packages;
  const articles = state.articles.slice(0, 3);

  const [faqOpenIndex, setFaqOpenIndex] = useState<number | null>(0);

  const freePackages = packages.filter(p => p.isFree && p.isPublished);
  const featuredPackages = packages.filter(p => p.isFeatured && !p.isFree && p.isPublished).slice(0, 4);

  const faqs = [
    {
      q: 'Bagaimana cara kerja sistem poin di SimulasiTest?',
      a: 'SimulasiTest menggunakan sistem poin transparan. 1 poin setara dengan Rp1.000 (dengan bonus poin tambahan pada paket tertentu). Poin digunakan khusus di dalam platform untuk membuka akses paket tryout pilihan Anda. Poin tidak memiliki masa kedaluwarsa dan tidak dapat diuangkan kembali.'
    },
    {
      q: 'Berapa kali saya bisa mengerjakan ujian setelah membeli paket?',
      a: 'Secara reguler, setiap paket tryout berbayar memberikan kuota 3 kali percobaan pengerjaan resmi dengan masa akses aktif selama 30 hari. Jika koneksi terputus atau halaman ter-refresh saat ujian berjalan, Anda dapat langsung melanjutkan tanpa memotong kuota tambahan.'
    },
    {
      q: 'Apakah soal dan pembahasannya sesuai dengan standar resmi?',
      a: 'Seluruh materi soal disusun dan ditinjau oleh reviewer ahli di bidangnya, mengacu pada kisi-kisi resmi BKN untuk CPNS/PPPK, SNPMB untuk UTBK-SNBT, serta standar psikotes rekrutmen kerja dan BUMN terbaru.'
    },
    {
      q: 'Apakah saya bisa mencoba simulasi secara gratis terlebih dahulu?',
      a: 'Tentu saja! Kami menyediakan Mini Tryout Gratis (0 poin) untuk CPNS SKD dan UTBK SNBT dengan 10 butir soal interaktif lengkap dengan timer CAT dan pembahasan mendalam.'
    }
  ];

  return (
    <div ref={rootRef} className="space-y-10 pb-12 w-full">
      <ScrollProgress />

      {/* HEADER KEUNGGULAN BANNER */}
      <section data-hero className="bg-gradient-to-r from-[#0F9E9A] via-[#0E8F8B] to-[#096B68] text-white py-10 px-4 sm:px-6 lg:px-8 border-b border-[#096B68]/30 overflow-hidden relative">
        <div data-hero-copy className="w-full">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.05, ease: EASE_PREMIUM }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-bold border border-white/25 backdrop-blur-xs shadow-xs mb-3"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#FFF1C9]" />
            <span>Keunggulan & Fitur Platform</span>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.15, ease: EASE_PREMIUM }}
            className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-snug"
          >
            Keunggulan Eksklusif SimulasiTest
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.25, ease: EASE_PREMIUM }}
            className="text-xs sm:text-sm text-[#E6F7F6] max-w-2xl mt-2 leading-relaxed"
          >
            Eksplorasi seluruh fasilitas unggulan, metodologi simulasi CBT, sistem evaluasi analitis, paket poin adil, dan alur persiapan ujian terbaik kami.
          </motion.p>
        </div>
      </section>

      {/* 1. MANFAAT UTAMA (4 Pillars) */}
      <section className="w-full px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, ease: EASE_PREMIUM }}
          className="text-center max-w-3xl mx-auto mb-6 space-y-1.5"
        >
          <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#0F9E9A]">
            Keunggulan Platform
          </p>
          <h2 className="text-lg sm:text-xl font-bold text-[#304B47] tracking-tight">
            Dirancang Meniru Standar Ujian Asli Secara Presisi
          </h2>
          <p className="text-sm sm:text-base text-[#687D78] leading-relaxed">
            Bukan sekadar kuis biasa. Kami menghadirkan mesin Computer Based Test (CBT) dengan arsitektur asesmen profesional.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: <Clock className="w-5 h-5" />,
              bg: 'bg-[#E5F5ED]',
              color: 'text-[#0F9E9A]',
              border: 'hover:border-[#73BDB2]',
              title: 'Timer & Navigasi CAT Asli',
              desc: 'Dilengkapi pembatas waktu hitung mundur, status ragu-ragu, palet nomor adaptif, dan autosave jawaban tanpa lag.'
            },
            {
              icon: <FileText className="w-5 h-5" />,
              bg: 'bg-[#EBF8FF]',
              color: 'text-[#2B6CB0]',
              border: 'hover:border-[#90CDF4]',
              title: 'Pembahasan Menyeluruh',
              desc: 'Setiap soal dilengkapi langkah penyelesaian sistematis, rasionalisasi opsi keliru, dan rujukan kisi-kisi resmi.'
            },
            {
              icon: <Coins className="w-5 h-5" />,
              bg: 'bg-[#FEFCBF]',
              color: 'text-[#B7791F]',
              border: 'hover:border-[#FBD38D]',
              title: 'Sistem Poin Transparan',
              desc: 'Tanpa langganan bulanan mengikat. Isi poin sesuai target ujian Anda, akses paket kapan saja tanpa hangus.'
            },
            {
              icon: <Laptop className="w-5 h-5" />,
              bg: 'bg-[#EEE5FA]',
              color: 'text-[#6B46C1]',
              border: 'hover:border-[#D6BCFA]',
              title: 'Multi-Device Responsif',
              desc: 'Bebas latihan di laptop, tablet, atau HP dengan layout adaptif yang tetap nyaman tanpa gangguan layout terpotong.'
            }
          ].map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: idx * 0.07, ease: EASE_PREMIUM }}
              className={`p-4 sm:p-5 rounded-2xl bg-white border border-[#E3ECE7] ${item.border} hover:shadow-lg hover:-translate-y-[3px] transition-all duration-200 space-y-2.5`}
            >
              <div className={`w-10 h-10 rounded-xl ${item.bg} ${item.color} flex items-center justify-center`}>
                {item.icon}
              </div>
              <h3 className="text-sm font-bold text-[#304B47]">{item.title}</h3>
              <p className="text-sm text-[#687D78] leading-relaxed">
                {item.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 2. TRYOUT GRATIS (0 Poin) */}
      <section className="w-full px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.55, ease: EASE_PREMIUM }}
          className="p-5 sm:p-8 rounded-2xl bg-gradient-to-r from-[#E5F5ED] to-white border border-[#A8DDD5] relative overflow-hidden"
        >
          <div className="max-w-3xl mb-10 space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white text-[#0F9E9A] text-xs sm:text-sm font-bold border border-[#A8DDD5]">
              <Coins className="w-4 h-4" />
              <span>Biaya 0 Poin · Bebas Akses</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[#304B47] tracking-tight">
              Coba Mini Tryout Gratis Hari Ini
            </h2>
            <p className="text-sm sm:text-base text-[#687D78] leading-relaxed">
              Rasakan pengalaman ujian sesungguhnya tanpa komitmen pembayaran. Kerjakan 10 soal standar resmi dan evaluasi nilaimu langsung.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {freePackages.map((pkg, idx) => (
              <motion.div
                key={pkg.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: idx * 0.08, ease: EASE_PREMIUM }}
                className="bg-white p-4.5 rounded-xl border border-[#E3ECE7] shadow-sm hover:shadow-lg hover:-translate-y-[3px] transition-all duration-200 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs sm:text-sm font-bold text-[#0F9E9A] bg-[#E5F5ED] px-3 py-1 rounded-lg">
                      Gratis 0 Poin
                    </span>
                    <div className="flex items-center gap-3.5 text-xs sm:text-sm text-[#687D78]">
                      <span className="flex items-center gap-1.5">
                        <FileText className="w-4 h-4" /> {pkg.totalQuestions} Soal
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4" /> {pkg.durationMinutes} Menit
                      </span>
                    </div>
                  </div>

                  <h3 className="text-sm sm:text-base font-bold text-[#304B47]">{pkg.title}</h3>
                  <p className="text-sm text-[#687D78] line-clamp-2 leading-relaxed">
                    {pkg.description}
                  </p>

                  <div className="pt-2 flex flex-wrap gap-2">
                    {pkg.sections.map((sec) => (
                      <span key={sec.id} className="text-xs bg-[#F8FAF9] text-[#687D78] px-2.5 py-1 rounded-md border border-[#E3ECE7] font-medium">
                        {sec.name}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3.5 mt-3 border-t border-[#E3ECE7] flex items-center justify-between gap-3">
                  <button
                    onClick={() => onNavigate('public-package-detail', pkg.id)}
                    className="text-xs sm:text-sm font-semibold text-[#687D78] hover:text-[#0F9E9A] transition-colors duration-200 cursor-pointer"
                  >
                    Lihat Silabus & Contoh
                  </button>
                  <button
                    onClick={() => onNavigate(`ujian-${pkg.id}`)}
                    className="px-4 py-2 rounded-lg bg-[#0F9E9A] hover:bg-[#0C807D] text-white font-bold text-xs sm:text-sm transition-all duration-200 shadow-xs hover:shadow-sm hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2 cursor-pointer"
                  >
                    <span>Mulai Tryout Gratis</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* 3. CARA KERJA (5 Steps) */}
      <section className="w-full px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, ease: EASE_PREMIUM }}
          className="text-center max-w-3xl mx-auto mb-6 space-y-1.5"
        >
          <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#0F9E9A]">
            Alur Belajar
          </p>
          <h2 className="text-lg sm:text-xl font-bold text-[#304B47] tracking-tight">
            Bagaimana SimulasiTest Membantu Anda?
          </h2>
          <p className="text-sm sm:text-base text-[#687D78] leading-relaxed">
            Alur bertahap yang fleksibel dan transparan dari latihan mandiri hingga penguasaan materi lengkap.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3.5">
          {[
            { num: '01', title: 'Daftar Akun', desc: 'Daftar gratis dan dapatkan saldo awal sesuai ketentuan akun baru.' },
            { num: '02', title: 'Coba Gratis', desc: 'Uji kemampuan lewat Mini Tryout tanpa biaya untuk mengukur baseline.' },
            { num: '03', title: 'Evaluasi Hasil', desc: 'Pelajari pembahasan mendalam per nomor dan identifikasi kelemahan.' },
            { num: '04', title: 'Top Up Poin', desc: 'Isi poin mulai Rp10.000, bayar lewat QRIS dan diverifikasi admin.' },
            { num: '05', title: 'Simulasi Penuh', desc: 'Buka paket master 110 soal dengan kuota 3 attempt dan 30 hari akses.' },
          ].map((step, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: idx * 0.06, ease: EASE_PREMIUM }}
              className="p-4 rounded-xl bg-white border border-[#E3ECE7] space-y-2 text-left relative hover:border-[#A8DDD5] hover:shadow-md hover:-translate-y-[3px] transition-all duration-200"
            >
              <span className="text-2xl font-black text-[#A8DDD5] tracking-tight font-mono">
                {step.num}
              </span>
              <h4 className="text-xs sm:text-sm font-bold text-[#304B47]">{step.title}</h4>
              <p className="text-xs sm:text-sm text-[#687D78] leading-relaxed">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 4. PAKET UNGGULAN BERBAYAR */}
      <section className="w-full px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, ease: EASE_PREMIUM }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10"
        >
          <div>
            <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#0F9E9A]">
              Paling Direkomendasikan
            </p>
            <h2 className="text-lg sm:text-xl font-bold text-[#304B47] tracking-tight">
              Paket Tryout Lengkap Berpoin
            </h2>
          </div>
          <button
            onClick={() => onNavigate('public-categories')}
            className="text-sm font-bold text-[#0F9E9A] hover:underline flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <span>Semua Paket Tryout</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {featuredPackages.map((pkg, idx) => (
            <motion.div
              key={pkg.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: idx * 0.07, ease: EASE_PREMIUM }}
              className="bg-white rounded-2xl border border-[#E3ECE7] hover:border-[#73BDB2] hover:shadow-lg hover:-translate-y-[3px] transition-all duration-200 overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="h-36 sm:h-40 bg-[#E5F5ED] relative overflow-hidden">
                  <ImageWithFallback
                    src={
                      pkg.categoryId === 'asn'
                        ? 'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=600&q=80'
                        : pkg.categoryId === 'kampus'
                        ? 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=600&q=80'
                        : pkg.categoryId === 'beasiswa'
                        ? 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=600&q=80'
                        : 'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=600&q=80'
                    }
                    alt={pkg.title}
                    fallbackCategory={pkg.categoryId}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3.5 right-3.5 px-3 py-1.5 rounded-full bg-white/95 text-[#0F9E9A] font-extrabold text-xs sm:text-sm shadow-md border border-[#A8DDD5] flex items-center gap-1.5">
                    <Coins className="w-4 h-4" />
                    <span>{pkg.pointsCost} Poin</span>
                  </div>
                </div>

                <div className="p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs text-[#687D78]">
                    <span>{pkg.totalQuestions} Soal</span>
                    <span>·</span>
                    <span>{pkg.durationMinutes} Menit</span>
                    <span>·</span>
                    <span>30 Hari</span>
                  </div>

                  <h3 className="text-xs sm:text-sm font-bold text-[#304B47] leading-snug line-clamp-2">
                    {pkg.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#687D78] line-clamp-2 leading-relaxed">
                    {pkg.description}
                  </p>

                  <div className="pt-1 text-xs text-[#687D78]">
                    <span className="font-semibold text-[#304B47]">Reviewer:</span> {pkg.reviewerName}
                  </div>
                </div>
              </div>

              <div className="p-4 pt-0">
                <button
                  onClick={() => onNavigate('public-package-detail', pkg.id)}
                  className="w-full py-2 rounded-lg bg-[#E5F5ED] hover:bg-[#0F9E9A] hover:text-white text-[#0F9E9A] font-bold text-xs sm:text-sm transition-all duration-200 border border-[#A8DDD5] flex items-center justify-center gap-2 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer shadow-2xs hover:shadow-xs"
                >
                  <span>Detail & Beli Akses</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 5. PREVIEW DASHBOARD DEMO (With Clear Disclaimer) */}
      <section className="w-full px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.55, ease: EASE_PREMIUM }}
          className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E3ECE7] shadow-sm"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4 pb-3.5 border-b border-[#E3ECE7]">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold text-[#0F9E9A] uppercase tracking-wider">Pratinjau Pengalaman Belajar</span>
                <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#FFF1C9] text-[#B7791F] font-bold">
                  Data Demo
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-[#304B47]">
                Dashboard Evaluasi Belajar Interaktif
              </h3>
            </div>
            <button
              onClick={() => onNavigate('member-dashboard')}
              className="px-4 py-2.5 rounded-xl bg-[#0F9E9A] hover:bg-[#0C807D] text-white text-xs font-bold transition-all duration-200 shadow-xs hover:shadow-sm hover:-translate-y-0.5 active:translate-y-0 shrink-0 self-start md:self-auto cursor-pointer"
            >
              Masuk Dashboard Member
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: 'Rata-rata Akurasi Pengerjaan',
                main: '82.4%',
                isMetric: true,
                sub: 'Berdasarkan 3 simulasi terakhir di CAT',
                bg: 'bg-[#F8FAF9]',
                border: 'border-[#E3ECE7]',
                titleColor: 'text-[#687D78]',
                progress: 82
              },
              {
                title: 'Materi Paling Kuat',
                main: 'Pancasila & Penalaran Deduktif',
                isMetric: false,
                sub: 'Akurasi 95% pada 20 butir soal terakhir',
                bg: 'bg-[#E5F5ED]',
                border: 'border-[#A8DDD5]',
                titleColor: 'text-[#0F9E9A]',
                badge: { text: 'Pertahankan Ritme', color: 'text-[#0F9E9A]' }
              },
              {
                title: 'Rekomendasi Peningkatan',
                main: 'Kecepatan Aritmetika Sosial',
                isMetric: false,
                sub: 'Rata-rata 78 detik/soal (target ideal 50 detik)',
                bg: 'bg-[#FFE5D6]',
                border: 'border-[#FBD38D]',
                titleColor: 'text-[#DD6B20]',
                badge: { text: 'Fokus Drill Numerik', color: 'text-[#DD6B20]' }
              }
            ].map((stat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: idx * 0.07, ease: EASE_PREMIUM }}
                className={`p-3.5 rounded-xl ${stat.bg} border ${stat.border} space-y-2 hover:-translate-y-[2px] transition-all duration-200`}
              >
                <span className={`text-xs font-bold ${stat.titleColor}`}>{stat.title}</span>
                {stat.isMetric ? (
                  <p className="text-2xl font-black text-[#0F9E9A] tabular-nums font-mono">{stat.main}</p>
                ) : (
                  <p className="text-lg font-bold text-[#304B47]">{stat.main}</p>
                )}
                <p className="text-xs text-[#687D78]">{stat.sub}</p>
                {stat.progress !== undefined && (
                  <div className="w-full bg-[#E3ECE7] h-2 rounded-full overflow-hidden mt-3">
                    <div className="bg-[#0F9E9A] h-full w-[82%]" />
                  </div>
                )}
                {stat.badge && (
                  <span className={`inline-block text-[11px] font-semibold ${stat.badge.color} bg-white px-2 py-0.5 rounded-md mt-2`}>
                    {stat.badge.text}
                  </span>
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* 6. KOMUNITAS BELAJAR */}
      <section className="w-full px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.65, ease: EASE_PREMIUM }}
            className="min-w-0 overflow-hidden rounded-3xl border border-[#E3ECE7] shadow-sm min-h-[220px] sm:aspect-[16/9] sm:min-h-[260px]"
          >
            <div data-parallax className="w-full h-full">
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80"
                alt="Kelompok belajar mahasiswa sedang berdiskusi soal simulasi ujian di perpustakaan modern"
                fallbackCategory="kampus"
                fallbackText="Komunitas Pejuang Ujian Mandiri"
                className="w-full h-full object-cover"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.65, delay: 0.12, ease: EASE_PREMIUM }}
            className="space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E5F5ED] text-[#0F9E9A] text-xs sm:text-sm font-bold border border-[#A8DDD5]">
              <Users className="w-4 h-4" />
              <span>Belajar Lebih Semangat Bersama</span>
            </div>

            <h2 className="text-lg sm:text-xl font-bold text-[#304B47] tracking-tight leading-tight">
              Dukungan Komunitas dan Pembahasan Kolektif
            </h2>

            <p className="text-sm sm:text-base text-[#687D78] leading-relaxed">
              Persiapan ujian bukan perjalanan yang harus Anda lalui sendirian. Bergabunglah dengan sesama pejuang CPNS, UTBK, dan beasiswa untuk saling berbagi tips manajemen waktu, rasionalisasi soal tersulit, dan motivasi harian.
            </p>

            <div className="space-y-3.5 pt-1 text-sm sm:text-base text-[#304B47]">
              {[
                'Forum pembahasan soal dengan kurator berpengalaman',
                'Peringkat leaderboard simulasi terupdate secara berkala',
                'Update berkala kisi-kisi dan passing grade instansi terbaru'
              ].map((point, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 8 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: 0.2 + idx * 0.08, ease: EASE_PREMIUM }}
                  className="flex items-center gap-3"
                >
                  <div className="w-5 h-5 rounded-lg bg-[#E5F5ED] text-[#0F9E9A] flex items-center justify-center shrink-0 font-bold">
                    ✓
                  </div>
                  <span>{point}</span>
                </motion.div>
              ))}
            </div>

            <div className="pt-2">
              <button
                onClick={() => onNavigate('public-partnership')}
                className="text-sm font-bold text-[#0F9E9A] hover:underline flex items-center gap-1.5 cursor-pointer"
              >
                <span>Bimbel atau Institusi? Daftar Kerjasama Lembaga</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 7. ARTIKEL EDUKASI */}
      <section className="w-full px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, ease: EASE_PREMIUM }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10"
        >
          <div>
            <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#0F9E9A]">
              Wawasan & Panduan
            </p>
            <h2 className="text-lg sm:text-xl font-bold text-[#304B47] tracking-tight">
              Artikel Strategi Ujian Terbaru
            </h2>
          </div>
          <button
            onClick={() => onNavigate('public-articles')}
            className="text-sm font-bold text-[#0F9E9A] hover:underline flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <span>Semua Artikel</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {articles.map((art, idx) => (
            <motion.div
              key={art.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: idx * 0.07, ease: EASE_PREMIUM }}
              onClick={() => onNavigate('public-article-detail', art.id)}
              className="bg-white rounded-3xl border border-[#E3ECE7] hover:border-[#A8DDD5] hover:shadow-lg hover:-translate-y-[3px] transition-all duration-200 overflow-hidden cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="h-36 sm:h-40 overflow-hidden bg-[#F8FAF9]">
                  <ImageWithFallback
                    src={assetUrl(art.imageUrl)}
                    alt={art.title}
                    fallbackCategory="default"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-6 space-y-3">
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-[#687D78]">
                    <span className="font-semibold text-[#0F9E9A]">{art.category}</span>
                    <span>·</span>
                    <span>{art.readTimeMinutes} menit baca</span>
                  </div>
                  <h3 className="text-xs sm:text-sm font-bold text-[#304B47] leading-snug line-clamp-2 hover:text-[#0F9E9A] transition-colors duration-200">
                    {art.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#687D78] line-clamp-2 leading-relaxed">
                    {art.summary}
                  </p>
                </div>
              </div>

              <div className="p-4 pt-0 text-xs sm:text-sm font-bold text-[#0F9E9A] flex items-center gap-1.5">
                <span>Baca Selengkapnya</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 8. FAQ ACCORDION */}
      <section className="w-full px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, ease: EASE_PREMIUM }}
          className="text-center mb-5 space-y-1.5"
        >
          <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#0F9E9A]">
            Tanya Jawab
          </p>
          <h2 className="text-lg sm:text-xl font-bold text-[#304B47] tracking-tight">
            Pertanyaan yang Sering Diajukan
          </h2>
          <p className="text-sm sm:text-base text-[#687D78]">
            Semua hal yang perlu Anda ketahui mengenai sistem ujian CBT dan paket poin kami.
          </p>
        </motion.div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = faqOpenIndex === idx;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: idx * 0.05, ease: EASE_PREMIUM }}
                className="rounded-2xl bg-white border border-[#E3ECE7] overflow-hidden transition-all shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => setFaqOpenIndex(isOpen ? null : idx)}
                  className="w-full p-3.5 sm:p-4 text-left font-bold text-xs sm:text-sm text-[#304B47] flex items-center justify-between gap-4 hover:bg-[#F8FAF9] transition-colors duration-200 cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <ChevronRight
                    className={`w-5 h-5 text-[#687D78] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-90' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      key="faq-content"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: 'easeOut' }}
                      className="overflow-hidden"
                    >
                      <div className="px-3.5 sm:px-4 pb-4 text-xs text-[#687D78] leading-relaxed border-t border-[#E3ECE7]/60 pt-2.5">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
