import React, { useState } from 'react';
import { formatDate } from '../../services/dateFormat';
import { motion } from 'motion/react';
import { appStore } from '../../services/store';
import { ImageWithFallback } from '../../components/common/ImageWithFallback';
import { assetUrl } from '../../services/apiClient';
import { ScrollProgress } from '../../components/public/ScrollProgress';
import { useScrollEffects } from '../../hooks/useScrollEffects';
import { ChevronRight, ArrowRight, BookOpen, Clock, Tag } from 'lucide-react';

const EASE_PREMIUM = [0.22, 1, 0.36, 1] as const;

interface ArticlesPageProps {
  onNavigate: (view: string, param?: string) => void;
}

export const ArticlesPage: React.FC<ArticlesPageProps> = ({ onNavigate }) => {
  const rootRef = useScrollEffects<HTMLDivElement>();
  const state = appStore.getState();
  const [selectedTag, setSelectedTag] = useState<string>('Semua');

  const allTags = ['Semua', 'CPNS 2026', 'UTBK 2026', 'LPDP', 'BUMN 2026', 'Mindset'];

  const filteredArticles = selectedTag === 'Semua'
    ? state.articles
    : state.articles.filter(a => a.tags.some(t => t.toLowerCase().includes(selectedTag.toLowerCase())));

  return (
    <div ref={rootRef} className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-7">
      <ScrollProgress />

      {/* Header */}
      <div className="max-w-2xl space-y-1.5">
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.05, ease: EASE_PREMIUM }}
          className="text-xs font-bold text-[#0F9E9A] uppercase tracking-wider block"
        >
          Pusat Edukasi & Strategi Ujian
        </motion.span>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.15, ease: EASE_PREMIUM }}
          className="text-xl sm:text-2xl font-bold text-[#304B47] tracking-tight"
        >
          Artikel, Tips & Wawasan Kelulusan
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.25, ease: EASE_PREMIUM }}
          className="text-sm sm:text-base text-[#687D78] leading-relaxed"
        >
          Kumpulan panduan teruji dari para widyaiswara, praktisi kurikulum, dan alumni berprestasi untuk mengoptimalkan persiapan ujian Anda.
        </motion.p>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {allTags.map((tag) => (
          <button
            key={tag}
            onClick={() => setSelectedTag(tag)}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
              selectedTag === tag
                ? 'bg-[#0F9E9A] text-white shadow-xs'
                : 'bg-white text-[#687D78] hover:text-[#304B47] border border-[#E3ECE7] hover:bg-slate-50'
            }`}
          >
            {tag}
          </button>
        ))}
      </div>

      {/* Article Cards Grid (Crossfade 180ms upon filter selection) */}
      <motion.div
        key={selectedTag}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.18, ease: 'easeOut' }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4.5"
      >
        {filteredArticles.map((art, idx) => (
          <motion.div
            key={art.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: Math.min(idx * 0.06, 0.24), ease: EASE_PREMIUM }}
            onClick={() => onNavigate('public-article-detail', art.id)}
            className="group bg-white rounded-2xl border border-[#E3ECE7] hover:border-[#A8DDD5] hover:shadow-lg hover:-translate-y-[3px] transition-all duration-200 overflow-hidden cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="h-36 sm:h-40 overflow-hidden bg-[#F8FAF9]">
                <ImageWithFallback
                  src={assetUrl(art.imageUrl)}
                  alt={art.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              <div className="p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs text-[#687D78]">
                  <span className="font-bold text-[#0F9E9A]">{art.category}</span>
                  <span>·</span>
                  <span>{art.readTimeMinutes} menit baca</span>
                </div>

                <h2 className="text-base font-bold text-[#304B47] leading-snug line-clamp-2 group-hover:text-[#0F9E9A] transition-colors duration-200">
                  {art.title}
                </h2>

                <p className="text-xs text-[#687D78] line-clamp-3 leading-relaxed">
                  {art.summary}
                </p>

                <div className="pt-2 flex flex-wrap gap-1">
                  {art.tags.slice(0, 3).map((t, tIdx) => (
                    <span key={tIdx} className="text-[10px] bg-[#F8FAF9] text-[#687D78] px-2 py-0.5 rounded-md border border-[#E3ECE7]">
                      #{t}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 sm:p-6 pt-0 text-xs font-bold text-[#0F9E9A] flex items-center justify-between border-t border-[#E3ECE7]/50 pt-3">
              <span className="text-[#687D78] font-normal">{formatDate(art.publishedAt)}</span>
              <span className="flex items-center gap-1">
                Baca Artikel <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform duration-200" />
              </span>
            </div>
          </motion.div>
        ))}
      </motion.div>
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
  const relatedArticles = state.articles.filter(a => a.id !== article.id).slice(0, 3);

  return (
    <div ref={rootRef} className="w-full px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <ScrollProgress />

      {/* Breadcrumb */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.05, ease: EASE_PREMIUM }}
        className="flex items-center gap-2 text-xs text-[#687D78]"
      >
        <button onClick={() => onNavigate('public-home')} className="hover:text-[#0F9E9A] transition-colors cursor-pointer">Beranda</button>
        <ChevronRight className="w-3.5 h-3.5" />
        <button onClick={() => onNavigate('public-articles')} className="hover:text-[#0F9E9A] transition-colors cursor-pointer">Artikel</button>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-bold text-[#304B47] truncate max-w-xs">{article.category}</span>
      </motion.div>

      {/* Article Title & Metadata */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.12, ease: EASE_PREMIUM }}
        className="space-y-4"
      >
        <div className="inline-block px-3 py-1 rounded-full bg-[#E5F5ED] text-[#0F9E9A] text-xs font-bold border border-[#A8DDD5]">
          {article.category}
        </div>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#304B47] tracking-tight leading-tight">
          {article.title}
        </h1>
        <div className="flex items-center gap-3 text-xs text-[#687D78] pt-2 border-b border-[#E3ECE7] pb-4">
          <span className="font-semibold text-[#304B47]">Penulis: {article.author}</span>
          <span>·</span>
          <span>Dipublikasikan: {formatDate(article.publishedAt)}</span>
          <span>·</span>
          <span>{article.readTimeMinutes} menit baca</span>
        </div>
      </motion.div>

      {/* Featured Image */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay: 0.22, ease: EASE_PREMIUM }}
        className="overflow-hidden rounded-2xl border border-[#E3ECE7] aspect-[16/9] bg-[#F8FAF9] shadow-xs"
      >
        <div data-parallax className="w-full h-full">
          <ImageWithFallback
            src={assetUrl(article.imageUrl)}
            alt={article.title}
            className="w-full h-full object-cover"
          />
        </div>
      </motion.div>

      {/* Article Summary Box */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.3, ease: EASE_PREMIUM }}
        className="p-5 rounded-2xl bg-[#F8FAF9] border border-[#E3ECE7] text-sm text-[#304B47] font-medium leading-relaxed italic"
      >
        "{article.summary}"
      </motion.div>

      {/* Article Body Content */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.55, delay: 0.38, ease: EASE_PREMIUM }}
        className="prose prose-slate max-w-none text-[#304B47] space-y-4 text-sm sm:text-base leading-relaxed whitespace-pre-line font-normal"
      >
        {article.content}
      </motion.div>

      {/* Tags */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.45, ease: EASE_PREMIUM }}
        className="pt-6 border-t border-[#E3ECE7] flex flex-wrap items-center gap-2"
      >
        <span className="text-xs font-bold text-[#687D78]">Topik Terkait:</span>
        {article.tags.map((t, idx) => (
          <span key={idx} className="text-xs bg-white text-[#304B47] px-3 py-1 rounded-xl border border-[#E3ECE7]">
            #{t}
          </span>
        ))}
      </motion.div>

      {/* Recommended Practice CTA */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.55, ease: EASE_PREMIUM }}
        className="p-8 rounded-3xl bg-[#E5F5ED] border border-[#A8DDD5] space-y-4 text-center shadow-xs"
      >
        <h3 className="text-lg font-bold text-[#304B47]">Siap Menguji Pemahaman Anda?</h3>
        <p className="text-xs sm:text-sm text-[#687D78] max-w-md mx-auto">
          Terapkan strategi yang telah Anda baca langsung ke dalam simulasi tryout interaktif bertimer.
        </p>
        <button
          onClick={() => onNavigate('public-free-tryout')}
          className="px-6 py-3 rounded-xl bg-[#0F9E9A] hover:bg-[#0C807D] text-white font-bold text-xs shadow-xs hover:shadow-sm hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer"
        >
          Mulai Tryout Gratis Sekarang
        </button>
      </motion.div>
    </div>
  );
};

