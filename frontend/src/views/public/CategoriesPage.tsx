import React from 'react';
import { toast } from '../../services/toast';
import { appStore } from '../../services/store';
import { CategoryId } from '../../types';
import { 
  Building2, 
  GraduationCap, 
  Award, 
  Briefcase, 
  Languages, 
  Stethoscope, 
  ArrowRight, 
  FileText, 
  Clock, 
  Coins, 
  CheckCircle2,
  ChevronRight,
  BookOpen
} from 'lucide-react';

interface CategoriesPageProps {
  onNavigate: (view: string, param?: string) => void;
}

export const CategoriesPage: React.FC<CategoriesPageProps> = ({ onNavigate }) => {
  const state = appStore.getState();
  const categories = state.categories;

  const getCategoryIcon = (id: CategoryId) => {
    switch (id) {
      case 'asn': return <Building2 className="w-6 h-6 text-[#0F9E9A]" />;
      case 'kampus': return <GraduationCap className="w-6 h-6 text-[#2B6CB0]" />;
      case 'beasiswa': return <Award className="w-6 h-6 text-[#6B46C1]" />;
      case 'kerja': return <Briefcase className="w-6 h-6 text-[#DD6B20]" />;
      case 'bahasa': return <Languages className="w-6 h-6 text-[#B7791F]" />;
      case 'profesi': return <Stethoscope className="w-6 h-6 text-[#B83280]" />;
      default: return <BookOpen className="w-6 h-6 text-[#0F9E9A]" />;
    }
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-7">
      {/* Header */}
      <div className="max-w-2xl space-y-1.5">
        <div className="inline-flex items-center gap-2 text-xs font-bold text-[#0F9E9A] uppercase tracking-wider">
          <span>Katalog Asesmen CBT</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#304B47] tracking-tight">
          Kategori Simulasi Ujian & Sertifikasi
        </h1>
        <p className="text-sm sm:text-base text-[#687D78] leading-relaxed">
          Temukan paket simulasi tryout yang sesuai dengan jenjang karir dan target kelulusan akademik Anda. Setiap kategori disusun mengacu pada kisi-kisi resmi.
        </p>
      </div>

      {/* Grid of Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4.5">
        {categories.map((cat) => {
          const packages = state.packages.filter(p => p.categoryId === cat.id && p.isPublished);
          return (
            <div
              key={cat.id}
              style={{ backgroundColor: cat.pastelBg }}
              className="p-4.5 rounded-2xl border border-[#E3ECE7] hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-white shadow-xs flex items-center justify-center">
                    {getCategoryIcon(cat.id)}
                  </div>
                  {cat.available ? (
                    <span className="text-xs font-bold text-[#304B47] bg-white/90 px-3 py-1 rounded-full border border-black/5">
                      {packages.length} Paket Aktif
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-[#B7791F] bg-[#FFF1C9] px-3 py-1 rounded-full border border-[#FEEBC8]">
                      Segera Hadir
                    </span>
                  )}
                </div>

                <div>
                  <h2 className="text-base font-bold text-[#304B47]">{cat.name}</h2>
                  <p className="text-xs font-semibold text-[#687D78] mt-1">{cat.tagline}</p>
                </div>

                <p className="text-xs text-[#687D78] leading-relaxed">
                  {cat.description}
                </p>

                <div className="pt-2">
                  <p className="text-[11px] font-bold text-[#304B47] uppercase tracking-wider mb-2">Subkategori Materi:</p>
                  <ul className="space-y-1.5">
                    {cat.subcategories.map((sub, sIdx) => (
                      <li key={sIdx} className="text-xs text-[#304B47] flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#0F9E9A] shrink-0" />
                        <span className="truncate">{sub}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-3.5 mt-3.5 border-t border-black/5">
                <button
                  onClick={() => {
                    if (cat.available) {
                      onNavigate(`public-category-${cat.id}`);
                    } else {
                      toast.info('Kategori ini sedang dipersiapkan oleh tim reviewer kami.');
                    }
                  }}
                  className="w-full py-2 rounded-lg bg-white hover:bg-[#F8FAF9] text-[#304B47] font-bold text-xs border border-black/10 transition-colors flex items-center justify-center gap-1.5 shadow-xs min-h-[36px]"
                >
                  <span>{cat.available ? 'Buka Paket Ujian' : 'Segera Hadir'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface CategoryDetailPageProps {
  categoryId: CategoryId;
  onNavigate: (view: string, param?: string) => void;
}

export const CategoryDetailPage: React.FC<CategoryDetailPageProps> = ({ categoryId, onNavigate }) => {
  const state = appStore.getState();
  const category = state.categories.find(c => c.id === categoryId) || state.categories[0];
  const packages = state.packages.filter(p => p.categoryId === categoryId && p.isPublished);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-[#687D78]">
        <button onClick={() => onNavigate('public-home')} className="hover:text-[#0F9E9A]">Beranda</button>
        <ChevronRight className="w-3.5 h-3.5" />
        <button onClick={() => onNavigate('public-categories')} className="hover:text-[#0F9E9A]">Kategori Ujian</button>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-bold text-[#304B47]">{category.name}</span>
      </div>

      {/* Hero Category Banner */}
      <div 
        style={{ backgroundColor: category.pastelBg }}
        className="p-5 sm:p-6 rounded-2xl border border-[#E3ECE7] space-y-2.5"
      >
        <span className="text-xs font-bold text-[#0F9E9A] bg-white/80 px-3 py-1 rounded-full border border-black/5 inline-block">
          Kategori Seleksi
        </span>
        <h1 className="text-xl sm:text-2xl font-bold text-[#304B47] tracking-tight">
          {category.name}
        </h1>
        <p className="text-sm sm:text-base text-[#687D78] max-w-2xl leading-relaxed">
          {category.description}
        </p>

        <div className="pt-2 flex flex-wrap gap-2">
          {category.subcategories.map((sub, idx) => (
            <span key={idx} className="text-xs bg-white text-[#304B47] font-semibold px-3 py-1.5 rounded-xl border border-black/5 shadow-2xs">
              {sub}
            </span>
          ))}
        </div>
      </div>

      {/* List of Packages */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#304B47]">
            Daftar Paket Tryout ({packages.length})
          </h2>
          <span className="text-xs text-[#687D78]">
            Seluruh paket dilengkapi pembahasan dan analisis skor resmi
          </span>
        </div>

        {packages.length === 0 ? (
          <div className="p-12 text-center rounded-3xl bg-white border border-[#E3ECE7] space-y-3">
            <p className="text-sm font-bold text-[#304B47]">Paket Sedang Dalam Tahap Kurasi</p>
            <p className="text-xs text-[#687D78]">Belum ada paket aktif di kategori ini. Silakan kembali lagi nanti.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4.5">
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className="bg-white rounded-2xl border border-[#E3ECE7] hover:border-[#73BDB2] hover:shadow-md transition-all p-4 sm:p-5 flex flex-col justify-between space-y-3"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                      pkg.isFree 
                        ? 'bg-[#E5F5ED] text-[#0F9E9A]' 
                        : 'bg-[#FFF1C9] text-[#B7791F]'
                    }`}>
                      {pkg.isFree ? 'Gratis 0 Poin' : `${pkg.pointsCost} Poin`}
                    </span>
                    <div className="flex items-center gap-2 text-xs text-[#687D78]">
                      <span className="flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5" /> {pkg.totalQuestions} Soal
                      </span>
                      <span>·</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {pkg.durationMinutes} Menit
                      </span>
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-[#304B47] leading-snug">
                    {pkg.title}
                  </h3>
                  <p className="text-xs text-[#687D78] line-clamp-2 leading-relaxed">
                    {pkg.description}
                  </p>

                  <div className="pt-2 border-t border-[#E3ECE7] text-[11px] text-[#687D78] space-y-1">
                    <p><span className="font-semibold text-[#304B47]">Masa Akses:</span> {pkg.accessDays} Hari · {pkg.maxAttempts}x Percobaan</p>
                    <p><span className="font-semibold text-[#304B47]">Reviewer:</span> {pkg.reviewerName}</p>
                  </div>
                </div>

                <div className="pt-3">
                  <button
                    onClick={() => onNavigate('public-package-detail', pkg.id)}
                    className="w-full py-2.5 rounded-xl bg-[#0F9E9A] hover:bg-[#0C807D] text-white font-bold text-xs transition-colors flex items-center justify-center gap-1 shadow-xs min-h-[44px]"
                  >
                    <span>{pkg.isFree ? 'Mulai Tryout Gratis' : 'Detail & Beli Akses'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
