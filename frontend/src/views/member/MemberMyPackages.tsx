import React from 'react';
import { appStore } from '../../services/store';
import { FolderCheck, Play, Clock, ArrowRight, BookOpen, AlertCircle, CheckCircle2 } from 'lucide-react';

interface MemberMyPackagesProps {
  onNavigate: (view: string, param?: string) => void;
}

export const MemberMyPackages: React.FC<MemberMyPackagesProps> = ({ onNavigate }) => {
  const state = appStore.getState();
  const currentUser = state.currentUser;
  const userPackages = state.userPackages.filter(up => up.userId === currentUser.id);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#304B47]">Paket Tryout Saya</h1>
          <p className="text-xs sm:text-sm text-[#687D78]">
            Daftar paket simulasi yang Anda miliki beserta sisa kuota dan masa aktif pengerjaan.
          </p>
        </div>
        <button
          onClick={() => onNavigate('member-catalog')}
          className="px-4 py-2.5 rounded-xl bg-[#0F9E9A] hover:bg-[#0C807D] text-white font-bold text-xs shadow-xs transition-colors self-start sm:self-auto flex items-center gap-1.5"
        >
          <span>+ Beli Paket Baru</span>
        </button>
      </div>

      {userPackages.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-white border border-[#E3ECE7] space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#F8FAF9] text-[#687D78] flex items-center justify-center mx-auto">
            <BookOpen className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-[#304B47]">Belum Memiliki Paket Aktif</h3>
            <p className="text-xs text-[#687D78] max-w-sm mx-auto">
              Anda memiliki saldo {currentUser.points} poin. Gunakan poin tersebut untuk membuka paket tryout impian Anda.
            </p>
          </div>
          <button
            onClick={() => onNavigate('member-catalog')}
            className="px-5 py-2.5 rounded-xl bg-[#0F9E9A] text-white font-bold text-xs hover:bg-[#0C807D] transition-colors"
          >
            Buka Katalog Tryout Sekarang
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {userPackages.map((up) => {
            const pkg = state.packages.find(p => p.id === up.packageId);
            if (!pkg) return null;

            const remainingAttempts = Math.max(0, up.maxAttempts - up.attemptsUsed);
            const isExpired = up.status === 'expired' || remainingAttempts === 0 || new Date(up.expiresAt).getTime() <= Date.now();

            // Check if active in-progress attempt exists
            const activeAttempt = state.attempts.find(
              a => a.userId === currentUser.id && a.packageId === pkg.id && a.status === 'in_progress'
            );

            return (
              <div
                key={up.id}
                className="bg-white rounded-3xl border border-[#E3ECE7] p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                      isExpired
                        ? 'bg-gray-100 text-gray-600'
                        : 'bg-[#E5F5ED] text-[#0F9E9A]'
                    }`}>
                      {isExpired ? 'Kuota Habis / Kedaluwarsa' : 'Akses Aktif'}
                    </span>
                    <span className="text-xs text-[#687D78]">
                      {pkg.totalQuestions} Soal · {pkg.durationMinutes}m
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#304B47] leading-snug">
                    {pkg.title}
                  </h3>

                  <div className="p-3.5 bg-[#F8FAF9] rounded-2xl border border-[#E3ECE7] text-xs space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-[#687D78]">Sisa Kesempatan:</span>
                      <span className="font-bold text-[#304B47] tabular-nums">{remainingAttempts} dari {up.maxAttempts}x</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#687D78]">Berlaku Hingga:</span>
                      <span className="font-semibold text-[#304B47]">{up.expiresAt.substring(0, 10)}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  {activeAttempt ? (
                    <button
                      onClick={() => onNavigate(`ujian-${pkg.id}`)}
                      className="w-full py-2.5 rounded-xl bg-[#DD6B20] hover:bg-[#c05621] text-white font-bold text-xs transition-colors flex items-center justify-center gap-2 min-h-[44px]"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>Lanjutkan Ujian (Sesi Aktif)</span>
                    </button>
                  ) : !isExpired ? (
                    <button
                      onClick={() => onNavigate(`ujian-${pkg.id}`)}
                      className="w-full py-2.5 rounded-xl bg-[#0F9E9A] hover:bg-[#0C807D] text-white font-bold text-xs transition-colors flex items-center justify-center gap-2 min-h-[44px]"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>Mulai Ujian</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => onNavigate('member-catalog')}
                      className="w-full py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-[#687D78] font-bold text-xs transition-colors"
                    >
                      Perpanjang Akses Paket
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
