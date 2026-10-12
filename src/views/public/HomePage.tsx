import React, { useState } from 'react';
import { appStore } from '../../services/store';
import { ImageWithFallback } from '../../components/common/ImageWithFallback';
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
  onOpenAuth: (tab: 'login' | 'register') => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, onOpenAuth }) => {
  const state = appStore.getState();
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
    <div className="space-y-10 pb-12 w-full">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-22 pb-12 sm:pt-24 lg:pt-26 lg:pb-14 bg-gradient-to-br from-[#0F9E9A] via-[#0E8F8B] to-[#096B68] text-white border-b border-[#096B68]/40">
        {/* Ambient Organic Gradient Accents */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none -translate-y-1/2" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#38C6C1]/20 rounded-full blur-2xl pointer-events-none translate-y-1/3" />
        <div className="absolute -top-12 -left-12 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />

        <div className="w-full px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Left Col: Headline & Value Prop */}
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-bold border border-white/25 backdrop-blur-xs shadow-xs">
                <Sparkles className="w-4 h-4 text-[#FFF1C9]" />
                <span>Platform Simulasi Ujian & Tryout CBT Terpadu</span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-white tracking-tight leading-snug text-balance drop-shadow-xs">
                Latihan Ujian Lebih Terarah, Persiapan Jadi Lebih Percaya Diri
              </h1>

              <p className="text-xs sm:text-sm text-[#E6F7F6] leading-relaxed max-w-lg font-normal">
                Tingkatkan peluang lolos seleksi CPNS, UTBK-SNBT, Kedinasan, LPDP, dan Rekrutmen BUMN dengan sistem simulasi bertimer, pembahasan analitis, dan deteksi materi lemah secara instan.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  onClick={() => onNavigate('public-free-tryout')}
                  className="px-4.5 py-2.5 rounded-xl bg-white hover:bg-[#F8FAF9] text-[#0F9E9A] font-extrabold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all flex items-center gap-1.5 min-h-[38px] hover:-translate-y-0.5 active:translate-y-0"
                >
                  <span>Coba Tryout Gratis</span>
                  <ArrowRight className="w-5 h-5 text-[#0F9E9A]" />
                </button>
                <button
                  onClick={() => onNavigate('public-keunggulan')}
                  className="px-4.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs sm:text-sm border border-white/30 backdrop-blur-xs transition-all min-h-[38px] hover:-translate-y-0.5 active:translate-y-0"
                >
                  Lihat Keunggulan
                </button>
              </div>

              {/* Key Trust Checkmarks */}
              <div className="pt-4 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs sm:text-sm text-[#E6F7F6] font-medium border-t border-white/20">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#FFF1C9] shrink-0" />
                  <span>Sistem CAT Resmi</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#FFF1C9] shrink-0" />
                  <span>Pembahasan Tuntas</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#FFF1C9] shrink-0" />
                  <span>Sistem Poin Adil</span>
                </div>
              </div>
            </div>

            {/* Right Col: Big Realistic Student Photo + Illustrated Score Card */}
            <div className="lg:col-span-6 relative">
              <div className="relative mx-auto w-full">
                {/* Decorative Glowing Backing Blob */}
                <div className="absolute -inset-3 bg-gradient-to-tr from-white/25 via-[#38C6C1]/30 to-white/10 rounded-3xl filter blur-md -z-10" />

                <div className="overflow-hidden rounded-3xl border-2 border-white/30 shadow-2xl bg-white aspect-[16/11] lg:aspect-[4/3] w-full min-h-[250px] sm:min-h-[290px]">
                  <ImageWithFallback
                    src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80"
                    alt="Peserta sedang mengerjakan simulasi ujian online dengan laptop di meja belajar yang nyaman"
                    fallbackCategory="asn"
                    fallbackText="Simulasi Ujian CBT di Laptop"
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Illustrated Floating Score Card (Data Demo) */}
                <div className="absolute -bottom-8 -left-4 sm:-left-8 bg-white p-3.5 rounded-xl shadow-xl border border-white max-w-[240px] sm:max-w-[270px] animate-fadeIn text-[#304B47]">
                  <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-[#E3ECE7]">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-lg bg-[#E5F5ED] text-[#0F9E9A] flex items-center justify-center font-bold text-sm">
                        ✓
                      </div>
                      <span className="text-xs sm:text-sm font-bold text-[#304B47]">Hasil Simulasi CAT</span>
                    </div>
                    <span className="text-[10px] sm:text-xs px-2 py-0.5 rounded-sm bg-[#FFF1C9] text-[#B7791F] font-bold">
                      Data Demo
                    </span>
                  </div>
                  <div className="space-y-2 text-xs sm:text-sm">
                    <div className="flex justify-between text-[#687D78]">
                      <span>Nilai Total SKD:</span>
                      <span className="font-extrabold text-[#0F9E9A] tabular-nums text-sm sm:text-base">412 / 550</span>
                    </div>
                    <div className="flex justify-between text-[#687D78]">
                      <span>Status Ambang:</span>
                      <span className="font-bold text-[#0F9E9A]">Lolos Passing Grade</span>
                    </div>
                    <div className="w-full bg-[#E5F5ED] h-2 rounded-full overflow-hidden mt-1.5">
                      <div className="bg-[#0F9E9A] h-full w-[78%]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ENAM KATEGORI UJIAN (Pastel Cards) */}
      <section className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="w-8 h-8 rounded-xl bg-[#E6F7F6] text-[#0F9E9A] flex items-center justify-center border border-[#0F9E9A]/20 shadow-2xs">
            <LayoutGrid className="w-4.5 h-4.5" />
          </div>
          <h2 className="text-base sm:text-lg font-extrabold text-[#304B47] tracking-tight">
            Kategori
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-3.5">
          {categories.map((cat) => {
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
              <button
                key={cat.id}
                onClick={() => onNavigate(`public-category-${cat.id}`)}
                className={`group relative overflow-hidden rounded-2xl border ${config.border} ${config.hoverBorder} ${config.hoverShadow} bg-white hover:bg-white p-3.5 sm:p-4 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between text-left h-full min-h-[172px] sm:min-h-[180px] cursor-pointer`}
              >
                {/* Subtle aesthetic gradient glow at corner */}
                <div className={`absolute -top-10 -right-10 w-24 h-24 rounded-full bg-gradient-to-br ${config.accentLight} blur-xl pointer-events-none group-hover:scale-125 transition-transform duration-500`} />

                {/* Top Row: Icon Container & Package Badge */}
                <div>
                  <div className="flex items-center justify-between mb-3.5">
                    <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl ${config.iconBg} ${config.iconColor} flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 group-hover:shadow-md transition-all duration-300`}>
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
                  <h3 className={`text-xs sm:text-[13px] font-bold text-slate-800 ${config.textHover} transition-colors leading-snug line-clamp-2`}>
                    {cat.name}
                  </h3>
                  <p className="text-[10.5px] text-slate-500 mt-1 line-clamp-2 font-normal leading-relaxed">
                    {cat.tagline}
                  </p>
                </div>

                {/* Bottom Action Indicator */}
                <div className="pt-2.5 mt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-semibold text-slate-600 group-hover:text-[#0F9E9A] w-full">
                  <span>{cat.available ? 'Buka Kategori' : 'Pratinjau'}</span>
                  <div className="w-5 h-5 rounded-full bg-slate-100 group-hover:bg-[#E6F7F6] group-hover:text-[#0F9E9A] flex items-center justify-center transition-colors">
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. POPULAR TEST (Modern, Simple, Sleek 5-Column Grid with Tab Filter) */}
      <section className="w-full px-4 sm:px-6 lg:px-8">
        {/* Header & Tab Filter Container */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5 mb-5 pb-3 border-b border-slate-200/70">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-400 text-white flex items-center justify-center shadow-xs">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-slate-800 tracking-tight">
                  Popular Test
                </h2>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-700 bg-amber-100/80 px-2 py-0.5 rounded-full">
                  Paling Diminati
                </span>
              </div>
              <p className="text-[11.5px] text-slate-500">
                Pilih paket latihan terfavorit dan uji kesiapan skor Anda sekarang
              </p>
            </div>
          </div>

          {/* Aesthetic Modern Segmented Tabs */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/70 shadow-2xs self-start md:self-auto overflow-x-auto no-scrollbar">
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
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-white text-[#0F9E9A] shadow-xs border border-slate-200/60 font-extrabold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                  }`}
                >
                  <span>{tab}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    isActive ? 'bg-[#E6F7F6] text-[#0F9E9A]' : 'bg-slate-200/80 text-slate-500'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 5-Column Grid Layout for Modern, Compact & Rich Test Cards */}
        {displayedPackages.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-3.5">
            {displayedPackages.map((pkg) => {
              const isFree = pkg.isFree || pkg.pointsCost === 0;
              const isUpcoming = pkg.isUpcoming || !pkg.isPublished;

              return (
                <div
                  key={pkg.id}
                  className="group bg-white rounded-xl border border-slate-200/80 hover:border-[#0F9E9A] shadow-2xs hover:shadow-md transition-all duration-200 p-3 flex flex-col justify-between hover:-translate-y-1 relative"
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

                      {/* Featured / Target tag */}
                      <span className="text-[9.5px] font-semibold text-slate-400 uppercase tracking-wider bg-slate-50 px-1.5 py-0.5 rounded border border-slate-200/60">
                        {activePopularTab}
                      </span>
                    </div>

                    {/* Test Title */}
                    <div>
                      <h3 
                        onClick={() => onNavigate('public-package-detail', pkg.id)}
                        className="text-[12.5px] font-bold text-slate-800 group-hover:text-[#0F9E9A] transition-colors line-clamp-2 leading-tight cursor-pointer"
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
                      className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                    >
                      Detail
                    </button>

                    {isUpcoming ? (
                      <button
                        onClick={() => onNavigate('public-package-detail', pkg.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold transition-all cursor-pointer"
                      >
                        Pratinjau
                      </button>
                    ) : isFree ? (
                      <button
                        onClick={() => onNavigate(`ujian-${pkg.id}`)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#0F9E9A] hover:bg-[#0C807D] text-white text-[11px] font-bold transition-all flex items-center gap-1 shadow-2xs hover:shadow-xs cursor-pointer group-hover:bg-[#0C807D]"
                      >
                        <span>Mulai</span>
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    ) : (
                      <button
                        onClick={() => onNavigate('public-package-detail', pkg.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#0F9E9A] hover:bg-[#0C807D] text-white text-[11px] font-bold transition-all flex items-center gap-1 shadow-2xs hover:shadow-xs cursor-pointer group-hover:bg-[#0C807D]"
                      >
                        <span>Buka</span>
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200 p-6">
            <BookOpen className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <h4 className="text-sm font-bold text-slate-700">Belum ada paket ujian untuk kategori ini</h4>
            <p className="text-xs text-slate-500 mt-1">Paket tryout sedang disiapkan oleh tim kurator soal kami.</p>
          </div>
        )}
      </section>

      {/* 4. FINAL CALL TO ACTION (Siap Mengukur Kemampuan Ujian Anda?) */}
      <section className="w-full px-4 sm:px-6 lg:px-8">
        <div className="p-6 sm:p-8 rounded-2xl bg-[#0F9E9A] text-white text-center space-y-6 relative overflow-hidden shadow-lg">
          <div className="max-w-2xl mx-auto space-y-4">
            <h2 className="text-lg sm:text-xl lg:text-2xl font-bold tracking-tight leading-tight">
              Siap Mengukur Kemampuan Ujian Anda?
            </h2>
            <p className="text-white/90 text-sm sm:text-base leading-relaxed">
              Mulai latihan dengan Mini Tryout Gratis 10 butir soal bertimer sekarang, atau jelajahi ratusan bank soal terupdate.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              onClick={() => onNavigate('public-free-tryout')}
              className="px-4.5 py-2.5 rounded-xl bg-white hover:bg-[#F8FAF9] text-[#0F9E9A] font-extrabold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all"
            >
              Coba Tryout Gratis Sekarang
            </button>
            <button
              onClick={() => onOpenAuth('register')}
              className="px-4.5 py-2.5 rounded-xl bg-[#0C807D] hover:bg-[#095C5A] text-white font-bold text-xs sm:text-sm border border-white/20 transition-all"
            >
              Daftar & Klaim 35 Poin
            </button>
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
