import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { HeroExamDemo } from '../../components/public/HeroExamDemo';
import { appStore, isSignedIn } from '../../services/store';
import { InvitePhoto } from '../../components/public/InvitePhoto';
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
  Zap,
  ListChecks
} from 'lucide-react';

const EASE_PREMIUM = [0.22, 1, 0.36, 1] as const;

const HOW_IT_WORKS = [
  { title: 'Pilih Tryout', description: 'Coba tryout gratis tanpa daftar, atau daftar untuk dapat 35 poin dan buka paket lain.' },
  { title: 'Kerjakan', description: 'Jawab soal dengan timer seperti ujian CAT, dan tandai yang masih ragu.' },
  { title: 'Lihat Hasil & Pembahasan', description: 'Skor keluar begitu selesai, lengkap dengan kunci jawaban dan pembahasan.' },
];

// Tab order follows the headline; a tab with no packages is not shown
const TAB_FILTERS = {
  CPNS: { categoryId: 'asn', tags: ['cpns', 'skd', 'asn'], titles: ['cpns'] },
  UTBK: { categoryId: 'kampus', tags: ['utbk', 'snbt', 'kampus'], titles: ['utbk', 'ugm'] },
  LPDP: { categoryId: 'beasiswa', tags: ['lpdp', 'beasiswa'], titles: ['lpdp'] },
  TOEFL: { categoryId: 'bahasa', tags: ['toefl', 'ielts', 'bahasa'], titles: ['toefl'] },
};
type PackageTab = keyof typeof TAB_FILTERS;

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
  // Categories that are not open yet go last
  const categories = [...(state.categories || [])].sort((x, y) => Number(y.available) - Number(x.available));
  const [selectedTab, setActivePopularTab] = useState<PackageTab>('CPNS');
  // A live package without questions cannot be taken, so it is not offered here
  const packages = (state.packages || []).filter(p => p.isUpcoming || p.totalQuestions > 0);

  const packagesFor = (tab: PackageTab) => {
    const { categoryId, tags, titles } = TAB_FILTERS[tab];
    return packages
      .filter(p =>
        p.categoryId === categoryId ||
        p.tags?.some(t => tags.some(tag => t.toLowerCase().includes(tag))) ||
        titles.some(word => p.title.toLowerCase().includes(word)))
      .sort((x, y) => Number(y.isFree || y.pointsCost === 0) - Number(x.isFree || x.pointsCost === 0));
  };

  const tabs = (Object.keys(TAB_FILTERS) as PackageTab[]).filter(tab => packagesFor(tab).length > 0);
  const activePopularTab = tabs.includes(selectedTab) ? selectedTab : tabs[0] ?? 'CPNS';
  const displayedPackages = packagesFor(activePopularTab);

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
    <div ref={rootRef} className="space-y-6 sm:space-y-8 w-full">
      <ScrollProgress />

      {/* 1. HERO SECTION: one message, one main action, a readable product shot */}
      <section data-hero className="relative overflow-hidden pt-20 pb-10 sm:pt-24 sm:pb-12 lg:pt-28 lg:pb-16 bg-gradient-to-br from-[#0F9E9A] via-[#0E8F8B] to-[#096B68] text-white">
        <div data-hero-glow className="absolute top-0 right-1/4 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none -translate-y-1/2" />
        <div data-hero-glow className="absolute bottom-0 left-0 w-80 h-80 bg-[#38C6C1]/20 rounded-full blur-2xl pointer-events-none translate-y-1/3" />

        <div className="w-full px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center">
            <div data-hero-copy className="space-y-5 max-w-xl">
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.05, ease: EASE_PREMIUM }}
                className="text-[28px] sm:text-4xl lg:text-[44px] font-extrabold tracking-tight leading-[1.15] text-balance"
              >
                Tryout CPNS, UTBK & LPDP dengan Simulasi CAT{' '}
                <span className="relative inline-block text-[#FFF1C9]">
                  seperti Ujian Asli
                  <DrawnUnderline />
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.15, ease: EASE_PREMIUM }}
                className="text-sm sm:text-base text-[#E6F7F6] leading-relaxed"
              >
                Latihan bertimer, pembahasan di setiap soal, dan skor langsung keluar begitu selesai.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.25, ease: EASE_PREMIUM }}
                className="pt-1 space-y-3"
              >
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  <button
                    onClick={() => onNavigate('public-free-tryout')}
                    className="px-6 py-3 rounded-xl bg-white hover:bg-[#F8FAF9] text-[#0F9E9A] font-extrabold text-sm sm:text-base shadow-lg hover:shadow-xl transition-all duration-200 flex items-center gap-2 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                  >
                    <span>Coba Tryout Gratis</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => onNavigate('public-keunggulan')}
                    className="max-[379px]:hidden text-sm font-bold text-white/90 hover:text-white underline-offset-4 hover:underline cursor-pointer"
                  >
                    Lihat keunggulan
                  </button>
                </div>
                {!signedIn && (
                  <p className="text-xs sm:text-sm text-[#FFF1C9] font-semibold">
                    Gratis daftar, langsung dapat 35 poin.
                  </p>
                )}
              </motion.div>
            </div>

            {/* Animated exam preview with the three selling points floating around it */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease: EASE_PREMIUM }}
              className="relative mx-auto w-full max-w-md sm:max-w-lg lg:max-w-none lg:pl-6"
            >
              <div className="absolute -inset-4 bg-white/15 rounded-[2rem] blur-2xl -z-10" />
              <HeroExamDemo />

              <HeroChip className="-top-4 left-2 sm:-left-4" delay={0.5} icon={<Clock className="w-4 h-4" />}>
                Timer seperti CAT
              </HeroChip>
              <HeroChip className="-bottom-6 right-2 sm:right-8" delay={0.65} icon={<CheckCircle2 className="w-4 h-4" />}>
                Pembahasan lengkap
              </HeroChip>
              <HeroChip className="-bottom-6 left-2 sm:left-8" delay={0.8} icon={<Zap className="w-4 h-4" />}>
                Hasil instan
              </HeroChip>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CARA KERJA */}
      <section className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-8 h-8 rounded-xl bg-[#E6F7F6] text-[#0F9E9A] flex items-center justify-center border border-[#0F9E9A]/20 shadow-2xs">
            <ListChecks className="w-4.5 h-4.5" />
          </div>
          <h2 className="text-base sm:text-lg font-extrabold text-[#304B47] tracking-tight">
            Cara Kerja
          </h2>
        </div>
        <ol className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-3.5">
          {HOW_IT_WORKS.map((step, index) => (
            <motion.li
              key={step.title}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: index * 0.07, ease: EASE_PREMIUM }}
              className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs"
            >
              <span className="w-8 h-8 rounded-xl bg-[#E6F7F6] text-[#0F9E9A] font-black text-sm flex items-center justify-center shrink-0">
                {index + 1}
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-800">{step.title}</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{step.description}</p>
              </div>
            </motion.li>
          ))}
        </ol>
      </section>

      {/* 2. ENAM KATEGORI UJIAN (Pastel Cards) */}
      <section className="w-full px-4 sm:px-6 lg:px-8">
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
                Paket Pilihan
              </h2>
            </div>
          </div>

          {/* Aesthetic Modern Segmented Tabs - Positioned right below the title on the left */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/70 shadow-2xs overflow-x-auto no-scrollbar max-w-full">
            {tabs.map((tab) => {
              const isActive = activePopularTab === tab;
              const count = packagesFor(tab).length;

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
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {state.topUpPlans.map((plan, index) => {
            const isPopular = plan.isPopular;
            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: index * 0.07, ease: EASE_PREMIUM }}
                className={`relative rounded-2xl bg-white border p-3 sm:p-4.5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-[3px] ${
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
                      Rekomendasi
                    </span>
                  </div>
                )}

                <div>
                  {/* Top Header inside card */}
                  <div className="flex flex-wrap items-center justify-between gap-1 mb-2">
                    <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                      {plan.name}
                    </span>
                    {plan.badge && !isPopular && (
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
                  <strong className="text-slate-800">Internal Platform:</strong> Poin hanya berlaku untuk pembelian akses paket tryout di ZonaTest.id dan tidak dapat ditransfer antar akun.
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

      {/* 5. FINAL CALL TO ACTION: fills the screen below the navbar, with a photo inviting the visitor */}
      <section data-cta className="relative w-full min-h-[calc(100svh-3.5rem)] flex overflow-hidden bg-gradient-to-br from-[#0F9E9A] via-[#0E8F8B] to-[#096B68] text-white">
        <div aria-hidden="true" className="pointer-events-none absolute -top-32 -right-24 w-[28rem] h-[28rem] rounded-full bg-white/10 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-24 w-[32rem] h-[32rem] rounded-full bg-[#F7B538]/15 blur-3xl" />

        <div className="relative w-full max-w-7xl mx-auto flex flex-col lg:grid lg:grid-cols-2 lg:gap-10 px-4 sm:px-6 lg:px-8 pt-7 sm:pt-14 lg:pt-8">
          <div className="flex flex-col justify-center items-center lg:items-start text-center lg:text-left gap-4 sm:gap-5 lg:order-2 lg:pb-8">
            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55, ease: EASE_PREMIUM }}
              className="text-3xl sm:text-5xl xl:text-6xl font-extrabold tracking-tight leading-[1.1] text-balance"
            >
              Siap Mengukur <span className="text-[#FFE08A]">Kemampuan Ujian</span> Anda?
            </motion.h2>
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55, delay: 0.15, ease: EASE_PREMIUM }}
              className="text-white/90 text-sm sm:text-lg leading-relaxed max-w-xl"
            >
              Mulai latihan dengan Mini Tryout Gratis 10 butir soal bertimer sekarang, atau pilih paket latihan sesuai target ujian Anda.
            </motion.p>

            <ul className="flex flex-wrap justify-center lg:justify-start gap-2 text-xs sm:text-[13px] font-semibold">
              {['10 soal gratis', 'Pengerjaan bertimer', 'Pembahasan setelah ujian'].map((item) => (
                <li key={item} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 border border-white/20">
                  <CheckCircle2 className="w-4 h-4 text-[#FFE08A] shrink-0" />
                  {item}
                </li>
              ))}
            </ul>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.28, ease: EASE_PREMIUM }}
              className="flex flex-col sm:flex-row w-full sm:w-auto gap-3 pt-1"
            >
              <button
                onClick={() => signedIn ? onNavigate(currentUser.role === 'member' ? 'member-dashboard' : 'admin-dashboard') : onOpenAuth('register')}
                className="px-7 py-3.5 rounded-2xl bg-white hover:bg-[#F8FAF9] text-[#0F9E9A] font-extrabold text-sm sm:text-base shadow-lg hover:shadow-xl transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
              >
                {signedIn ? 'Buka Dashboard Saya' : 'Daftar & Klaim 35 Poin'}
              </button>
              <button
                onClick={() => onNavigate('public-free-tryout')}
                className="px-7 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm sm:text-base border border-white/30 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
              >
                Coba Tryout Gratis
              </button>
            </motion.div>
          </div>

          {/* Sits on the bottom edge; the height limit keeps it on screen on short windows. */}
          <div className="flex-1 flex items-end justify-center pt-3 lg:order-1 lg:pt-0">
            <InvitePhoto signedIn={signedIn} className="w-full h-auto max-w-[min(24rem,40svh)] lg:max-w-[min(100%,calc(100svh-6rem))]" />
          </div>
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

function HeroChip({ className, delay, icon, children }: { className: string; delay: number; icon: React.ReactNode; children: React.ReactNode }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1, y: reduceMotion ? 0 : [0, -7, 0] }}
      transition={{ duration: 0.5, delay, ease: EASE_PREMIUM, y: { duration: 3.6, delay: delay * 2, repeat: Infinity, ease: 'easeInOut' } }}
      className={`absolute z-10 flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white text-[#304B47] text-[11px] sm:text-xs font-bold shadow-lg shadow-black/15 whitespace-nowrap ${className}`}
    >
      <span className="text-[#0F9E9A]">{icon}</span>
      {children}
    </motion.div>
  );
}

/** Brush-stroke underline that draws itself when the page opens. */
function DrawnUnderline() {
  const reduceMotion = useReducedMotion();
  const draw = (delay: number, duration: number) => ({
    initial: reduceMotion ? false as const : { pathLength: 0, opacity: 0 },
    animate: { pathLength: 1, opacity: 1 },
    transition: { pathLength: { duration, delay, ease: [0.65, 0, 0.35, 1] as const }, opacity: { duration: 0.01, delay } },
  });

  return (
    <span aria-hidden="true" className="pointer-events-none">
      <svg viewBox="0 0 300 24" preserveAspectRatio="none" fill="none" className="absolute left-0 -bottom-2 sm:-bottom-3 w-full h-3 sm:h-4 overflow-visible">
        <motion.path d="M4 14 C58 6 132 3 196 6 C236 8 270 9 296 5" stroke="#FFD95A" strokeWidth="6" strokeLinecap="round" {...draw(0.9, 0.9)} />
      </svg>
    </span>
  );
}
