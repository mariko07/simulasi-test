import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { appStore } from '../../services/store';
import { assetUrl } from '../../services/apiClient';
import { ScrollProgress } from '../../components/public/ScrollProgress';
import { categoryLook } from '../../components/public/categoryLook';
import { useScrollEffects } from '../../hooks/useScrollEffects';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Coins,
  FileText,
  Gift,
  HelpCircle,
  Laptop,
  ListChecks,
  Sparkles,
} from 'lucide-react';

const EASE_PREMIUM = [0.22, 1, 0.36, 1] as const;

/** Swipeable row on phones, a normal grid from the `sm` breakpoint up. */
const SWIPE_ROW = 'flex gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-4 px-4 pb-1 sm:grid sm:overflow-visible sm:mx-0 sm:px-0 sm:pb-0';
const SWIPE_ITEM = 'snap-start shrink-0 w-[80%] sm:w-auto sm:min-w-0';

const PILLARS = [
  { icon: Clock, tone: 'bg-[#E5F5ED] text-[#0F9E9A]', title: 'Timer & Navigasi CAT Asli', desc: 'Hitung mundur, tanda ragu-ragu, palet nomor soal, dan jawaban tersimpan otomatis.' },
  { icon: FileText, tone: 'bg-[#EBF8FF] text-[#2B6CB0]', title: 'Pembahasan Menyeluruh', desc: 'Langkah penyelesaian tiap soal, alasan opsi yang keliru, dan rujukan kisi-kisi.' },
  { icon: Coins, tone: 'bg-[#FEFCBF] text-[#B7791F]', title: 'Sistem Poin Transparan', desc: 'Tanpa langganan bulanan. Isi poin sesuai target, dan poin tidak hangus.' },
  { icon: Laptop, tone: 'bg-[#EEE5FA] text-[#6B46C1]', title: 'Nyaman di Semua Perangkat', desc: 'Latihan di laptop, tablet, atau HP dengan tampilan yang menyesuaikan layar.' },
];

const STEPS = [
  { title: 'Daftar Akun', desc: 'Daftar gratis dan dapatkan saldo poin awal.' },
  { title: 'Coba Gratis', desc: 'Ukur kemampuan awal lewat Mini Tryout.' },
  { title: 'Evaluasi Hasil', desc: 'Baca pembahasan dan temukan materi yang lemah.' },
  { title: 'Top Up Poin', desc: 'Mulai Rp10.000, bayar lewat QRIS, diverifikasi admin.' },
  { title: 'Simulasi Penuh', desc: 'Buka paket master: 3 kali percobaan, akses 30 hari.' },
];

const HIGHLIGHTS = [
  { icon: Gift, label: 'Gratis daftar', value: 'Saldo awal 35 poin' },
  { icon: Clock, label: 'Simulasi CAT', value: 'Bertimer seperti ujian' },
  { icon: CheckCircle2, label: 'Setelah selesai', value: 'Skor & pembahasan' },
];

// Same order as the home page headline

const reveal = (index = 0) => ({
  initial: { opacity: 0, y: 14 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.45, delay: index * 0.06, ease: EASE_PREMIUM },
});

