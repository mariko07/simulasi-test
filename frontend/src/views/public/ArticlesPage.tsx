import React, { useState } from 'react';
import { formatDate } from '../../services/dateFormat';
import { motion } from 'motion/react';
import { appStore } from '../../services/store';
import { ImageWithFallback } from '../../components/common/ImageWithFallback';
import { assetUrl } from '../../services/apiClient';
import { ScrollProgress } from '../../components/public/ScrollProgress';
import { useScrollEffects } from '../../hooks/useScrollEffects';
import { ChevronRight, ArrowRight } from 'lucide-react';

const EASE_PREMIUM = [0.22, 1, 0.36, 1] as const;
const FILTER_TAGS = ['CPNS 2026', 'UTBK 2026', 'LPDP', 'BUMN 2026', 'Mindset'];
const HERO = 'relative overflow-hidden bg-gradient-to-br from-[#0F9E9A] via-[#0E8F8B] to-[#096B68] text-white px-4 sm:px-6 lg:px-8';

const enter = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.55, ease: EASE_PREMIUM },
};

interface ArticlesPageProps {
  onNavigate: (view: string, param?: string) => void;
}

export const ArticlesPage: React.FC<ArticlesPageProps> = ({ onNavigate }) => {
  const rootRef = useScrollEffects<HTMLDivElement>();
  const state = appStore.getState();
  const [selectedTag, setSelectedTag] = useState<string>('Semua');

  const withTag = (tag: string) => state.articles.filter(a => a.tags.some(t => t.toLowerCase().includes(tag.toLowerCase())));
  // A filter that would show nothing is not offered
  const allTags = ['Semua', ...FILTER_TAGS.filter(tag => withTag(tag).length > 0)];
  const filteredArticles = selectedTag === 'Semua' ? state.articles : withTag(selectedTag);

  return (
    <div ref={rootRef} className="w-full pb-8 sm:pb-10">
      <ScrollProgress />

      <section className={`${HERO} py-6 sm:py-8`}>
        <div className="absolute -top-24 right-1/4 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <motion.div {...enter} className="relative max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-balance">Artikel, Tips & Wawasan Kelulusan</h1>
          <p className="text-sm sm:text-base text-[#E6F7F6] mt-2 leading-relaxed">Panduan dan strategi untuk mempersiapkan ujian Anda.</p>
        </motion.div>
      </section>

      <div className="px-4 sm:px-6 lg:px-8 pt-4 sm:pt-5">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag)}
              aria-pressed={selectedTag === tag}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                selectedTag === tag
                  ? 'bg-[#0F9E9A] text-white'
                  : 'bg-white text-[#687D78] hover:text-[#304B47] border border-[#E3ECE7]'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Phones: thumbnail beside the text, so more titles fit on one screen */}
        <div key={selectedTag} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mt-3.5">
          {filteredArticles.map((art, idx) => (
            <motion.button
              type="button"
              key={art.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: Math.min(idx * 0.06, 0.24), ease: EASE_PREMIUM }}
              onClick={() => onNavigate('public-article-detail', art.id)}
              className="group text-left flex sm:flex-col bg-white rounded-2xl border border-[#E3ECE7] hover:border-[#73BDB2] hover:shadow-lg transition-[border-color,box-shadow] duration-200 overflow-hidden cursor-pointer"
            >
              <div className="w-28 shrink-0 self-stretch sm:w-full sm:h-40 overflow-hidden bg-[#F8FAF9] relative">
                <ImageWithFallback
                  src={assetUrl(art.imageUrl)}
                  alt={art.title}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              <div className="p-3 sm:p-4 flex flex-col gap-1.5 sm:gap-2 flex-1 min-w-0 w-full">
                <div className="flex flex-wrap items-center gap-x-1.5 text-[11px] sm:text-xs text-[#687D78]">
                  <span className="font-bold text-[#0F9E9A]">{art.category}</span>
                  <span>· {art.readTimeMinutes} menit baca</span>
                </div>
                <h2 className="text-[13px] sm:text-[15px] font-bold text-[#304B47] leading-snug line-clamp-3 sm:line-clamp-2 group-hover:text-[#0F9E9A] transition-colors">
                  {art.title}
                </h2>
                <p className="hidden sm:block text-xs text-[#687D78] line-clamp-2 leading-relaxed">{art.summary}</p>
                <div className="mt-auto sm:pt-3 sm:border-t border-[#E3ECE7] flex items-center justify-between text-[11px] sm:text-xs">
                  <span className="text-[#687D78]">{formatDate(art.publishedAt)}</span>
                  <span className="hidden sm:flex items-center gap-1 font-bold text-[#0F9E9A]">
                    Baca Artikel <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
};

interface ArticleDetailPageProps {
  articleId: string;
  onNavigate: (view: string, param?: string) => void;
}

export const ArticleDetailPage: React.FC<ArticleDetailPageProps> = ({ articleId, onNavigate }) => {
  const rootRef = useScrollEffects<HTMLDivElement>();
  const state = appStore.getState();
  const article = state.articles.find(a => a.id === articleId) || state.articles[0];

  return (
    <div ref={rootRef} className="w-full pb-8 sm:pb-10">
      <ScrollProgress />

      <section className={`${HERO} py-5 sm:py-7`}>
        <motion.div {...enter} className="relative max-w-3xl mx-auto">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-white/80 mb-2.5">
            <button onClick={() => onNavigate('public-home')} className="hover:text-white cursor-pointer">Beranda</button>
            <ChevronRight className="w-3.5 h-3.5" />
            <button onClick={() => onNavigate('public-articles')} className="hover:text-white cursor-pointer">Artikel</button>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-bold text-white">{article.category}</span>
          </nav>
          <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight leading-tight text-balance">{article.title}</h1>
          <p className="flex flex-wrap gap-x-2 gap-y-1 text-xs text-white/85 mt-3">
            <span className="font-semibold">{article.author}</span>
            <span>· {formatDate(article.publishedAt)}</span>
            <span>· {article.readTimeMinutes} menit baca</span>
          </p>
        </motion.div>
      </section>

      <div className="px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6">
      <div className="max-w-3xl mx-auto space-y-5">
        <motion.div {...enter} className="overflow-hidden rounded-2xl border border-[#E3ECE7] aspect-[16/9] bg-[#F8FAF9]">
          <div data-parallax className="w-full h-full">
            <ImageWithFallback src={assetUrl(article.imageUrl)} alt={article.title} className="w-full h-full object-cover" />
          </div>
        </motion.div>

        <p className="p-4 rounded-2xl bg-[#E5F5ED] border-l-4 border-[#0F9E9A] text-sm text-[#304B47] font-medium leading-relaxed">
          {article.summary}
        </p>

        <div className="text-[#304B47] text-sm sm:text-base leading-relaxed whitespace-pre-line">{article.content}</div>

        <div className="pt-4 border-t border-[#E3ECE7] flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-[#687D78]">Topik Terkait:</span>
          {article.tags.map((t) => (
            <span key={t} className="text-[11px] font-semibold text-[#304B47] bg-[#F8FAF9] border border-[#E3ECE7] px-2 py-1 rounded-lg">#{t}</span>
          ))}
        </div>

        <div className="p-5 sm:p-6 rounded-2xl bg-[#E5F5ED] border border-[#A8DDD5] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-[#304B47]">Siap Menguji Pemahaman Anda?</h3>
            <p className="text-xs sm:text-[13px] text-[#687D78] mt-1">Terapkan strateginya langsung di simulasi tryout bertimer.</p>
          </div>
          <button
            onClick={() => onNavigate('public-free-tryout')}
            className="px-5 py-2.5 rounded-xl bg-[#0F9E9A] hover:bg-[#0C807D] text-white font-bold text-xs transition-colors cursor-pointer whitespace-nowrap"
          >
            Mulai Tryout Gratis
          </button>
        </div>
      </div>
      </div>
    </div>
  );
};
