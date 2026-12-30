import React, { useState } from 'react';
import { motion } from 'motion/react';
import { appStore, isSignedIn } from '../../services/store';
import { ImageWithFallback } from '../../components/common/ImageWithFallback';
import { ScrollProgress } from '../../components/public/ScrollProgress';
import { useScrollEffects } from '../../hooks/useScrollEffects';
import { 
  CheckCircle2, 
  ArrowRight, 
  Sparkles, 
  LayoutGrid, 
  Building2, 
  GraduationCap, 
  Briefcase, 
  BookOpen,
  Languages,
  Stethoscope,
  Flame,
  Clock,
  FileText,
  Coins,
  Award,
  Zap
} from 'lucide-react';

const EASE_PREMIUM = [0.22, 1, 0.36, 1] as const;

interface CategoryThemeConfig {
  border: string;
  hoverBorder: string;
  hoverShadow: string;
  iconBg: string;
  iconColor: string;
  badgeBg: string;
  textHover: string;
  accentLight: string;
}

const CATEGORY_THEMES: Record<string, CategoryThemeConfig> = {
  asn: {
    border: 'border-emerald-200/90',
    hoverBorder: 'hover:border-emerald-500',
    hoverShadow: 'hover:shadow-emerald-500/10',
    iconBg: 'bg-gradient-to-br from-[#0F9E9A] to-[#0A7370]',
    iconColor: 'text-white',
    badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    textHover: 'group-hover:text-[#0F9E9A]',
    accentLight: 'from-emerald-400/20 to-transparent'
  },
  kampus: {
    border: 'border-sky-200/90',
    hoverBorder: 'hover:border-sky-500',
    hoverShadow: 'hover:shadow-sky-500/10',
    iconBg: 'bg-gradient-to-br from-sky-500 to-blue-600',
    iconColor: 'text-white',
    badgeBg: 'bg-sky-50 text-sky-700 border-sky-200',
    textHover: 'group-hover:text-sky-600',
    accentLight: 'from-sky-400/20 to-transparent'
  },
  beasiswa: {
    border: 'border-purple-200/90',
    hoverBorder: 'hover:border-purple-500',
    hoverShadow: 'hover:shadow-purple-500/10',
    iconBg: 'bg-gradient-to-br from-purple-500 to-indigo-600',
    iconColor: 'text-white',
    badgeBg: 'bg-purple-50 text-purple-700 border-purple-200',
    textHover: 'group-hover:text-purple-600',
    accentLight: 'from-purple-400/20 to-transparent'
  },
  kerja: {
    border: 'border-amber-200/90',
    hoverBorder: 'hover:border-amber-500',
    hoverShadow: 'hover:shadow-amber-500/10',
    iconBg: 'bg-gradient-to-br from-amber-500 to-orange-600',
    iconColor: 'text-white',
    badgeBg: 'bg-amber-50 text-amber-700 border-amber-200',
    textHover: 'group-hover:text-amber-600',
    accentLight: 'from-amber-400/20 to-transparent'
  },
  bahasa: {
    border: 'border-teal-200/90',
    hoverBorder: 'hover:border-teal-500',
    hoverShadow: 'hover:shadow-teal-500/10',
    iconBg: 'bg-gradient-to-br from-teal-500 to-cyan-600',
    iconColor: 'text-white',
    badgeBg: 'bg-teal-50 text-teal-700 border-teal-200',
    textHover: 'group-hover:text-teal-600',
    accentLight: 'from-teal-400/20 to-transparent'
  },
  profesi: {
    border: 'border-rose-200/90',
    hoverBorder: 'hover:border-rose-500',
    hoverShadow: 'hover:shadow-rose-500/10',
    iconBg: 'bg-gradient-to-br from-rose-500 to-pink-600',
    iconColor: 'text-white',
    badgeBg: 'bg-rose-50 text-rose-700 border-rose-200',
    textHover: 'group-hover:text-rose-600',
    accentLight: 'from-rose-400/20 to-transparent'
  }
};

