import React, { useEffect } from 'react';
import { appStore } from '../../services/store';
import { businessClient } from '../../services/businessClient';
import { authClient } from '../../services/authClient';
import { ImageWithFallback } from '../../components/common/ImageWithFallback';
import { 
  Coins, 
  ArrowRight, 
  Clock, 
  Play, 
  FileText, 
  Award, 
  TrendingUp, 
  CheckCircle2, 
  AlertCircle,
  FolderCheck,
  Sparkles
} from 'lucide-react';

interface MemberDashboardProps {
  onNavigate: (view: string, param?: string) => void;
}

export const MemberDashboard: React.FC<MemberDashboardProps> = ({ onNavigate }) => {
  useEffect(() => {
    const refresh = () => Promise.all([businessClient.memberData(), authClient.me()]).then(([data, session]) => { appStore.setBusinessData(data); appStore.setAuthenticatedUser(session.data.user); }).catch(() => {});
    refresh(); const interval = window.setInterval(refresh, 30_000); return () => window.clearInterval(interval);
  }, []);
  const state = appStore.getState();
  const currentUser = state.currentUser;
  const packages = state.packages;
  const userPackages = state.userPackages.filter(up => up.userId === currentUser.id && up.status === 'active');
  const attempts = state.attempts.filter(a => a.userId === currentUser.id);

  // Active attempt in progress
  const activeAttempt = attempts.find(a => a.status === 'in_progress');
  const activePackage = activeAttempt ? packages.find(p => p.id === activeAttempt.packageId) : null;

  // Last finished attempt
  const lastFinishedAttempt = attempts.find(a => a.status === 'completed');
  const lastPackage = lastFinishedAttempt ? packages.find(p => p.id === lastFinishedAttempt.packageId) : null;

  // Recommended packages (not yet owned)
  const ownedPkgIds = userPackages.map(up => up.packageId);
  const recommendedPackages = packages
    .filter(p => p.isPublished && !p.isFree && !ownedPkgIds.includes(p.id))
    .slice(0, 3);

  return (
    <div className="space-y-8">
      {/* 1. In-Progress Exam Banner (If Active Attempt Exists) */}
      {activeAttempt && activePackage && (
        <div className="p-6 rounded-3xl bg-gradient-to-r from-[#FFE5D6] to-white border border-[#FBD38D] shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-fadeIn">
          <div className="space-y-1">
            <span className="text-xs font-bold text-[#DD6B20] bg-white px-3 py-1 rounded-full border border-[#FBD38D] inline-block">
              Ujian Masih Berjalan
            </span>
            <h3 className="text-lg font-bold text-[#304B47]">{activePackage.title}</h3>
            <p className="text-xs text-[#687D78]">
              Sesi Anda telah tersimpan. Waktu akan terus berjalan sesuai jadwal CAT.
            </p>
          </div>
          <button
            onClick={() => onNavigate(`ujian-${activePackage.id}`)}
            className="px-5 py-3 rounded-2xl bg-[#DD6B20] hover:bg-[#c05621] text-white font-bold text-xs shadow-xs transition-colors flex items-center gap-2 shrink-0 min-h-[44px]"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Lanjutkan Ujian</span>
          </button>
        </div>
      )}

      {/* 2. Top Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-6 rounded-3xl bg-white border border-[#E3ECE7] shadow-2xs space-y-2">
          <span className="text-xs font-bold text-[#687D78]">Saldo Poin Tersedia</span>
          <div className="flex items-baseline justify-between">
            <p className="text-3xl font-black text-[#0F9E9A] font-mono tabular-nums">
              {currentUser.points}
            </p>
            <button
              onClick={() => onNavigate('member-topup')}
              className="text-xs font-bold text-[#0F9E9A] hover:underline"
            >
              + Top Up
            </button>
          </div>
          <p className="text-[11px] text-[#687D78]">Siap digunakan untuk membuka paket tryout</p>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-[#E3ECE7] shadow-2xs space-y-2">
          <span className="text-xs font-bold text-[#687D78]">Paket Tryout Aktif</span>
          <div className="flex items-baseline justify-between">
            <p className="text-3xl font-black text-[#304B47] font-mono tabular-nums">
              {userPackages.length}
            </p>
            <button
              onClick={() => onNavigate('member-my-packages')}
              className="text-xs font-bold text-[#0F9E9A] hover:underline"
            >
              Lihat Semua
            </button>
          </div>
          <p className="text-[11px] text-[#687D78]">Tersedia dalam masa akses 30 hari</p>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-[#E3ECE7] shadow-2xs space-y-2">
          <span className="text-xs font-bold text-[#687D78]">Simulasi Diselesaikan</span>
          <p className="text-3xl font-black text-[#304B47] font-mono tabular-nums">
            {attempts.filter(a => a.status === 'completed').length}
          </p>
          <p className="text-[11px] text-[#687D78]">Evaluasi & pembahasan tersimpan rapi</p>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-[#E3ECE7] shadow-2xs space-y-2">
          <span className="text-xs font-bold text-[#687D78]">Skor Terakhir</span>
          <p className="text-3xl font-black text-[#0F9E9A] font-mono tabular-nums">
            {lastFinishedAttempt ? `${lastFinishedAttempt.totalScore}/${lastFinishedAttempt.maxScore}` : '-'}
          </p>
          <p className="text-[11px] text-[#687D78]">
            {lastPackage ? lastPackage.title.substring(0, 24) + '...' : 'Belum ada pengerjaan'}
          </p>
        </div>
      </div>

      {/* 3. Middle Section: Study Progress & Strengths Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Progress & Weak Topics Card (7 cols) */}
        <div className="lg:col-span-7 p-7 rounded-3xl bg-white border border-[#E3ECE7] shadow-2xs space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-[#E3ECE7]">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#0F9E9A]" />
              <h3 className="text-base font-bold text-[#304B47]">Pemetaan Penguasaan Materi</h3>
            </div>
            <span className="text-xs font-bold text-[#0F9E9A] bg-[#E5F5ED] px-2.5 py-0.5 rounded-lg">
              Analisis Otomatis
            </span>
          </div>

          {lastFinishedAttempt ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <p className="text-xs font-bold text-[#0F9E9A]">Topik yang Sudah Dikuasai:</p>
                <div className="flex flex-wrap gap-2">
                  {lastFinishedAttempt.strongTopics.map((topic, idx) => (
                    <span key={idx} className="text-xs bg-[#E5F5ED] text-[#0F9E9A] font-semibold px-3 py-1 rounded-xl border border-[#A8DDD5]">
                      ✓ {topic}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <p className="text-xs font-bold text-[#DD6B20]">Rekomendasi Pemantapan Topik:</p>
                <div className="flex flex-wrap gap-2">
                  {lastFinishedAttempt.weakTopics.length > 0 ? (
                    lastFinishedAttempt.weakTopics.map((topic, idx) => (
                      <span key={idx} className="text-xs bg-[#FFE5D6] text-[#DD6B20] font-semibold px-3 py-1 rounded-xl border border-[#FBD38D]">
                        ⚠ {topic}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-[#687D78]">Seluruh topik menunjukkan akurasi di atas standar minimum.</span>
                  )}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F8FAF9] border border-[#E3ECE7] flex items-center justify-between gap-3 text-xs">
                <span className="text-[#687D78]">Ingin melihat riwayat evaluasi lengkap?</span>
                <button
                  onClick={() => onNavigate('member-simulations')}
                  className="font-bold text-[#0F9E9A] hover:underline"
                >
                  Buka Riwayat Simulasi →
                </button>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-[#687D78] space-y-3">
              <p>Belum ada simulasi yang diselesaikan.</p>
              <button
                onClick={() => onNavigate('public-free-tryout')}
                className="px-4 py-2 bg-[#0F9E9A] text-white font-bold rounded-xl"
              >
                Coba Mini Tryout Gratis Sekarang
              </button>
            </div>
          )}
        </div>

        {/* Owned Packages Quick Access (5 cols) */}
        <div className="lg:col-span-5 p-7 rounded-3xl bg-white border border-[#E3ECE7] shadow-2xs space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E3ECE7]">
              <div className="flex items-center gap-2">
                <FolderCheck className="w-5 h-5 text-[#0F9E9A]" />
                <h3 className="text-base font-bold text-[#304B47]">Paket Siap Dikerjakan</h3>
              </div>
              <button
                onClick={() => onNavigate('member-catalog')}
                className="text-xs font-bold text-[#0F9E9A] hover:underline"
              >
                + Beli Paket
              </button>
            </div>

            {userPackages.length === 0 ? (
              <p className="text-xs text-[#687D78] py-4 text-center">
                Anda belum memiliki paket aktif. Kunjungi katalog untuk membuka paket dengan saldo poin Anda.
              </p>
            ) : (
              <div className="space-y-3">
                {userPackages.slice(0, 3).map((up) => {
                  const p = packages.find(item => item.id === up.packageId);
                  if (!p) return null;
                  return (
                    <div key={up.id} className="p-3.5 rounded-2xl bg-[#F8FAF9] border border-[#E3ECE7] flex items-center justify-between gap-3">
                      <div className="overflow-hidden">
                        <p className="text-xs font-bold text-[#304B47] truncate">{p.title}</p>
                        <p className="text-[11px] text-[#687D78]">
                          {up.maxAttempts - up.attemptsUsed}x kesempatan lagi · Berakhir: {up.expiresAt.substring(0, 10)}
                        </p>
                      </div>
                      <button
                        onClick={() => onNavigate(`ujian-${p.id}`)}
                        className="px-3 py-1.5 rounded-xl bg-[#0F9E9A] text-white font-bold text-xs shrink-0 hover:bg-[#0C807D]"
                      >
                        Mulai
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <button
            onClick={() => onNavigate('member-catalog')}
            className="w-full py-2.5 rounded-xl bg-[#E5F5ED] hover:bg-[#0F9E9A] hover:text-white text-[#0F9E9A] font-bold text-xs transition-colors border border-[#A8DDD5] flex items-center justify-center gap-1.5"
          >
            <span>Jelajahi Katalog Lengkap</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 4. Rekomendasi Paket Baru */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-[#304B47]">Rekomendasi Paket Tryout</h3>
            <p className="text-xs text-[#687D78]">Buka akses latihan menggunakan saldo poin Anda</p>
          </div>
          <button
            onClick={() => onNavigate('member-catalog')}
            className="text-xs font-bold text-[#0F9E9A] hover:underline"
          >
            Lihat Semua ({packages.length})
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recommendedPackages.map((pkg) => (
            <div
              key={pkg.id}
              className="bg-white p-6 rounded-3xl border border-[#E3ECE7] hover:border-[#73BDB2] hover:shadow-md transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0F9E9A] bg-[#E5F5ED] px-2.5 py-1 rounded-lg">
                    {pkg.pointsCost} Poin
                  </span>
                  <div className="flex items-center gap-2 text-xs text-[#687D78]">
                    <span>{pkg.totalQuestions} Soal</span>
                    <span>·</span>
                    <span>{pkg.durationMinutes}m</span>
                  </div>
                </div>

                <h4 className="text-sm font-bold text-[#304B47] line-clamp-2">{pkg.title}</h4>
                <p className="text-xs text-[#687D78] line-clamp-2">{pkg.description}</p>
              </div>

              <div className="pt-3 border-t border-[#E3ECE7] flex items-center justify-between">
                <span className="text-[11px] text-[#687D78]">{pkg.maxAttempts}x percobaan</span>
                <button
                  onClick={() => onNavigate('public-package-detail', pkg.id)}
                  className="px-3.5 py-1.5 rounded-xl bg-[#0F9E9A] text-white text-xs font-bold hover:bg-[#0C807D]"
                >
                  Detail & Beli
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
