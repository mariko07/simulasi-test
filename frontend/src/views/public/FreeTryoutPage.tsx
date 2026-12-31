import React from 'react';
import { motion } from 'motion/react';
import { appStore, isSignedIn } from '../../services/store';
import { ScrollProgress } from '../../components/public/ScrollProgress';
import { useScrollEffects } from '../../hooks/useScrollEffects';
import { categoryLook } from '../../components/public/categoryLook';
import { 
  Coins, 
  Clock, 
  FileText, 
  ArrowRight, 
  Sparkles, 
  CheckCircle2, 
  HelpCircle,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';

const EASE_PREMIUM = [0.22, 1, 0.36, 1] as const;

interface FreeTryoutPageProps {
  onNavigate: (view: string, param?: string) => void;
}

const FREE_ORDER = ['asn', 'kampus', 'beasiswa'];
const rank = (categoryId: string) => (FREE_ORDER.indexOf(categoryId) + 1) || FREE_ORDER.length + 1;

export const FreeTryoutPage: React.FC<FreeTryoutPageProps> = ({ onNavigate }) => {
  const rootRef = useScrollEffects<HTMLDivElement>();
  const state = appStore.getState();
  // A package without questions cannot be started, so it is not offered
  const freePackages = state.packages
    .filter(p => p.isFree && p.isPublished && p.totalQuestions > 0)
    .sort((x, y) => rank(x.categoryId) - rank(y.categoryId));

  return (
    <div ref={rootRef} className="w-full pb-8 sm:pb-10">
      <ScrollProgress />

      <section className="relative overflow-hidden bg-gradient-to-br from-[#0F9E9A] via-[#0E8F8B] to-[#096B68] text-white px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="absolute -top-24 right-1/4 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: EASE_PREMIUM }} className="relative max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-balance">Tryout Simulasi Ujian Gratis</h1>
          <p className="text-sm sm:text-base text-[#E6F7F6] mt-2 leading-relaxed">
            Soal pilihan ganda standar CAT dengan timer, pembahasan, dan skor instan. Tanpa memakai poin.
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3.5">
            <span className="flex items-center gap-1.5 text-xs font-bold bg-white/15 border border-white/25 px-2.5 py-1 rounded-lg">
              <Coins className="w-3.5 h-3.5" /> 0 Poin
            </span>
            <span className="flex items-center gap-1.5 text-xs font-bold bg-white/15 border border-white/25 px-2.5 py-1 rounded-lg">
              <CheckCircle2 className="w-3.5 h-3.5" /> Bisa tanpa daftar
            </span>
            <button onClick={() => onNavigate('public-categories')} className="flex items-center gap-1 text-xs font-bold hover:underline cursor-pointer">
              Lihat semua paket <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6">
        {freePackages.map((pkg, idx) => {
          const look = categoryLook(pkg.categoryId);
          return (
            <motion.div
              key={pkg.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.45, delay: Math.min(idx * 0.06, 0.3), ease: EASE_PREMIUM }}
              className="sm:last:odd:col-span-2 lg:last:odd:col-span-1 flex flex-col rounded-2xl bg-white border border-[#E3ECE7] overflow-hidden hover:border-[#73BDB2] hover:shadow-lg transition-[border-color,box-shadow] duration-200"
            >
              <div className={`flex items-center gap-3 px-4 py-3 bg-gradient-to-br text-white ${look.band}`}>
                <span className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                  <look.icon className="w-5 h-5" />
                </span>
                <div className="flex-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs font-bold">
                  <span className="flex items-center gap-1"><FileText className="w-3.5 h-3.5" /> {pkg.totalQuestions} Soal</span>
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {pkg.durationMinutes} Menit</span>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-white text-[#304B47] text-[11px] font-extrabold">Gratis</span>
              </div>

              <div className="p-4 flex flex-col gap-3 flex-1">
                <h2 className="text-sm sm:text-base font-bold text-[#304B47] leading-snug">{pkg.title}</h2>
                <p className="text-xs sm:text-[13px] text-[#687D78] leading-relaxed line-clamp-3">{pkg.description}</p>
                <ul className="flex flex-wrap gap-1.5">
                  {pkg.sections.map((sec) => (
                    <li key={sec.id} className="text-[11px] font-semibold text-[#304B47] bg-[#F8FAF9] border border-[#E3ECE7] px-2 py-1 rounded-lg">{sec.name}</li>
                  ))}
                </ul>
                {pkg.reviewerName && (
                  <p className="text-[11px] text-[#687D78]">
                    Reviewer: {pkg.reviewerName}{pkg.reviewerRole ? ` (${pkg.reviewerRole})` : ''}
                  </p>
                )}
                <div className="mt-auto pt-3 border-t border-[#E3ECE7] flex items-center justify-between gap-3">
                  <button
                    onClick={() => onNavigate('public-package-detail', pkg.id)}
                    className="text-xs font-semibold text-[#687D78] hover:text-[#0F9E9A] transition-colors cursor-pointer text-left"
                  >
                    Lihat Silabus
                  </button>
                  <button
                    onClick={() => onNavigate(`ujian-${pkg.id}`)}
                    className="px-5 py-2.5 rounded-xl bg-[#0F9E9A] hover:bg-[#0C807D] text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5 min-h-[40px] cursor-pointer whitespace-nowrap"
                  >
                    Mulai Ujian Gratis <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

interface PointsPricingPageProps {
  onNavigate: (view: string, param?: string) => void;
  onOpenAuth: (tab: 'login' | 'register', redirectView?: string) => void;
}

export const PointsPricingPage: React.FC<PointsPricingPageProps> = ({ onNavigate, onOpenAuth }) => {
  const state = appStore.getState();
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-7">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.05, ease: EASE_PREMIUM }}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E5F5ED] text-[#0F9E9A] text-xs font-bold border border-[#A8DDD5]"
        >
          <Coins className="w-3.5 h-3.5" />
          <span>Sistem Pembelian Fleksibel</span>
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.15, ease: EASE_PREMIUM }}
          className="text-xl sm:text-2xl font-bold text-[#304B47] tracking-tight"
        >
          Paket Top Up Poin ZonaTest.id
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.25, ease: EASE_PREMIUM }}
          className="text-sm sm:text-base text-[#687D78] leading-relaxed"
        >
          Gunakan poin untuk membuka akses paket simulasi favorit Anda. Poin tidak akan kedaluwarsa, tidak ada biaya langganan berulang, dan setiap mutasi tercatat transparan.
        </motion.p>
      </div>

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {state.topUpPlans.map((plan, idx) => (
          <motion.div
            key={plan.id}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, delay: idx * 0.07, ease: EASE_PREMIUM }}
            className={`p-4 rounded-xl border transition-all duration-200 hover:-translate-y-[3px] flex flex-col justify-between text-center relative ${
              plan.isPopular 
                ? 'bg-white border-[#0F9E9A] shadow-md ring-2 ring-[#73BDB2]/30 hover:shadow-lg' 
                : 'bg-white border-[#E3ECE7] hover:border-[#A8DDD5] hover:shadow-md'
            }`}
          >
            {plan.isPopular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[#0F9E9A] text-white text-[10px] font-extrabold uppercase tracking-wider">
                Rekomendasi
              </div>
            )}

            <div className="space-y-4">
              <div>
                <p className="text-xs font-bold text-[#687D78] uppercase">{plan.name}</p>
                <p className="text-lg font-bold text-[#304B47] mt-0.5">
                  Rp{plan.rupiahPrice.toLocaleString('id-ID')}
                </p>
              </div>

              <div className="p-2.5 rounded-xl bg-[#F8FAF9] border border-[#E3ECE7] space-y-0.5">
                <p className="text-2xl font-black text-[#0F9E9A] tabular-nums font-mono">
                  {plan.totalPoints}
                </p>
                <p className="text-xs font-bold text-[#304B47]">Total Poin</p>
                {plan.bonusPoints > 0 ? (
                  <p className="text-[11px] text-emerald-700 font-semibold pt-1">
                    {plan.basePoints} dasar + {plan.bonusPoints} bonus poin
                  </p>
                ) : (
                  <p className="text-[11px] text-[#687D78] pt-1">
                    {plan.basePoints} poin dasar
                  </p>
                )}
              </div>

              <div className="text-xs font-semibold text-[#0F9E9A] bg-[#E5F5ED] py-1.5 px-3 rounded-xl">
                {plan.badge || 'Siap Digunakan'}
              </div>
            </div>

            <div className="pt-3 mt-2.5 border-t border-[#E3ECE7]">
              <button
                onClick={() => isSignedIn(state.currentUser) ? onNavigate('member-topup') : onOpenAuth('register', 'member-topup')}
                className={`w-full py-2 rounded-lg font-bold text-xs transition-all duration-200 min-h-[36px] hover:-translate-y-0.5 active:translate-y-0 cursor-pointer ${
                  plan.isPopular
                    ? 'bg-[#0F9E9A] hover:bg-[#0C807D] text-white shadow-xs hover:shadow-sm'
                    : 'bg-[#F8FAF9] hover:bg-[#E5F5ED] text-[#304B47] border border-[#E3ECE7]'
                }`}
              >
                Beli Poin
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Rules & Policy Box */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.55, ease: EASE_PREMIUM }}
        className="p-8 rounded-3xl bg-white border border-[#E3ECE7] space-y-6"
      >
        <h2 className="text-lg font-bold text-[#304B47]">Ketentuan & Kebijakan Poin</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-[#687D78] leading-relaxed">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-[#0F9E9A] shrink-0 mt-0.5" />
              <span><strong>Masa Berlaku Selamanya:</strong> Poin yang sudah Anda beli tidak memiliki batas waktu kedaluwarsa dan dapat digunakan kapan saja.</span>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-[#0F9E9A] shrink-0 mt-0.5" />
              <span><strong>Internal Platform:</strong> Poin hanya berlaku untuk pembelian akses paket tryout di ZonaTest.id dan tidak dapat ditransfer antar akun.</span>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-[#0F9E9A] shrink-0 mt-0.5" />
              <span><strong>Tidak Dapat Diuangkan:</strong> Poin tidak dapat ditarik kembali (cash out) menjadi mata uang rupiah.</span>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-[#0F9E9A] shrink-0 mt-0.5" />
              <span><strong>Ledger Transparan:</strong> Setiap penambahan, pemakaian, dan bonus poin tercatat secara permanen di riwayat mutasi akun Anda.</span>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