function SectionHeading({ icon: Icon, title, subtitle, action }: {
  icon: typeof BookOpen;
  title: string;
  subtitle?: string;
  action?: { label: string; onClick: () => void };
}) {
  return (
    <motion.div {...reveal()} className="flex items-end justify-between gap-3 mb-4">
      <div className="flex items-start gap-2.5 min-w-0">
        <span className="w-8 h-8 rounded-xl bg-[#E6F7F6] text-[#0F9E9A] flex items-center justify-center border border-[#0F9E9A]/20 shrink-0">
          <Icon className="w-4.5 h-4.5" />
        </span>
        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-extrabold text-[#304B47] tracking-tight leading-8">{title}</h2>
          {subtitle && <p className="text-xs sm:text-sm text-[#687D78] leading-relaxed">{subtitle}</p>}
        </div>
      </div>
      {action && (
        <button onClick={action.onClick} className="text-xs sm:text-sm font-bold text-[#0F9E9A] hover:underline flex items-center gap-1 shrink-0 cursor-pointer">
          <span>{action.label}</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      )}
    </motion.div>
  );
}

interface KeunggulanPageProps {
  onNavigate: (view: string, param?: string) => void;
  onOpenAuth?: (tab: 'login' | 'register') => void;
}

export const KeunggulanPage: React.FC<KeunggulanPageProps> = ({ onNavigate }) => {
  const rootRef = useScrollEffects<HTMLDivElement>();
  const state = appStore.getState();

  const [faqOpenIndex, setFaqOpenIndex] = useState<number | null>(0);

  // A package without questions cannot be taken, so it is not offered here
  const playable = state.packages.filter(p => p.isPublished && !p.isUpcoming && p.totalQuestions > 0);
  const featuredPackages = playable.filter(p => p.isFeatured && !p.isFree).slice(0, 4);

  const faqs = [
    {
      q: 'Bagaimana cara kerja sistem poin di ZonaTest.id?',
      a: 'ZonaTest.id menggunakan sistem poin transparan. 1 poin setara dengan Rp1.000 (dengan bonus poin tambahan pada paket tertentu). Poin digunakan khusus di dalam platform untuk membuka akses paket tryout pilihan Anda. Poin tidak memiliki masa kedaluwarsa dan tidak dapat diuangkan kembali.'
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
    <div ref={rootRef} className="space-y-8 sm:space-y-10 pb-10 w-full">
      <ScrollProgress />

      {/* HEADER */}
      <section data-hero className="relative overflow-hidden bg-gradient-to-br from-[#0F9E9A] via-[#0E8F8B] to-[#096B68] text-white px-4 sm:px-6 lg:px-8 py-7 sm:py-10">
        <div data-hero-glow className="absolute -top-24 right-1/4 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div data-hero-copy className="relative grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-6 lg:gap-10 items-center">
          <div>
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE_PREMIUM }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight text-balance"
            >
              Keunggulan Eksklusif ZonaTest.id
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: EASE_PREMIUM }}
              className="text-sm sm:text-base text-[#E6F7F6] max-w-xl mt-2 leading-relaxed"
            >
              Simulasi CBT, pembahasan, analisis hasil, dan poin yang adil dalam satu tempat.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.2, ease: EASE_PREMIUM }}
              className="flex flex-wrap items-center gap-x-5 gap-y-3 mt-4"
            >
              <button
                onClick={() => onNavigate('public-free-tryout')}
                className="px-5 py-2.5 rounded-xl bg-white hover:bg-[#F8FAF9] text-[#0F9E9A] font-extrabold text-sm shadow-lg flex items-center gap-2 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
              >
                <span>Coba Tryout Gratis</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigate('public-categories')}
                className="text-sm font-bold text-white/90 hover:text-white underline-offset-4 hover:underline cursor-pointer"
              >
                Lihat semua paket
              </button>
            </motion.div>
          </div>

          <ul className="grid grid-cols-3 lg:grid-cols-1 gap-2 sm:gap-3 lg:w-72">
            {HIGHLIGHTS.map((item, idx) => (
              <motion.li
                key={item.label}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.55, delay: 0.25 + idx * 0.1, ease: EASE_PREMIUM }}
                className="flex flex-col lg:flex-row lg:items-center gap-1.5 lg:gap-3 rounded-xl bg-white/12 border border-white/20 p-2.5 sm:p-3"
              >
                <item.icon className="w-5 h-5 text-[#FFF1C9] shrink-0" />
                <div>
                  <p className="text-[10px] sm:text-[11px] text-[#C2F0EB] leading-tight">{item.label}</p>
                  <p className="text-[11px] sm:text-sm font-bold leading-snug">{item.value}</p>
                </div>
              </motion.li>
            ))}
          </ul>
        </div>
      </section>

      {/* 1. KEUNGGULAN UTAMA */}
      <section className="w-full px-4 sm:px-6 lg:px-8">
        <SectionHeading icon={Sparkles} title="Dirancang Meniru Ujian Asli" subtitle="Bukan sekadar kuis. Ini mesin Computer Based Test untuk latihan serius." />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {PILLARS.map((item, idx) => (
            <motion.div
              key={item.title}
              {...reveal(idx)}
              className="flex items-start gap-3 p-3.5 sm:p-4 rounded-2xl bg-white border border-[#E3ECE7] hover:border-[#73BDB2] hover:shadow-md transition-[border-color,box-shadow] duration-200"
            >
              <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.tone}`}>
                <item.icon className="w-5 h-5" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-[#304B47]">{item.title}</h3>
                <p className="text-xs sm:text-[13px] text-[#687D78] leading-relaxed mt-0.5">{item.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 2. CARA KERJA */}
      <section className="w-full px-4 sm:px-6 lg:px-8">
        <SectionHeading icon={ListChecks} title="Bagaimana ZonaTest.id Membantu Anda?" subtitle="Dari latihan gratis sampai simulasi penuh." />
        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-3">
          {STEPS.map((step, idx) => (
            <motion.li key={step.title} {...reveal(idx)} className="flex lg:flex-col items-start gap-3 lg:gap-2 p-3.5 rounded-xl bg-white border border-[#E3ECE7] last:sm:col-span-2 last:lg:col-span-1">
              <span className="w-8 h-8 rounded-lg bg-[#E6F7F6] text-[#0F9E9A] font-black text-sm font-mono flex items-center justify-center shrink-0">{idx + 1}</span>
              <div>
                <h3 className="text-sm font-bold text-[#304B47]">{step.title}</h3>
                <p className="text-xs text-[#687D78] leading-relaxed mt-0.5">{step.desc}</p>
              </div>
            </motion.li>
          ))}
        </ol>
      </section>

      {/* 3. PAKET BERBAYAR */}
      {featuredPackages.length > 0 && (
        <section className="w-full px-4 sm:px-6 lg:px-8">
          <SectionHeading icon={Coins} title="Paket Tryout Lengkap" subtitle="Rekomendasi untuk latihan penuh." action={{ label: 'Semua Paket', onClick: () => onNavigate('public-categories') }} />
          <div className={`${SWIPE_ROW} sm:grid-cols-2 lg:grid-cols-4`}>
            {featuredPackages.map((pkg, idx) => {
              const look = categoryLook(pkg.categoryId);
              return (
                <motion.div key={pkg.id} {...reveal(idx)} className={`${SWIPE_ITEM} flex flex-col justify-between rounded-2xl bg-white border border-[#E3ECE7] hover:border-[#73BDB2] hover:shadow-lg transition-[border-color,box-shadow] duration-200 overflow-hidden`}>
                  <div>
                    <div className={`flex items-center justify-between px-4 py-3 bg-gradient-to-br text-white ${look.band}`}>
                      <look.icon className="w-7 h-7 opacity-90" />
                      <span className="px-2.5 py-1 rounded-full bg-white text-[#304B47] font-extrabold text-xs flex items-center gap-1.5">
                        <Coins className="w-3.5 h-3.5 text-[#B7791F]" />
                        {pkg.pointsCost} Poin
                      </span>
                    </div>
                    <div className="p-4 space-y-1.5">
                      <p className="text-[11px] text-[#687D78]">{pkg.totalQuestions} Soal · {pkg.durationMinutes} Menit · {pkg.accessDays} Hari</p>
                      <h3 className="text-sm font-bold text-[#304B47] leading-snug line-clamp-2">{pkg.title}</h3>
                      <p className="text-xs text-[#687D78] line-clamp-2 leading-relaxed">{pkg.description}</p>
                      {pkg.reviewerName && (
                        <p className="text-[11px] text-[#687D78] truncate"><span className="font-semibold text-[#304B47]">Reviewer:</span> {pkg.reviewerName}</p>
                      )}
                    </div>
                  </div>
                  <div className="px-4 pb-4">
                    <button onClick={() => onNavigate('public-package-detail', pkg.id)} className="w-full py-2 rounded-lg bg-[#E5F5ED] hover:bg-[#0F9E9A] hover:text-white text-[#0F9E9A] font-bold text-xs transition-colors duration-200 border border-[#A8DDD5] flex items-center justify-center gap-2 cursor-pointer">
                      <span>Detail & Beli Akses</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>
      )}

      {/* 4. FAQ */}
      <section className="w-full px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-[4fr_8fr] gap-x-8">
          <div className="self-start">
            <SectionHeading icon={HelpCircle} title="Pertanyaan Umum" subtitle="Seputar ujian CBT dan paket poin." />
          </div>
          <div className="space-y-2.5">
            {faqs.map((faq, idx) => {
              const isOpen = faqOpenIndex === idx;
              return (
                <motion.div key={faq.q} {...reveal(idx)} className="rounded-xl bg-white border border-[#E3ECE7] overflow-hidden shadow-xs">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setFaqOpenIndex(isOpen ? null : idx)}
                    className="w-full px-4 py-3 text-left font-bold text-sm text-[#304B47] flex items-center justify-between gap-3 hover:bg-[#F8FAF9] transition-colors cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronRight className={`w-5 h-5 text-[#687D78] shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-90' : ''}`} />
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
                        <p className="px-4 pt-2.5 pb-3.5 text-[13px] text-[#687D78] leading-relaxed border-t border-[#E3ECE7]/60">{faq.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
