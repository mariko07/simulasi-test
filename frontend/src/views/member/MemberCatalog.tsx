import React, { useState } from 'react';
import { appStore } from '../../services/store';
import { examClient } from '../../services/examClient';
import { authClient } from '../../services/authClient';
import { toast } from '../../services/toast';
import { ExamPackage } from '../../types';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { 
  Search, 
  Filter, 
  Coins, 
  Clock, 
  FileText, 
  CheckCircle2, 
  ArrowRight, 
  AlertCircle,
  FolderCheck,
  Play
} from 'lucide-react';

interface MemberCatalogProps {
  onNavigate: (view: string, param?: string) => void;
}

export const MemberCatalog: React.FC<MemberCatalogProps> = ({ onNavigate }) => {
  const state = appStore.getState();
  const currentUser = state.currentUser;
  const packages = state.packages.filter(p => p.isPublished);
  const categoryLabels: Record<string, string> = { asn: 'ASN & CPNS', kampus: 'Masuk Kampus / SNBT', beasiswa: 'Beasiswa LPDP', kerja: 'Kerja & BUMN', profesi: 'Profesi & Sertifikasi' };

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'free' | 'paid'>('all');
  const [sortBy, setSortBy] = useState<'popular' | 'points_asc' | 'points_desc' | 'duration'>('popular');

  // Selected package for purchase modal
  const [targetPackage, setTargetPackage] = useState<ExamPackage | null>(null);
  const [purchaseStatus, setPurchaseStatus] = useState<{ success: boolean; message: string } | null>(null);

  // Filter & Search logic
  const filteredPackages = packages.filter(pkg => {
    const matchSearch = pkg.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        pkg.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCat = selectedCategory === 'all' || pkg.categoryId === selectedCategory;
    const matchType = typeFilter === 'all' || 
                      (typeFilter === 'free' && pkg.pointsCost === 0) ||
                      (typeFilter === 'paid' && pkg.pointsCost > 0);
    return matchSearch && matchCat && matchType;
  }).sort((a, b) => {
    if (sortBy === 'points_asc') return a.pointsCost - b.pointsCost;
    if (sortBy === 'points_desc') return b.pointsCost - a.pointsCost;
    if (sortBy === 'duration') return a.durationMinutes - b.durationMinutes;
    return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
  });

  const isPackageOwned = (pkgId: string) => {
    return state.userPackages.some(
      up => up.userId === currentUser.id && up.packageId === pkgId && up.status === 'active' && up.attemptsUsed < up.maxAttempts && new Date(up.expiresAt).getTime() > Date.now()
    );
  };

  const handleAction = (pkg: ExamPackage) => {
    if (pkg.pointsCost === 0 || isPackageOwned(pkg.id)) {
      onNavigate(`ujian-${pkg.id}`);
      return;
    }
    setTargetPackage(pkg);
    setPurchaseStatus(null);
  };

  const handleConfirmPurchase = async () => {
    if (!targetPackage) return;
    try {
      await examClient.purchase(targetPackage.id);
      const [owned, attempts, session] = await Promise.all([examClient.owned(), examClient.list(), authClient.me()]);
      appStore.setAuthenticatedUser(session.data.user);
      appStore.setExamData(owned, attempts);
      setPurchaseStatus({ success: true, message: 'Paket berhasil dibuka.' });
      toast.success('Paket berhasil dibeli, membuka ruang ujian...');
      setTimeout(() => {
        setTargetPackage(null);
        onNavigate(`ujian-${targetPackage.id}`);
      }, 700);
    } catch (error) { setPurchaseStatus({ success: false, message: error instanceof Error ? error.message : 'Pembelian gagal' }); toast.error(error, 'Pembelian gagal'); }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold text-[#304B47]">Katalog Tryout CBT</h1>
        <p className="text-xs sm:text-sm text-[#687D78]">
          Gunakan poin Anda untuk membuka akses paket simulasi ujian yang Anda butuhkan.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-5 rounded-3xl bg-white border border-[#E3ECE7] shadow-2xs space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Input (6 cols) */}
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-[#687D78] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari nama ujian, subtes, materi..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E3ECE7] text-xs text-[#304B47] focus:outline-none focus:border-[#0F9E9A]"
            />
          </div>

          {/* Type Filter (3 cols) */}
          <div className="md:col-span-3">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as any)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#E3ECE7] text-xs text-[#304B47] bg-white focus:outline-none focus:border-[#0F9E9A]"
            >
              <option value="all">Semua Tipe (Gratis & Poin)</option>
              <option value="free">Hanya Tryout Gratis (0 Poin)</option>
              <option value="paid">Hanya Paket Berpoin</option>
            </select>
          </div>

          {/* Sort By (3 cols) */}
          <div className="md:col-span-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#E3ECE7] text-xs text-[#304B47] bg-white focus:outline-none focus:border-[#0F9E9A]"
            >
              <option value="popular">Urutkan: Rekomendasi</option>
              <option value="points_asc">Poin: Terendah ke Tertinggi</option>
              <option value="points_desc">Poin: Tertinggi ke Terendah</option>
              <option value="duration">Durasi Pengerjaan</option>
            </select>
          </div>
        </div>

        {/* Category Horizontal Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pt-1 pb-1">
          {[{ id: 'all', label: 'Semua Kategori' }, ...state.categories.filter(category => category.available).map(category => ({ id: category.id, label: categoryLabels[category.id] || category.name }))].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedCategory === cat.id
                  ? 'bg-[#0F9E9A] text-white shadow-2xs'
                  : 'bg-[#F8FAF9] text-[#687D78] hover:text-[#304B47] border border-[#E3ECE7]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Package Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs text-[#687D78]">
          <span>Menampilkan <strong>{filteredPackages.length}</strong> paket tryout</span>
          <span>Saldo Poin Anda: <strong className="text-[#0F9E9A] font-mono">{currentUser.points} Poin</strong></span>
        </div>

        {filteredPackages.length === 0 ? (
          <div className="p-12 text-center rounded-3xl bg-white border border-[#E3ECE7] space-y-2">
            <p className="text-sm font-bold text-[#304B47]">Tidak Ditemukan Paket yang Sesuai</p>
            <p className="text-xs text-[#687D78]">Coba sesuaikan kata kunci pencarian atau filter kategori Anda.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPackages.map((pkg) => {
              const owned = isPackageOwned(pkg.id);
              return (
                <div
                  key={pkg.id}
                  className="bg-white rounded-3xl border border-[#E3ECE7] hover:border-[#73BDB2] hover:shadow-md transition-all p-6 flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                        pkg.pointsCost === 0
                          ? 'bg-[#E5F5ED] text-[#0F9E9A]'
                          : 'bg-[#FFF1C9] text-[#B7791F]'
                      }`}>
                        {pkg.pointsCost === 0 ? 'Gratis 0 Poin' : `${pkg.pointsCost} Poin`}
                      </span>
                      <div className="flex items-center gap-2 text-xs text-[#687D78]">
                        <span className="flex items-center gap-1">
                          <FileText className="w-3.5 h-3.5" /> {pkg.totalQuestions} Soal
                        </span>
                        <span>·</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> {pkg.durationMinutes}m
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
                      <p><span className="font-semibold text-[#304B47]">Akses:</span> {pkg.accessDays} Hari · {pkg.maxAttempts}x Percobaan</p>
                      <p><span className="font-semibold text-[#304B47]">Reviewer:</span> {pkg.reviewerName}</p>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center gap-2">
                    <button
                      onClick={() => onNavigate('public-package-detail', pkg.id)}
                      className="px-3 py-2.5 rounded-xl border border-[#E3ECE7] text-xs font-semibold text-[#687D78] hover:bg-[#F8FAF9] transition-colors"
                    >
                      Detail
                    </button>
                    <button
                      onClick={() => handleAction(pkg)}
                      className={`flex-1 py-2.5 rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-xs min-h-[44px] ${
                        owned
                          ? 'bg-[#E5F5ED] text-[#0F9E9A] border border-[#A8DDD5] hover:bg-[#A8DDD5]/40'
                          : 'bg-[#0F9E9A] hover:bg-[#0C807D] text-white'
                      }`}
                    >
                      {owned ? (
                        <>
                          <Play className="w-3.5 h-3.5 fill-[#0F9E9A]" />
                          <span>Mulai Ujian</span>
                        </>
                      ) : pkg.pointsCost === 0 ? (
                        <>
                          <span>Mulai Gratis</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      ) : (
                        <>
                          <span>Beli Akses ({pkg.pointsCost} Poin)</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Confirmation Purchase Modal */}
      {targetPackage && (
        <ConfirmModal
          isOpen={!!targetPackage}
          onClose={() => setTargetPackage(null)}
          onConfirm={handleConfirmPurchase}
          title="Konfirmasi Pembelian Paket"
          description={
            <div className="space-y-3">
              <p>Anda akan membeli akses paket tryout <strong>{targetPackage.title}</strong>.</p>
              
              <div className="p-3.5 bg-[#F8FAF9] rounded-xl border border-[#E3ECE7] text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span>Biaya Akses:</span>
                  <span className="font-bold text-[#0F9E9A]">{targetPackage.pointsCost} Poin</span>
                </div>
                <div className="flex justify-between">
                  <span>Saldo Anda Saat Ini:</span>
                  <span className="font-bold text-[#304B47]">{currentUser.points} Poin</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-[#E3ECE7]">
                  <span>Saldo Sesudah Pembelian:</span>
                  <span className={`font-bold ${currentUser.points < targetPackage.pointsCost ? 'text-red-600' : 'text-[#304B47]'}`}>
                    {currentUser.points - targetPackage.pointsCost} Poin
                  </span>
                </div>
              </div>

              {currentUser.points < targetPackage.pointsCost ? (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 space-y-2">
                  <div className="flex items-center gap-1.5 font-bold">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>Saldo Anda Kurang {targetPackage.pointsCost - currentUser.points} Poin</span>
                  </div>
                  <p>Lakukan top up poin terlebih dahulu untuk melanjutkan pembelian paket ini.</p>
                  <button
                    onClick={() => {
                      setTargetPackage(null);
                      onNavigate('member-topup');
                    }}
                    className="w-full py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg transition-colors text-center block"
                  >
                    Top Up Poin Sekarang →
                  </button>
                </div>
              ) : (
                <p className="text-xs text-[#687D78]">
                  Paket aktif selama 30 hari dengan kuota 3x pengerjaan resmi. Melanjutkan sesi yang sedang berjalan tidak akan memotong kuota tambahan.
                </p>
              )}

              {purchaseStatus && (
                <div className={`p-3 rounded-xl text-xs font-bold ${purchaseStatus.success ? 'bg-[#E5F5ED] text-[#0F9E9A]' : 'bg-red-50 text-red-700'}`}>
                  {purchaseStatus.message}
                </div>
              )}
            </div>
          }
          confirmText="Konfirmasi Beli Akses"
          cancelText="Batal"
        />
      )}
    </div>
  );
};
