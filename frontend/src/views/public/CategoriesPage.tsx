import React from 'react';
import { motion } from 'motion/react';
import { toast } from '../../services/toast';
import { appStore } from '../../services/store';
import { CategoryId } from '../../types';
import { categoryLook } from '../../components/public/categoryLook';
import { ArrowRight, ChevronRight, Clock, Coins, FileText } from 'lucide-react';

const EASE_PREMIUM = [0.22, 1, 0.36, 1] as const;

const reveal = (index = 0) => ({
  initial: { opacity: 0, y: 14 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.1 },
  transition: { duration: 0.45, delay: Math.min(index * 0.06, 0.3), ease: EASE_PREMIUM },
});

/** Published packages a visitor can open: a live package without questions cannot be taken. */
const offered = (categoryId: string) =>
  appStore.getState().packages
    .filter(p => p.categoryId === categoryId && p.isPublished && (p.isUpcoming || p.totalQuestions > 0))
    .sort((x, y) => Number(y.isFree) - Number(x.isFree));

interface CategoriesPageProps {
  onNavigate: (view: string, param?: string) => void;
}

export const CategoriesPage: React.FC<CategoriesPageProps> = ({ onNavigate }) => {
  // Categories that are not open yet go last
  const categories = [...appStore.getState().categories].sort((x, y) => Number(y.available) - Number(x.available));

  return (
    <div className="w-full pb-8 sm:pb-10">
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0F9E9A] via-[#0E8F8B] to-[#096B68] text-white px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="absolute -top-24 right-1/4 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: EASE_PREMIUM }} className="relative max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-balance">Kategori Simulasi Ujian & Sertifikasi</h1>
          <p className="text-sm sm:text-base text-[#E6F7F6] mt-2 leading-relaxed">
            Pilih sesuai target Anda. Setiap kategori disusun mengacu pada kisi-kisi resmi.
          </p>
        </motion.div>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6">
        {categories.map((cat, index) => {
          const look = categoryLook(cat.id);
          const count = offered(cat.id).length;
          return (
            <motion.button
              type="button"
              key={cat.id}
              {...reveal(index)}
              onClick={() => {
                if (cat.available) onNavigate(`public-category-${cat.id}`);
                else toast.info('Kategori ini sedang dipersiapkan oleh tim reviewer kami.');
              }}
              className={`group text-left flex flex-col rounded-2xl bg-white border border-[#E3ECE7] overflow-hidden cursor-pointer transition-[border-color,box-shadow] duration-200 hover:border-[#73BDB2] hover:shadow-lg ${cat.available ? '' : 'opacity-75'}`}
            >
              <div className={`w-full flex items-center gap-3 px-4 py-3 bg-gradient-to-br text-white ${look.band}`}>
                <span className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                  <look.icon className="w-5 h-5" />
                </span>
                <h2 className="text-sm sm:text-base font-extrabold leading-snug flex-1">{cat.name}</h2>
                <span className="px-2.5 py-1 rounded-full bg-white text-[#304B47] text-[11px] font-extrabold whitespace-nowrap">
                  {cat.available ? `${count} Paket` : 'Segera'}
                </span>
              </div>

              <div className="p-4 flex flex-col gap-3 flex-1 w-full">
                <p className="text-xs sm:text-[13px] text-[#687D78] leading-relaxed line-clamp-2">{cat.description}</p>
                <ul className="flex flex-wrap gap-1.5">
                  {cat.subcategories.map((sub) => (
                    <li key={sub} className="text-[11px] font-semibold text-[#304B47] bg-[#F8FAF9] border border-[#E3ECE7] px-2 py-1 rounded-lg">
                      {sub}
                    </li>
                  ))}
                </ul>
                <span className="mt-auto pt-3 border-t border-[#E3ECE7] flex items-center justify-between text-xs font-bold text-[#0F9E9A]">
                  {cat.available ? 'Buka Paket Ujian' : 'Segera Hadir'}
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
                </span>
              </div>
            </motion.button>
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
  const packages = offered(categoryId);
  const look = categoryLook(category.id);

  return (
    <div className="w-full pb-8 sm:pb-10">
      <section className={`relative overflow-hidden bg-gradient-to-br text-white px-4 sm:px-6 lg:px-8 py-5 sm:py-7 ${look.band}`}>
        <look.icon className="absolute -right-4 -bottom-6 w-36 h-36 sm:w-48 sm:h-48 opacity-10 pointer-events-none" />
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: EASE_PREMIUM }} className="relative">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-white/80 mb-2.5">
            <button onClick={() => onNavigate('public-home')} className="hover:text-white cursor-pointer">Beranda</button>
            <ChevronRight className="w-3.5 h-3.5" />
            <button onClick={() => onNavigate('public-categories')} className="hover:text-white cursor-pointer">Kategori Ujian</button>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-bold text-white">{category.name}</span>
          </nav>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">{category.name}</h1>
          <p className="text-sm text-white/90 max-w-2xl mt-1.5 leading-relaxed">{category.description}</p>
          <ul className="flex flex-wrap gap-1.5 mt-3">
            {category.subcategories.map((sub) => (
              <li key={sub} className="text-[11px] sm:text-xs font-semibold bg-white/15 border border-white/25 px-2.5 py-1 rounded-lg">{sub}</li>
            ))}
          </ul>
        </motion.div>
      </section>

      <div className="px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 mb-3.5">
          <h2 className="text-base sm:text-lg font-extrabold text-[#304B47]">Daftar Paket Tryout ({packages.length})</h2>
          <span className="text-xs text-[#687D78]">Seluruh paket dilengkapi pembahasan dan analisis skor</span>
        </div>

        {packages.length === 0 ? (
          <div className="p-8 text-center rounded-2xl bg-white border border-dashed border-[#E3ECE7] space-y-1.5">
            <p className="text-sm font-bold text-[#304B47]">Paket Sedang Dalam Tahap Kurasi</p>
            <p className="text-xs text-[#687D78]">Belum ada paket aktif di kategori ini. Silakan kembali lagi nanti.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {packages.map((pkg, index) => (
              <motion.div
                key={pkg.id}
                {...reveal(index)}
                className="bg-white rounded-2xl border border-[#E3ECE7] hover:border-[#73BDB2] hover:shadow-lg transition-[border-color,box-shadow] duration-200 p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-[11px] font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 ${pkg.isFree ? 'bg-[#0F9E9A] text-white' : 'bg-[#FFF1C9] text-[#8A5A12]'}`}>
                      {!pkg.isFree && <Coins className="w-3 h-3" />}
                      {pkg.isFree ? 'Gratis' : `${pkg.pointsCost} Poin`}
                    </span>
                    <div className="flex items-center gap-3 text-xs text-[#687D78]">
                      <span className="flex items-center gap-1"><FileText className="w-3.5 h-3.5" /> {pkg.totalQuestions} Soal</span>
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {pkg.durationMinutes} Menit</span>
                    </div>
                  </div>
                  <h3 className="text-sm font-bold text-[#304B47] leading-snug">{pkg.title}</h3>
                  <p className="text-xs text-[#687D78] line-clamp-2 leading-relaxed">{pkg.description}</p>
                  <p className="text-[11px] text-[#687D78]">
                    Akses {pkg.accessDays} hari · {pkg.maxAttempts}x percobaan{pkg.reviewerName ? ` · ${pkg.reviewerName}` : ''}
                  </p>
                </div>
                <button
                  onClick={() => onNavigate('public-package-detail', pkg.id)}
                  className="w-full py-2.5 rounded-xl bg-[#0F9E9A] hover:bg-[#0C807D] text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>{pkg.isFree ? 'Mulai Tryout Gratis' : 'Detail & Beli Akses'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
