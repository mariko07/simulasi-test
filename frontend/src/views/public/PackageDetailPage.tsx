import React, { useState } from 'react';
import { appStore, isSignedIn } from '../../services/store';
import { examClient } from '../../services/examClient';
import { authClient } from '../../services/authClient';
import { toast } from '../../services/toast';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { ImageWithFallback } from '../../components/common/ImageWithFallback';
import { 
  FileText, 
  Clock, 
  Coins, 
  Award, 
  CheckCircle2, 
  ArrowRight, 
  ChevronRight, 
  UserCheck, 
  AlertCircle,
  HelpCircle,
  ShieldCheck,
  BookOpen
} from 'lucide-react';

interface PackageDetailPageProps {
  packageId: string;
  onNavigate: (view: string, param?: string) => void;
  onOpenAuth: (tab: 'login' | 'register', redirectView?: string) => void;
}

export const PackageDetailPage: React.FC<PackageDetailPageProps> = ({
  packageId,
  onNavigate,
  onOpenAuth
}) => {
  const state = appStore.getState();
  const pkg = state.packages.find(p => p.id === packageId) || state.packages[0];
  const category = state.categories.find(c => c.id === pkg.categoryId) || state.categories[0];
  const currentUser = state.currentUser;
  const isMember = currentUser.role === 'member';

  // Check if user already owns this package
  const userPackage = state.userPackages.find(
    up => up.userId === currentUser.id && up.packageId === pkg.id && up.status === 'active' && up.attemptsUsed < up.maxAttempts && new Date(up.expiresAt).getTime() > Date.now()
  );

  // Check if an attempt is currently in progress
  const activeAttempt = state.attempts.find(
    a => a.userId === currentUser.id && a.packageId === pkg.id && a.status === 'in_progress'
  );

  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [purchaseStatus, setPurchaseStatus] = useState<{ success: boolean; message: string } | null>(null);

  const handleStartOrBuy = async () => {
    // If free package (0 points)
    if (pkg.pointsCost === 0) {
      onNavigate(`ujian-${pkg.id}`);
      return;
    }

    // Check the server session before opening paid access.
    const session = await authClient.me().catch(() => null);
    if (!session || !isSignedIn(session.data.user) || !isMember) {
      onOpenAuth('login', `public-package-detail`);
      return;
    }

    // If already owned
    if (userPackage) {
      onNavigate(`ujian-${pkg.id}`);
      return;
    }

    // Open purchase confirmation
    setConfirmModalOpen(true);
  };

  const handleConfirmPurchase = async () => {
    setConfirmModalOpen(false);
    try {
      await examClient.purchase(pkg.id);
      const [owned, attempts, session] = await Promise.all([examClient.owned(), examClient.list(), authClient.me()]);
      appStore.setAuthenticatedUser(session.data.user);
      appStore.setExamData(owned, attempts);
      setPurchaseStatus({ success: true, message: 'Paket berhasil dibuka.' });
      toast.success('Paket berhasil dibeli, membuka ruang ujian...');
      setTimeout(() => {
        onNavigate(`ujian-${pkg.id}`);
      }, 700);
    } catch (error) { setPurchaseStatus({ success: false, message: error instanceof Error ? error.message : 'Pembelian gagal' }); toast.error(error, 'Pembelian gagal'); }
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-7">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-[#687D78]">
        <button onClick={() => onNavigate('public-home')} className="hover:text-[#0F9E9A]">Beranda</button>
        <ChevronRight className="w-3.5 h-3.5" />
        <button onClick={() => onNavigate('public-categories')} className="hover:text-[#0F9E9A]">Kategori</button>
        <ChevronRight className="w-3.5 h-3.5" />
        <button onClick={() => onNavigate(`public-category-${category.id}`)} className="hover:text-[#0F9E9A]">{category.name}</button>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-bold text-[#304B47] truncate max-w-xs">{pkg.title}</span>
      </div>

      {/* Main Grid: Details + Sticky Purchase Box */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Col (8 cols): Package Info */}
        <div className="lg:col-span-8 space-y-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#0F9E9A] bg-[#E5F5ED] px-3 py-1 rounded-full border border-[#A8DDD5]">
                {category.name}
              </span>
              {pkg.isFree && (
                <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                  Tryout Gratis
                </span>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl font-bold text-[#304B47] tracking-tight">
              {pkg.title}
            </h1>

            <p className="text-sm sm:text-base text-[#687D78] leading-relaxed">
              {pkg.description}
            </p>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 rounded-xl bg-white border border-[#E3ECE7]">
            <div className="text-center p-2 border-r border-[#E3ECE7] last:border-0">
              <span className="text-[11px] text-[#687D78] block">Jumlah Soal</span>
              <span className="text-lg font-bold text-[#304B47] tabular-nums">{pkg.totalQuestions} Soal</span>
            </div>
            <div className="text-center p-2 border-r border-[#E3ECE7] last:border-0">
              <span className="text-[11px] text-[#687D78] block">Durasi Pengerjaan</span>
              <span className="text-lg font-bold text-[#304B47] tabular-nums">{pkg.durationMinutes} Menit</span>
            </div>
            <div className="text-center p-2 border-r border-[#E3ECE7] last:border-0">
              <span className="text-[11px] text-[#687D78] block">Masa Akses</span>
              <span className="text-lg font-bold text-[#304B47]">{pkg.accessDays} Hari</span>
            </div>
            <div className="text-center p-2">
              <span className="text-[11px] text-[#687D78] block">Kuota Ujian</span>
              <span className="text-lg font-bold text-[#304B47]">{pkg.maxAttempts}x Percobaan</span>
            </div>
          </div>

          {/* Reviewer Note */}
          <div className="p-3.5 rounded-xl bg-[#F8FAF9] border border-[#E3ECE7] flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-white shadow-xs flex items-center justify-center shrink-0 text-[#0F9E9A]">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#687D78] uppercase tracking-wider">Kurator & Reviewer Soal</p>
              <p className="text-sm font-bold text-[#304B47]">{pkg.reviewerName}</p>
              <p className="text-xs text-[#687D78]">{pkg.reviewerRole}</p>
            </div>
          </div>

          {/* Sections Breakdown */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-[#304B47]">
              Bagian Ujian & Standar Penilaian
            </h2>
            <div className="space-y-2">
              {pkg.sections.map((sec) => (
                <div key={sec.id} className="p-3 rounded-xl bg-white border border-[#E3ECE7] flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-[#304B47]">{sec.name}</h3>
                    <p className="text-xs text-[#687D78]">
                      Memuat {sec.questionCount} butir soal terstandar
                    </p>
                  </div>
                  {sec.passingScore && (
                    <span className="text-xs font-bold text-[#0F9E9A] bg-[#E5F5ED] px-3 py-1 rounded-lg">
                      Passing Grade: {sec.passingScore}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Syllabus */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-[#304B47]">
              Silabus & Kisi-Kisi Materi
            </h2>
            <div className="p-4 rounded-2xl bg-white border border-[#E3ECE7] space-y-2">
              {pkg.syllabus.map((syl, idx) => (
                <div key={idx} className="flex items-start gap-3 text-sm text-[#304B47]">
                  <CheckCircle2 className="w-4 h-4 text-[#0F9E9A] shrink-0 mt-0.5" />
                  <span>{syl}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Sample Question Preview */}
          {pkg.sampleQuestion && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#0F9E9A]" />
                <h2 className="text-lg font-bold text-[#304B47]">
                  Contoh Butir Soal & Pembahasan
                </h2>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-[#E3ECE7] space-y-3">
                <p className="text-sm font-semibold text-[#304B47] leading-relaxed">
                  {pkg.sampleQuestion.question}
                </p>

                <div className="space-y-1.5 pl-2">
                  {pkg.sampleQuestion.options.map((opt, oIdx) => (
                    <div 
                      key={oIdx} 
                      className="text-xs p-2 rounded-lg text-[#687D78]"
                    >
                      <span>{String.fromCharCode(65 + oIdx)}. {opt}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-[#E3ECE7] text-xs text-[#687D78] leading-relaxed">
                  <span className="font-bold text-[#0F9E9A]">Rasionalisasi Pembahasan: </span>
                  Pembahasan tersedia setelah ujian selesai.
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Col (4 cols): Sticky Purchase / Action Card */}
        <div className="lg:col-span-4">
          <div className="sticky top-24 bg-white p-6 sm:p-7 rounded-3xl border border-[#E3ECE7] shadow-sm space-y-6">
            <div className="space-y-2 pb-4 border-b border-[#E3ECE7]">
              <span className="text-xs font-bold text-[#687D78] uppercase tracking-wider">Biaya Akses Paket</span>
              <div className="flex items-baseline gap-2">
                <p className="text-3xl font-black text-[#0F9E9A] font-mono">
                  {pkg.pointsCost === 0 ? 'Gratis' : `${pkg.pointsCost} Poin`}
                </p>
                {pkg.pointsCost > 0 && (
                  <span className="text-xs text-[#687D78]">
                    (Setara ~Rp{pkg.pointsCost * 1000})
                  </span>
                )}
              </div>
              <p className="text-xs text-[#687D78]">
                Termasuk pembahasan mendalam & analisis passing grade resmi
              </p>
            </div>

            {/* Current user status indicator */}
            {isMember && (
              <div className="p-3.5 rounded-2xl bg-[#F8FAF9] border border-[#E3ECE7] text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-[#687D78]">Saldo Poin Anda:</span>
                  <span className="font-bold text-[#304B47] tabular-nums">{currentUser.points} Poin</span>
                </div>
                {pkg.pointsCost > currentUser.points && (
                  <div className="text-amber-700 font-semibold pt-1">
                    Kurang {pkg.pointsCost - currentUser.points} poin.
                  </div>
                )}
              </div>
            )}

            {/* Purchase Error or Success Alert */}
            {purchaseStatus && !purchaseStatus.success && (
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800 space-y-2">
                <div className="flex items-center gap-1.5 font-bold">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>Saldo Kurang</span>
                </div>
                <p>{purchaseStatus.message}</p>
                <button
                  onClick={() => onNavigate('member-topup')}
                  className="w-full py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold transition-colors"
                >
                  Top Up Poin Sekarang
                </button>
              </div>
            )}

            {/* Active Attempt Banner */}
            {activeAttempt && (
              <div className="p-3.5 rounded-2xl bg-[#E5F5ED] border border-[#A8DDD5] text-xs space-y-2">
                <p className="font-bold text-[#0F9E9A]">Ujian Sedang Berjalan</p>
                <p className="text-[#687D78]">Anda memiliki sesi ujian aktif yang belum selesai di paket ini.</p>
                <button
                  onClick={() => onNavigate(`ujian-${pkg.id}`)}
                  className="w-full py-2 rounded-xl bg-[#0F9E9A] text-white font-bold text-xs hover:bg-[#0C807D]"
                >
                  Lanjutkan Ujian
                </button>
              </div>
            )}

            {/* Primary Action Button */}
            {!activeAttempt && (
              <button
                type="button"
                onClick={handleStartOrBuy}
                className="w-full py-2.5 rounded-xl bg-[#0F9E9A] hover:bg-[#0C807D] text-white font-bold text-xs sm:text-sm shadow-xs transition-all flex items-center justify-center gap-1.5 min-h-[40px]"
              >
                {pkg.pointsCost === 0 ? (
                  <>
                    <span>Mulai Tryout Gratis</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                ) : userPackage ? (
                  <>
                    <span>Mulai Ujian ({userPackage.maxAttempts - userPackage.attemptsUsed}x Sisa)</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    <span>Beli Akses ({pkg.pointsCost} Poin)</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            )}

            {/* Package Rules Checklist */}
            <div className="space-y-2 pt-2 border-t border-[#E3ECE7] text-xs text-[#687D78]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#0F9E9A]" />
                <span>3x Kesempatan Ujian Resmi</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#0F9E9A]" />
                <span>Akses Aktif Selama 30 Hari</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#0F9E9A]" />
                <span>Mendukung Mode Belajar Tanpa Timer</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#0F9E9A]" />
                <span>Pembahasan Tersimpan di Dashboard</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal for Package Purchase */}
      <ConfirmModal
        isOpen={confirmModalOpen}
        onClose={() => setConfirmModalOpen(false)}
        onConfirm={handleConfirmPurchase}
        title="Konfirmasi Pembelian Akses Paket"
        description={
          <div className="space-y-3">
            <p>Anda akan membeli akses paket ujian <strong>{pkg.title}</strong>.</p>
            <div className="p-3 bg-[#F8FAF9] rounded-xl border border-[#E3ECE7] text-xs space-y-1.5">
              <div className="flex justify-between">
                <span>Harga Paket:</span>
                <span className="font-bold text-[#0F9E9A]">{pkg.pointsCost} Poin</span>
              </div>
              <div className="flex justify-between">
                <span>Saldo Anda Sekarang:</span>
                <span className="font-bold text-[#304B47]">{currentUser.points} Poin</span>
              </div>
              <div className="flex justify-between pt-1 border-t border-[#E3ECE7]">
                <span>Saldo Setelah Pembelian:</span>
                <span className="font-bold text-[#304B47]">{currentUser.points - pkg.pointsCost} Poin</span>
              </div>
            </div>
            <p className="text-xs text-[#687D78]">
              Paket ini memberikan 3x percobaan ujian resmi dan aktif selama 30 hari ke depan. Melanjutkan attempt yang sedang berjalan tidak akan memotong kuota lagi.
            </p>
          </div>
        }
        confirmText="Konfirmasi Beli Akses"
        cancelText="Batal"
      />
    </div>
  );
};