interface HomePageProps {
  onNavigate: (view: string, param?: string) => void;
  onOpenAuth: (tab: 'login' | 'register', redirectView?: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, onOpenAuth }) => {
  const rootRef = useScrollEffects<HTMLDivElement>();
  const state = appStore.getState();
  const currentUser = state.currentUser;
  const signedIn = isSignedIn(currentUser);
  const categories = state.categories || [];
  const [activePopularTab, setActivePopularTab] = useState<'CPNS' | 'LPDP' | 'UTBK' | 'TOEFL'>('CPNS');
  const packages = state.packages || [];

  const getFilteredPackages = () => {
    switch (activePopularTab) {
      case 'CPNS':
        return packages.filter(p => 
          p.categoryId === 'asn' || 
          p.tags?.some(t => t.toLowerCase().includes('cpns') || t.toLowerCase().includes('skd') || t.toLowerCase().includes('asn')) ||
          p.title.toLowerCase().includes('cpns')
        );
      case 'LPDP':
        return packages.filter(p => 
          p.categoryId === 'beasiswa' || 
          p.tags?.some(t => t.toLowerCase().includes('lpdp') || t.toLowerCase().includes('beasiswa')) ||
          p.title.toLowerCase().includes('lpdp')
        );
      case 'UTBK':
        return packages.filter(p => 
          p.categoryId === 'kampus' || 
          p.tags?.some(t => t.toLowerCase().includes('utbk') || t.toLowerCase().includes('snbt') || t.toLowerCase().includes('kampus')) ||
          p.title.toLowerCase().includes('utbk') ||
          p.title.toLowerCase().includes('ugm')
        );
      case 'TOEFL':
        return packages.filter(p => 
          p.categoryId === 'bahasa' || 
          p.tags?.some(t => t.toLowerCase().includes('toefl') || t.toLowerCase().includes('ielts') || t.toLowerCase().includes('bahasa')) ||
          p.title.toLowerCase().includes('toefl')
        );
      default:
        return packages;
    }
  };

  const displayedPackages = getFilteredPackages();

  const getCategoryIcon = (id: string) => {
    switch (id) {
      case 'asn': return <Building2 className="w-5 h-5" />;
      case 'kampus': return <GraduationCap className="w-5 h-5" />;
      case 'beasiswa': return <AwardIcon className="w-5 h-5" />;
      case 'kerja': return <Briefcase className="w-5 h-5" />;
      case 'bahasa': return <Languages className="w-5 h-5" />;
      case 'profesi': return <Stethoscope className="w-5 h-5" />;
      default: return <BookOpen className="w-5 h-5" />;
    }
  };

  return (
    <div ref={rootRef} className="space-y-6 sm:space-y-8 pb-12 w-full">
      <ScrollProgress />

      {/* 1. HERO SECTION */}
      <section data-hero className="relative overflow-hidden pt-20 pb-8 sm:pt-22 sm:pb-9 lg:pt-24 lg:pb-10 bg-gradient-to-br from-[#0F9E9A] via-[#0E8F8B] to-[#096B68] text-white border-b border-[#096B68]/40">
        {/* Ambient Organic Gradient Accents */}
        <div data-hero-glow className="absolute top-0 right-1/4 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none -translate-y-1/2" />
        <div data-hero-glow className="absolute bottom-0 left-0 w-80 h-80 bg-[#38C6C1]/20 rounded-full blur-2xl pointer-events-none translate-y-1/3" />
        <div data-hero-glow className="absolute -top-12 -left-12 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />

        <div className="w-full px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end">
            {/* Left Col: Headline & Value Prop */}
            <div data-hero-copy className="lg:col-span-6 space-y-3.5">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.05, ease: EASE_PREMIUM }}
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-bold border border-white/25 backdrop-blur-xs shadow-xs"
              >
                <Sparkles className="w-4 h-4 text-[#FFF1C9]" />
                <span>Platform Simulasi Ujian & Tryout CBT Terpadu</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.15, ease: EASE_PREMIUM }}
                className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-white tracking-tight leading-snug text-balance drop-shadow-xs"
              >
                Latihan Ujian Lebih Terarah, Persiapan Jadi Lebih Percaya Diri
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.25, ease: EASE_PREMIUM }}
                className="text-xs sm:text-sm text-[#E6F7F6] leading-relaxed max-w-lg font-normal"
              >
                Tingkatkan peluang lolos seleksi CPNS, UTBK-SNBT, Kedinasan, LPDP, dan Rekrutmen BUMN dengan sistem simulasi bertimer, pembahasan analitis, dan deteksi materi lemah secara instan.
              </motion.p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <motion.button
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.35, ease: EASE_PREMIUM }}
                  onClick={() => onNavigate('public-free-tryout')}
                  className="px-4.5 py-2.5 rounded-xl bg-white hover:bg-[#F8FAF9] text-[#0F9E9A] font-extrabold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all duration-200 flex items-center gap-1.5 min-h-[38px] hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                >
                  <span>Coba Tryout Gratis</span>
                  <ArrowRight className="w-5 h-5 text-[#0F9E9A]" />
                </motion.button>
                <motion.button
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.44, ease: EASE_PREMIUM }}
                  onClick={() => onNavigate('public-keunggulan')}
                  className="px-4.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs sm:text-sm border border-white/30 backdrop-blur-xs transition-all duration-200 min-h-[38px] hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                >
                  Lihat Keunggulan
                </motion.button>
              </div>

              {/* Key Trust Checkmarks (Sejajar dengan bagian bawah foto) */}
              <div className="pt-3.5 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs sm:text-sm text-[#E6F7F6] font-medium border-t border-white/20">
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.52, ease: EASE_PREMIUM }}
                  className="flex items-center gap-2.5"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#FFF1C9] shrink-0" />
                  <span>Simulasi CAT Realistis</span>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.60, ease: EASE_PREMIUM }}
                  className="flex items-center gap-2.5"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#FFF1C9] shrink-0" />
                  <span>Pembahasan Lengkap</span>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.68, ease: EASE_PREMIUM }}
                  className="flex items-center gap-2.5"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#FFF1C9] shrink-0" />
                  <span>Hasil & Analisis Instan</span>
                </motion.div>
              </div>
            </div>

            {/* Right Col: Big Realistic Student Photo (Sejajar bawah dengan key trust checkmarks) */}
            <div className="lg:col-span-6 relative flex flex-col justify-end">
              <div className="relative mx-auto w-full">
                {/* Decorative Glowing Backing Blob */}
                <div className="absolute -inset-3 bg-gradient-to-tr from-white/25 via-[#38C6C1]/30 to-white/10 rounded-3xl filter blur-md -z-10" />

                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.25, ease: EASE_PREMIUM }}
                  className="overflow-hidden rounded-3xl border-2 border-white/30 shadow-2xl bg-white aspect-[16/11] lg:aspect-[4/3] w-full max-h-[340px] sm:max-h-[380px] lg:max-h-[400px]"
                >
                  <div data-hero-photo className="w-full h-full">
                    <ImageWithFallback
                      src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80"
                      alt="Peserta sedang mengerjakan simulasi ujian online dengan laptop di meja belajar yang nyaman"
                      fallbackCategory="asn"
                      fallbackText="Simulasi Ujian CBT di Laptop"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ENAM KATEGORI UJIAN (Pastel Cards) */}
      <section className="w-full px-4 sm:px-6 lg:px-8 -mt-2 sm:-mt-3">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, ease: EASE_PREMIUM }}
          className="flex items-center gap-2.5 mb-6"
        >
          <div className="w-8 h-8 rounded-xl bg-[#E6F7F6] text-[#0F9E9A] flex items-center justify-center border border-[#0F9E9A]/20 shadow-2xs">
            <LayoutGrid className="w-4.5 h-4.5" />
          </div>
          <h2 className="text-base sm:text-lg font-extrabold text-[#304B47] tracking-tight">
            Kategori
          </h2>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-3.5">
          {categories.map((cat, index) => {
            const config = CATEGORY_THEMES[cat.id] || {
              bg: 'bg-emerald-50/70',
              border: 'border-emerald-200/80',
              hoverBorder: 'hover:border-emerald-500',
              hoverShadow: 'hover:shadow-emerald-500/10',
              iconBg: 'bg-emerald-600',
              iconColor: 'text-white',
              badgeBg: 'bg-emerald-100 text-emerald-800 border-emerald-300/60',
              textHover: 'group-hover:text-emerald-700',
              accentLight: 'from-emerald-500/10 to-transparent'
            };

            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: index * 0.07, ease: EASE_PREMIUM }}
                className="h-full"
              >
                <button
                  onClick={() => onNavigate(`public-category-${cat.id}`)}
                  className={`group relative overflow-hidden rounded-2xl border ${config.border} ${config.hoverBorder} ${config.hoverShadow} bg-white hover:bg-white p-3.5 sm:p-4 hover:shadow-lg hover:-translate-y-[3px] transition-all duration-200 flex flex-col justify-between text-left h-full w-full min-h-[172px] sm:min-h-[180px] cursor-pointer`}
                >
                  {/* Subtle aesthetic gradient glow at corner */}
                  <div className={`absolute -top-10 -right-10 w-24 h-24 rounded-full bg-gradient-to-br ${config.accentLight} blur-xl pointer-events-none group-hover:scale-125 transition-transform duration-500`} />

                  {/* Top Row: Icon Container & Package Badge */}
                  <div>
                    <div className="flex items-center justify-between mb-3.5">
                      <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl ${config.iconBg} ${config.iconColor} flex items-center justify-center shrink-0 shadow-sm group-hover:-translate-y-[2px] group-hover:shadow-md transition-all duration-200`}>
                        {getCategoryIcon(cat.id)}
                      </div>
                      {cat.available ? (
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${config.badgeBg}`}>
                          {cat.activePackageCount} Paket
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                          Segera
                        </span>
                      )}
                    </div>

                    {/* Title & Tagline */}
                    <h3 className={`text-xs sm:text-[13px] font-bold text-slate-800 ${config.textHover} transition-colors duration-200 leading-snug line-clamp-2`}>
                      {cat.name}
                    </h3>
                    <p className="text-[10.5px] text-slate-500 mt-1 line-clamp-2 font-normal leading-relaxed">
                      {cat.tagline}
                    </p>
                  </div>

                  {/* Bottom Action Button (Centered, Tosca / #0F9E9A) */}
                  <div className="pt-2.5 mt-3 border-t border-slate-100 flex items-center justify-center w-full">
                    <span
                      className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0F9E9A] hover:bg-[#0C807D] text-white text-[11px] font-bold shadow-2xs group-hover:shadow-xs transition-all duration-200 group-hover:bg-[#0C807D]"
                    >
                      <span>{cat.available ? 'Buka Kategori' : 'Pratinjau'}</span>
                      <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform duration-200" />
                    </span>
                  </div>
                </button>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 3. POPULAR TEST (Modern, Simple, Sleek 5-Column Grid with Tab Filter) */}
      <section className="w-full px-4 sm:px-6 lg:px-8">
        {/* Header & Tab Filter Container (Title on top, tabs placed below it aligned to the left) */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, ease: EASE_PREMIUM }}
          className="flex flex-col items-start gap-3 mb-5 pb-3 border-b border-slate-200/70"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-400 text-white flex items-center justify-center shadow-xs shrink-0">
              <Flame className="w-4.5 h-4.5" />
            </div>
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-black text-slate-800 tracking-tight">
                Popular Test
              </h2>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-700 bg-amber-100/80 px-2 py-0.5 rounded-full">
                Paling Diminati
              </span>
            </div>
          </div>

          {/* Aesthetic Modern Segmented Tabs - Positioned right below the title on the left */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/70 shadow-2xs overflow-x-auto no-scrollbar max-w-full">
            {(['CPNS', 'LPDP', 'UTBK', 'TOEFL'] as const).map((tab) => {
              const isActive = activePopularTab === tab;
              const count = (() => {
                switch (tab) {
                  case 'CPNS':
                    return packages.filter(p => p.categoryId === 'asn' || p.tags?.some(t => t.toLowerCase().includes('cpns') || t.toLowerCase().includes('skd') || t.toLowerCase().includes('asn')) || p.title.toLowerCase().includes('cpns')).length;
                  case 'LPDP':
                    return packages.filter(p => p.categoryId === 'beasiswa' || p.tags?.some(t => t.toLowerCase().includes('lpdp') || t.toLowerCase().includes('beasiswa')) || p.title.toLowerCase().includes('lpdp')).length;
                  case 'UTBK':
                    return packages.filter(p => p.categoryId === 'kampus' || p.tags?.some(t => t.toLowerCase().includes('utbk') || t.toLowerCase().includes('snbt') || t.toLowerCase().includes('kampus')) || p.title.toLowerCase().includes('utbk') || p.title.toLowerCase().includes('ugm')).length;
                  case 'TOEFL':
                    return packages.filter(p => p.categoryId === 'bahasa' || p.tags?.some(t => t.toLowerCase().includes('toefl') || t.toLowerCase().includes('ielts') || t.toLowerCase().includes('bahasa')) || p.title.toLowerCase().includes('toefl')).length;
                }
              })();

              return (
                <button
                  key={tab}
                  onClick={() => setActivePopularTab(tab)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-white text-[#0F9E9A] shadow-xs border border-slate-200/60 font-extrabold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                  }`}
                >
                  <span>{tab}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold transition-colors duration-200 ${
                    isActive ? 'bg-[#E6F7F6] text-[#0F9E9A]' : 'bg-slate-200/80 text-slate-500'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* 5-Column Grid Layout for Modern, Compact & Rich Test Cards (Light Crossfade 180ms upon tab change) */}
        {displayedPackages.length > 0 ? (
          <motion.div
            key={activePopularTab}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-3.5"
          >
            {displayedPackages.map((pkg, index) => {
              const isFree = pkg.isFree || pkg.pointsCost === 0;
              const isUpcoming = pkg.isUpcoming || !pkg.isPublished;

              return (
                <motion.div
                  key={pkg.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.25), ease: EASE_PREMIUM }}
                  className="group bg-white rounded-xl border border-slate-200/80 hover:border-[#0F9E9A] shadow-2xs hover:shadow-md transition-all duration-200 p-3 flex flex-col justify-between hover:-translate-y-[3px] relative"
                >
                  <div className="space-y-2">
                    {/* Top Status & Price Badges */}
                    <div className="flex items-center justify-between gap-1.5">
                      {isUpcoming ? (
                        <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                          Segera
                        </span>
                      ) : isFree ? (
                        <span className="text-[10px] font-extrabold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/80 flex items-center gap-1">
                          <Sparkles className="w-2.5 h-2.5 text-emerald-600" />
                          Gratis
                        </span>
                      ) : (
                        <span className="text-[10px] font-extrabold text-[#0F9E9A] bg-[#E6F7F6] px-2 py-0.5 rounded-md border border-[#0F9E9A]/30 flex items-center gap-1">
                          <Coins className="w-2.5 h-2.5 text-[#0F9E9A]" />
                          {pkg.pointsCost} Poin
                        </span>
                      )}

                      {/* Category Badge (Prominent, Colorful Badge - No Dull Gray) */}
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border flex items-center gap-1 shadow-2xs ${
                          activePopularTab === 'CPNS'
                            ? 'bg-blue-50 text-blue-700 border-blue-200/90'
                            : activePopularTab === 'LPDP'
                            ? 'bg-purple-50 text-purple-700 border-purple-200/90'
                            : activePopularTab === 'UTBK'
                            ? 'bg-indigo-50 text-indigo-700 border-indigo-200/90'
                            : 'bg-teal-50 text-teal-700 border-teal-200/90'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            activePopularTab === 'CPNS'
                              ? 'bg-blue-500'
                              : activePopularTab === 'LPDP'
                              ? 'bg-purple-500'
                              : activePopularTab === 'UTBK'
                              ? 'bg-indigo-500'
                              : 'bg-teal-500'
                          }`}
                        />
                        {activePopularTab}
                      </span>
                    </div>

                    {/* Test Title */}
                    <div>
                      <h3 
                        onClick={() => onNavigate('public-package-detail', pkg.id)}
                        className="text-[12.5px] font-bold text-slate-800 group-hover:text-[#0F9E9A] transition-colors duration-200 line-clamp-2 leading-tight cursor-pointer"
                        title={pkg.title}
                      >
                        {pkg.title}
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-snug">
                        {pkg.description}
                      </p>
                    </div>

                    {/* Compact Specs Pill (Questions & Duration) */}
                    <div className="flex items-center justify-between bg-slate-50/90 rounded-lg px-2 py-1.5 border border-slate-100 text-[10.5px] text-slate-600 font-medium">
                      <div className="flex items-center gap-1">
                        <FileText className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="font-bold text-slate-700">{pkg.totalQuestions}</span>
                        <span className="text-[10px] text-slate-500">Soal</span>
                      </div>
                      <span className="text-slate-300">|</span>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="font-bold text-slate-700">{pkg.durationMinutes}</span>
                        <span className="text-[10px] text-slate-500">Mnt</span>
                      </div>
                    </div>

                    {/* Mini Subtest / Section Tags */}
                    {pkg.sections && pkg.sections.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {pkg.sections.slice(0, 2).map((sec) => (
                          <span
                            key={sec.id}
                            className="text-[9.5px] font-medium bg-slate-100/70 text-slate-600 px-1.5 py-0.5 rounded border border-slate-200/50 truncate max-w-[110px]"
                            title={sec.name}
                          >
                            {sec.name.replace(/\(.*?\)/g, '').trim()}
                          </span>
                        ))}
                        {pkg.sections.length > 2 && (
                          <span className="text-[9.5px] text-slate-400 self-center font-medium">
                            +{pkg.sections.length - 2}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Clean Action Button */}
                  <div className="pt-2.5 mt-2.5 border-t border-slate-100/90 flex items-center justify-between gap-1.5">
                    <button
                      onClick={() => onNavigate('public-package-detail', pkg.id)}
                      className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 transition-colors duration-200 cursor-pointer"
                    >
                      Detail
                    </button>

                    {isUpcoming ? (
                      <button
                        onClick={() => onNavigate('public-package-detail', pkg.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 hover:-translate-y-0.5 active:translate-y-0 text-slate-700 text-[11px] font-bold transition-all duration-200 cursor-pointer"
                      >
                        Pratinjau
                      </button>
                    ) : isFree ? (
                      <button
                        onClick={() => onNavigate(`ujian-${pkg.id}`)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#0F9E9A] hover:bg-[#0C807D] text-white text-[11px] font-bold transition-all duration-200 flex items-center gap-1 shadow-2xs hover:shadow-xs hover:-translate-y-0.5 active:translate-y-0 cursor-pointer group-hover:bg-[#0C807D]"
                      >
                        <span>Mulai</span>
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform duration-200" />
                      </button>
                    ) : (
                      <button
                        onClick={() => onNavigate('public-package-detail', pkg.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#0F9E9A] hover:bg-[#0C807D] text-white text-[11px] font-bold transition-all duration-200 flex items-center gap-1 shadow-2xs hover:shadow-xs hover:-translate-y-0.5 active:translate-y-0 cursor-pointer group-hover:bg-[#0C807D]"
                      >
                        <span>Buka</span>
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform duration-200" />
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        ) : (
          <div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200 p-6">
            <BookOpen className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <h4 className="text-sm font-bold text-slate-700">Belum ada paket ujian untuk kategori ini</h4>
            <p className="text-xs text-slate-500 mt-1">Paket tryout sedang disiapkan oleh tim kurator soal kami.</p>
          </div>
        )}
      </section>

      {/* 4. PAKET POIN (Pilihan Top Up Poin Fleksibel & Terjangkau) */}
      <section className="w-full px-4 sm:px-6 lg:px-8">
        {/* Header Paket Poin */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, ease: EASE_PREMIUM }}
          className="flex items-center justify-between gap-3 mb-6 pb-3 border-b border-slate-200/70"
        >
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#0F9E9A] to-[#38C6C1] text-white flex items-center justify-center shadow-xs shrink-0">
                <Coins className="w-4.5 h-4.5" />
              </div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-slate-800 tracking-tight">
                  Paket Poin Ujian
                </h2>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-100/90 px-2 py-0.5 rounded-full border border-emerald-200/60">
                  Hemat & Fleksibel
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* 5-Column Grid Paket Poin */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {state.topUpPlans.map((plan, index) => {
            const isPopular = plan.isPopular;
            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: index * 0.07, ease: EASE_PREMIUM }}
                className={`relative rounded-2xl bg-white border p-4.5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-[3px] ${
                  isPopular
                    ? 'border-[#0F9E9A] shadow-md shadow-[#0F9E9A]/10 ring-2 ring-[#0F9E9A]/30 hover:ring-[#0F9E9A]/50 hover:shadow-lg'
                    : 'border-slate-200/80 hover:border-[#73BDB2] hover:shadow-lg hover:shadow-slate-100'
                }`}
              >
                {/* Popular Pill (Static clean badge, no pulse or bounce) */}
                {isPopular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="px-3 py-0.5 rounded-full bg-gradient-to-r from-[#0F9E9A] to-[#0A7370] text-white text-[10px] font-black uppercase tracking-wider shadow-sm flex items-center gap-1">
                      <Sparkles className="w-2.5 h-2.5" />
                      Terfavorit
                    </span>
                  </div>
                )}

                <div>
                  {/* Top Header inside card */}
                  <div className="flex items-center justify-between gap-1 mb-2">
                    <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                      {plan.name}
                    </span>
                    {plan.badge && (
                      <span className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded ${
                        isPopular
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {plan.badge}
                      </span>
                    )}
                  </div>

                  {/* Price */}
                  <div className="mb-3.5">
                    <div className="text-xl sm:text-[22px] font-black text-slate-900 tracking-tight">
                      Rp{plan.rupiahPrice.toLocaleString('id-ID')}
                    </div>
                    <span className="text-[10px] text-slate-400 font-medium">Pembayaran sekali, tanpa masa kedaluwarsa</span>
                  </div>

                  {/* Points Box Display */}
                  <div className={`p-3 rounded-xl border text-center mb-3 ${
                    isPopular 
                      ? 'bg-gradient-to-b from-[#E5F5ED]/70 to-[#E5F5ED]/30 border-[#A8DDD5]' 
                      : 'bg-slate-50/80 border-slate-100'
                  }`}>
                    <div className="flex items-center justify-center gap-1.5">
                      <Coins className={`w-5 h-5 ${isPopular ? 'text-[#0F9E9A]' : 'text-slate-600'}`} />
                      <span data-count className="text-2xl font-black text-slate-800 font-mono tabular-nums">
                        {plan.totalPoints}
                      </span>
                      <span className="text-xs font-bold text-slate-600">Poin</span>
                    </div>

                    {plan.bonusPoints > 0 ? (
                      <div className="mt-1 text-[10.5px] font-bold text-emerald-700 bg-emerald-100/70 rounded-md py-0.5 px-1.5 inline-block">
                        +{plan.bonusPoints} Poin Bonus Gratis
                      </div>
                    ) : (
                      <div className="mt-1 text-[10.5px] font-medium text-slate-400">
                        {plan.basePoints} Poin Reguler
                      </div>
                    )}
                  </div>

                  {/* Feature benefits */}
                  <ul className="space-y-1.5 text-[11px] text-slate-600 mb-4">
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Dapat digunakan untuk membuka paket tryout premium</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Pembahasan tuntas & kunci jawaban</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Ranking & perankingan nasional</span>
                    </li>
                  </ul>
                </div>

                {/* Buy Button with subtle micro-interaction */}
                <button
                  onClick={() => {
                    if (signedIn) {
                      onNavigate('member-topup');
                    } else {
                      onOpenAuth('register', 'member-topup');
                    }
                  }}
                  className={`w-full py-2 px-3 rounded-xl text-[11.5px] font-bold transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs hover:shadow-xs hover:-translate-y-0.5 active:translate-y-0 ${
                    isPopular
                      ? 'bg-[#0F9E9A] hover:bg-[#0C807D] text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                  }`}
                >
                  <span>Beli Sekarang</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            );
          })}
        </div>

        {/* Ketentuan & Kebijakan Poin (Single simple fade-in for entire container) */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.55, ease: EASE_PREMIUM }}
          className="mt-5 sm:mt-6 p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-4"
        >
          <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
            <div className="w-6 h-6 rounded-lg bg-emerald-100/80 text-emerald-800 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">
              Ketentuan & Kebijakan Poin
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 text-xs text-slate-600 leading-relaxed">
            <div className="space-y-3">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#0F9E9A] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-800">Masa Berlaku Selamanya:</strong> Poin yang sudah Anda beli tidak memiliki batas waktu kedaluwarsa dan dapat digunakan kapan saja.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#0F9E9A] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-800">Internal Platform:</strong> Poin hanya berlaku untuk pembelian akses paket tryout di SimulasiTest dan tidak dapat ditransfer antar akun.
                </span>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#0F9E9A] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-800">Tidak Dapat Diuangkan:</strong> Poin tidak dapat ditarik kembali (cash out) menjadi mata uang rupiah.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#0F9E9A] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-800">Ledger Transparan:</strong> Setiap penambahan, pemakaian, dan bonus poin tercatat secara permanen di riwayat mutasi akun Anda.
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* 5. FINAL CALL TO ACTION (Siap Mengukur Kemampuan Ujian Anda?) */}
      <section className="w-full px-4 sm:px-6 lg:px-8">
        <div data-cta className="p-6 sm:p-8 rounded-2xl bg-[#0F9E9A] text-white text-center space-y-6 relative overflow-hidden shadow-lg">
          <div className="max-w-2xl mx-auto space-y-4">
            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55, ease: EASE_PREMIUM }}
              className="text-lg sm:text-xl lg:text-2xl font-bold tracking-tight leading-tight"
            >
              Siap Mengukur Kemampuan Ujian Anda?
            </motion.h2>
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55, delay: 0.15, ease: EASE_PREMIUM }}
              className="text-white/90 text-sm sm:text-base leading-relaxed"
            >
              Mulai latihan dengan Mini Tryout Gratis 10 butir soal bertimer sekarang, atau jelajahi ratusan bank soal terupdate.
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.28, ease: EASE_PREMIUM }}
            className="flex flex-wrap items-center justify-center gap-4 pt-2"
          >
            <button
              onClick={() => onNavigate('public-free-tryout')}
              className="px-4.5 py-2.5 rounded-xl bg-white hover:bg-[#F8FAF9] text-[#0F9E9A] font-extrabold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
            >
              Coba Tryout Gratis Sekarang
            </button>
            <button
              onClick={() => signedIn ? onNavigate(currentUser.role === 'member' ? 'member-dashboard' : 'admin-dashboard') : onOpenAuth('register')}
              className="px-4.5 py-2.5 rounded-xl bg-[#0C807D] hover:bg-[#095C5A] text-white font-bold text-xs sm:text-sm border border-white/20 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
            >
              {signedIn ? 'Buka Dashboard Saya' : 'Daftar & Klaim 35 Poin'}
            </button>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

function AwardIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="6"/>
      <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>
    </svg>
  );
}
