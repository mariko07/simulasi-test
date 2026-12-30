import React, { useState, useEffect, useRef } from 'react';
import { formatDateTime } from '../../services/dateFormat';
import { appStore } from '../../services/store';
import { examClient } from '../../services/examClient';
import { authClient } from '../../services/authClient';
import { assetUrl } from '../../services/apiClient';
import { ExamAttempt, ExamPackage, Question } from '../../types';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { 
  Clock, 
  Flag, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle2, 
  AlertCircle, 
  FileText, 
  RotateCcw, 
  ArrowRight, 
  X, 
  Grid, 
  BookOpen, 
  Award,
  Check,
  HelpCircle,
  BarChart3,
  Home
} from 'lucide-react';

interface ExamRoomProps {
  packageId: string;
  attemptId?: string;
  onExit: () => void;
  onNavigateToCatalog: () => void;
}

export const ExamRoom: React.FC<ExamRoomProps> = ({ packageId, attemptId, onExit, onNavigateToCatalog }) => {
  const state = appStore.getState();
  const pkg = state.packages.find(p => p.id === packageId) || state.packages[0];
  const currentUser = state.currentUser;

  // Retrieve or determine question list for this package
  const [questions, setQuestions] = useState<Question[]>([]);
  const [errorMessage, setErrorMessage] = useState('');
  const pendingSave = useRef<Promise<unknown>>(Promise.resolve());
  const serverClockOffset = useRef(0);

  // Mode selection & state tracking
  const [examState, setExamState] = useState<'instructions' | 'in_progress' | 'results'>('instructions');
  const [mode, setMode] = useState<'exam' | 'study'>('exam');
  const [currentAttempt, setCurrentAttempt] = useState<ExamAttempt | null>(null);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState<boolean>(false);

  // Time remaining state
  const [timeRemainingSeconds, setTimeRemainingSeconds] = useState<number>(pkg.durationMinutes * 60);

  // Finish confirmation modal
  const [finishModalOpen, setFinishModalOpen] = useState<boolean>(false);

  // Study mode immediate check
  const [showStudyExplanation, setShowStudyExplanation] = useState<boolean>(false);

  // Results review filter
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong' | 'correct' | 'flagged'>('all');

  // Restore the server-owned attempt after refresh or open a completed result.
  useEffect(() => {
    let mounted = true;
    setQuestions([]);
    setCurrentAttempt(null);
    setCurrentIndex(0);
    setExamState('instructions');
    setErrorMessage('');
    setReviewFilter('all');
    const load = attemptId ? examClient.get(attemptId) : examClient.active(packageId);
    load.then(data => {
      if (!mounted || !data) return;
      if (!attemptId) window.history.replaceState(null, '', `#ujian-${encodeURIComponent(packageId)}/${encodeURIComponent(data.attempt.id)}`);
      setQuestions(data.questions);
      serverClockOffset.current = data.serverNow - Date.now();
      setCurrentAttempt(data.attempt);
      appStore.upsertAttempt(data.attempt);
      setMode(data.attempt.mode);
      setExamState(data.attempt.status === 'completed' ? 'results' : 'in_progress');
      setTimeRemainingSeconds(Math.max(0, Math.floor((data.attempt.deadlineTimestamp - Date.now() - serverClockOffset.current) / 1000)));
    }).catch(() => {});
    return () => { mounted = false; };
  }, [packageId, attemptId]);

  // Countdown timer effect
  useEffect(() => {
    if (examState !== 'in_progress' || mode === 'study' || !currentAttempt) return;

    const interval = setInterval(() => {
      const msLeft = currentAttempt.deadlineTimestamp - Date.now() - serverClockOffset.current;
      const secLeft = Math.floor(msLeft / 1000);

      if (secLeft <= 0) {
        setTimeRemainingSeconds(0);
        clearInterval(interval);
        handleAutoSubmit();
      } else {
        setTimeRemainingSeconds(secLeft);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [examState, mode, currentAttempt]);

  const handleStartExam = async (selectedMode: 'exam' | 'study') => {
    try {
      if (pkg.pointsCost === 0) {
        const session = await authClient.me().catch(() => authClient.guest());
        appStore.setAuthenticatedUser(session.data.user);
      }
      const data = await examClient.start(pkg.id, selectedMode);
      window.history.replaceState(null, '', `#ujian-${encodeURIComponent(pkg.id)}/${encodeURIComponent(data.attempt.id)}`);
      setQuestions(data.questions);
      serverClockOffset.current = data.serverNow - Date.now();
      setMode(data.attempt.mode);
      setCurrentAttempt(data.attempt);
      appStore.upsertAttempt(data.attempt);
      examClient.owned().then(owned => appStore.setExamData(owned, appStore.getState().attempts)).catch(() => {});
      setCurrentIndex(0);
      setExamState('in_progress');
      setTimeRemainingSeconds(Math.max(0, Math.floor((data.attempt.deadlineTimestamp - Date.now() - serverClockOffset.current) / 1000)));
      setErrorMessage('');
    } catch (error) { setErrorMessage(error instanceof Error ? error.message : 'Gagal memulai ujian'); }
  };

  const handleSelectAnswer = (optionId: 'A' | 'B' | 'C' | 'D' | 'E') => {
    if (!currentAttempt || !questions[currentIndex]) return;
    const currentQ = questions[currentIndex];
    pendingSave.current = pendingSave.current.catch(() => {}).then(() => examClient.answer(currentAttempt.id, currentQ.id, optionId));
    pendingSave.current.catch(async error => {
      setErrorMessage(error instanceof Error ? error.message : 'Jawaban belum tersimpan');
      const fresh = await examClient.get(currentAttempt.id).catch(() => null);
      if (fresh) { setCurrentAttempt(fresh.attempt); setQuestions(fresh.questions); }
    });
    
    // Update local state copy
    setCurrentAttempt({
      ...currentAttempt,
      answers: {
        ...currentAttempt.answers,
        [currentQ.id]: optionId
      }
    });

  };

  const handleToggleFlag = () => {
    if (!currentAttempt || !questions[currentIndex]) return;
    const currentQ = questions[currentIndex];
    const isFlagged = currentAttempt.flaggedQuestionIds.includes(currentQ.id);
    pendingSave.current = pendingSave.current.catch(() => {}).then(() => examClient.flag(currentAttempt.id, currentQ.id, !isFlagged));
    pendingSave.current.catch(error => setErrorMessage(error instanceof Error ? error.message : 'Penanda belum tersimpan'));
    setCurrentAttempt({
      ...currentAttempt,
      flaggedQuestionIds: isFlagged
        ? currentAttempt.flaggedQuestionIds.filter(id => id !== currentQ.id)
        : [...currentAttempt.flaggedQuestionIds, currentQ.id]
    });
  };

  const handleAutoSubmit = async () => {
    if (!currentAttempt) return;
    try { await pendingSave.current; const data = await examClient.submit(currentAttempt.id); setCurrentAttempt(data.attempt); setQuestions(data.questions); appStore.upsertAttempt(data.attempt); setExamState('results'); }
    catch (error) { setErrorMessage(error instanceof Error ? error.message : 'Gagal mengirim ujian'); }
  };

  const handleConfirmFinish = async () => {
    if (!currentAttempt) return;
    setFinishModalOpen(false);
    await handleAutoSubmit();
  };

  const currentQ = questions[currentIndex];
  const answeredCount = currentAttempt ? Object.keys(currentAttempt.answers).length : 0;
  const unansweredCount = questions.length - answeredCount;
  const flaggedCount = currentAttempt ? currentAttempt.flaggedQuestionIds.length : 0;

  // Format time display MM:SS
  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // --- 1. INSTRUCTIONS SCREEN ---
  if (examState === 'instructions') {
    return (
      <div className="max-w-[800px] mx-auto px-4 py-8 space-y-8">
        {errorMessage && <p role="alert" className="p-3 rounded-xl bg-red-50 text-red-700 text-xs">{errorMessage}</p>}
        <div className="flex items-center justify-between pb-4 border-b border-[#E3ECE7]">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-[#0F9E9A] text-white flex items-center justify-center font-bold text-sm">
              S
            </span>
            <span className="font-extrabold text-[#304B47] text-lg">Ruang Ujian CBT</span>
          </div>
          <button
            onClick={onExit}
            className="text-xs font-semibold text-[#687D78] hover:text-[#304B47] px-3 py-1.5 rounded-lg border border-[#E3ECE7]"
          >
            Kembali ke Katalog
          </button>
        </div>

        <div className="p-8 rounded-3xl bg-white border border-[#E3ECE7] shadow-sm space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-bold text-[#0F9E9A] bg-[#E5F5ED] px-3 py-1 rounded-full border border-[#A8DDD5]">
              Petunjuk Pengerjaan Resmi
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#304B47]">
              {pkg.title}
            </h1>
            <p className="text-xs sm:text-sm text-[#687D78]">
              Harap baca seluruh instruksi di bawah ini sebelum menekan tombol mulai.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-[#F8FAF9] border border-[#E3ECE7] text-center text-xs">
            <div>
              <span className="text-[#687D78] block">Jumlah Soal</span>
              <span className="text-base font-bold text-[#304B47] tabular-nums">{questions.length || pkg.totalQuestions} Butir</span>
            </div>
            <div>
              <span className="text-[#687D78] block">Durasi Resmi</span>
              <span className="text-base font-bold text-[#304B47] tabular-nums">{pkg.durationMinutes} Menit</span>
            </div>
            <div>
              <span className="text-[#687D78] block">Masa Akses</span>
              <span className="text-base font-bold text-[#304B47]">{pkg.accessDays} Hari</span>
            </div>
            <div>
              <span className="text-[#687D78] block">Kuota Ujian</span>
              <span className="text-base font-bold text-[#304B47]">{pkg.maxAttempts}x Attempt</span>
            </div>
          </div>

          <div className="space-y-3 text-xs sm:text-sm text-[#304B47] leading-relaxed">
            <h3 className="font-bold text-[#304B47]">Aturan Pengerjaan:</h3>
            <ul className="space-y-2">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#0F9E9A] shrink-0 mt-0.5" />
                <span>Timer berjalan mundur secara otomatis saat ujian dimulai. Bila waktu habis, jawaban tersimpan akan otomatis terkirim.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#0F9E9A] shrink-0 mt-0.5" />
                <span>Setiap jawaban Anda tersimpan otomatis di server. Jika koneksi terputus, Anda dapat melanjutkan sesi setelah tersambung kembali.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#0F9E9A] shrink-0 mt-0.5" />
                <span>Gunakan fitur <strong>Tandai Ragu-ragu</strong> untuk nomor yang ingin Anda tinjau kembali sebelum submit final.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#0F9E9A] shrink-0 mt-0.5" />
                <span>Kunci jawaban dan analisis pembahasan akan dibuka lengkap sesudah Anda menekan tombol Selesai Ujian.</span>
              </li>
            </ul>
          </div>

          <div className="pt-4 border-t border-[#E3ECE7] flex flex-col sm:flex-row items-center gap-3">
            <button
              onClick={() => handleStartExam('exam')}
              className="w-full sm:flex-1 py-3.5 rounded-2xl bg-[#0F9E9A] hover:bg-[#0C807D] text-white font-bold text-sm shadow-xs transition-colors flex items-center justify-center gap-2 min-h-[48px]"
            >
              <span>Mulai Ujian (Mode Timer Resmi)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleStartExam('study')}
              className="w-full sm:w-auto px-5 py-3.5 rounded-2xl bg-[#F8FAF9] hover:bg-[#E5F5ED] text-[#0F9E9A] font-semibold text-xs border border-[#A8DDD5] transition-colors min-h-[48px]"
            >
              Mode Belajar (Tanpa Timer)
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- 3. RESULTS & EXPLANATION SCREEN ---
  if (examState === 'results' && currentAttempt) {
    const filteredQuestions = questions.filter(q => {
      const chosen = currentAttempt.answers[q.id];
      const isCorrect = currentAttempt.correctQuestionIds?.includes(q.id) ?? chosen === q.correctOptionId;
      const isFlagged = currentAttempt.flaggedQuestionIds.includes(q.id);

      if (reviewFilter === 'wrong') return !isCorrect && chosen !== undefined;
      if (reviewFilter === 'correct') return isCorrect;
      if (reviewFilter === 'flagged') return isFlagged;
      return true;
    });

    return (
      <div className="max-w-[1000px] mx-auto px-4 py-8 space-y-10">
        {/* Top Bar */}
        <div className="flex items-center justify-between pb-4 border-b border-[#E3ECE7]">
          <div>
            <span className="text-xs font-bold text-[#0F9E9A]">Laporan Evaluasi Hasil</span>
            <h1 className="text-xl font-extrabold text-[#304B47]">{pkg.title}</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onExit}
              className="px-4 py-2 rounded-xl text-xs font-bold text-[#304B47] bg-white border border-[#E3ECE7] hover:bg-[#F8FAF9] transition-colors"
            >
              Ke Dashboard
            </button>
            <button
              onClick={onNavigateToCatalog}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#0F9E9A] hover:bg-[#0C807D] transition-colors"
            >
              Pilih Paket Lain
            </button>
          </div>
        </div>

        {/* Scoreboard Hero Card */}
        <div className="p-8 rounded-3xl bg-white border border-[#E3ECE7] shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-[#E3ECE7]">
            <div className="space-y-1 text-center md:text-left">
              <span className="text-xs font-bold text-[#687D78] uppercase tracking-wider">Perolehan Nilai Akhir</span>
              <div className="flex items-baseline justify-center md:justify-start gap-2">
                <span className="text-5xl font-black text-[#0F9E9A] font-mono tabular-nums">
                  {currentAttempt.totalScore}
                </span>
                <span className="text-base text-[#687D78]">/ {currentAttempt.maxScore}</span>
              </div>
              <p className="text-xs text-[#687D78]">
                Diselesaikan pada: {currentAttempt.completedAt ? formatDateTime(currentAttempt.completedAt) : 'Baru saja'}
              </p>
            </div>

            <div className="flex flex-col items-center md:items-end gap-2">
              <span className={`px-4 py-1.5 rounded-full text-xs font-bold ${
                currentAttempt.passingGradeReached
                  ? 'bg-[#E5F5ED] text-[#0F9E9A] border border-[#A8DDD5]'
                  : 'bg-[#FFE5D6] text-[#DD6B20] border border-[#FBD38D]'
              }`}>
                {currentAttempt.passingGradeReached ? 'Lolos Ambang Batas' : 'Perlu Peningkatan Latihan'}
              </span>
              <span className="text-[11px] text-[#687D78]">
                *Simulasi skor internal, bukan penentu kelulusan instansi resmi.
              </span>
            </div>
          </div>

          {/* Stat Badges: Benar, Salah, Kosong, Waktu */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div className="p-4 rounded-2xl bg-[#E5F5ED] border border-[#A8DDD5]">
              <span className="text-xs font-bold text-[#0F9E9A] block">Jawaban Benar</span>
              <span className="text-2xl font-black text-[#0F9E9A] tabular-nums font-mono">
                {currentAttempt.correctCount}
              </span>
            </div>
            <div className="p-4 rounded-2xl bg-[#FBE3EA] border border-[#F6C8D5]">
              <span className="text-xs font-bold text-red-700 block">Jawaban Salah</span>
              <span className="text-2xl font-black text-red-700 tabular-nums font-mono">
                {currentAttempt.wrongCount}
              </span>
            </div>
            <div className="p-4 rounded-2xl bg-[#F8FAF9] border border-[#E3ECE7]">
              <span className="text-xs font-bold text-[#687D78] block">Tidak Dijawab</span>
              <span className="text-2xl font-black text-[#687D78] tabular-nums font-mono">
                {currentAttempt.emptyCount}
              </span>
            </div>
            <div className="p-4 rounded-2xl bg-[#E1EFFB] border border-[#BEE3F8]">
              <span className="text-xs font-bold text-[#2B6CB0] block">Waktu Terpakai</span>
              <span className="text-xl font-black text-[#2B6CB0] tabular-nums font-mono mt-1 block">
                {Math.floor(currentAttempt.timeSpentSeconds / 60)}m {currentAttempt.timeSpentSeconds % 60}s
              </span>
            </div>
          </div>

          {/* Section-by-Section Breakdown */}
          {currentAttempt.sectionBreakdown && currentAttempt.sectionBreakdown.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-[#E3ECE7]">
              <h3 className="text-sm font-bold text-[#304B47]">Rincian Skor Per Subtes Ujian:</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {currentAttempt.sectionBreakdown.map((sec, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-[#F8FAF9] border border-[#E3ECE7] space-y-1">
                    <div className="flex justify-between text-xs font-bold text-[#304B47]">
                      <span className="truncate">{sec.section}</span>
                      <span className="tabular-nums font-mono">{sec.score}/{sec.maxScore}</span>
                    </div>
                    {sec.passingScore && (
                      <p className="text-[11px] text-[#687D78]">
                        Target PG: {sec.passingScore} ({sec.passed ? '✓ Tercapai' : '✕ Belum'})
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Topic Strengths & Improvement */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-[#E5F5ED] border border-[#A8DDD5] space-y-1">
              <span className="text-xs font-bold text-[#0F9E9A]">Materi yang Dikuasai:</span>
              <p className="text-xs text-[#304B47]">
                {currentAttempt.strongTopics.length > 0
                  ? currentAttempt.strongTopics.join(', ')
                  : 'Pertahankan fokus latihan di seluruh materi.'}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#FFE5D6] border border-[#FBD38D] space-y-1">
              <span className="text-xs font-bold text-[#DD6B20]">Materi Perlu Latihan Ulang:</span>
              <p className="text-xs text-[#304B47]">
                {currentAttempt.weakTopics.length > 0
                  ? currentAttempt.weakTopics.join(', ')
                  : 'Sangat baik! Terus asah kecepatan menjawab.'}
              </p>
            </div>
          </div>
        </div>

        {/* PEMBAHASAN DETAIL SECTION */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-xl font-extrabold text-[#304B47]">
              Pembahasan Menyeluruh Soal ({filteredQuestions.length})
            </h2>

            {/* Filter Buttons */}
            <div className="flex items-center gap-1.5 p-1 bg-white rounded-xl border border-[#E3ECE7] text-xs">
              <button
                onClick={() => setReviewFilter('all')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                  reviewFilter === 'all' ? 'bg-[#0F9E9A] text-white shadow-xs' : 'text-[#687D78] hover:text-[#304B47]'
                }`}
              >
                Semua ({questions.length})
              </button>
              <button
                onClick={() => setReviewFilter('wrong')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                  reviewFilter === 'wrong' ? 'bg-red-600 text-white shadow-xs' : 'text-[#687D78] hover:text-[#304B47]'
                }`}
              >
                Salah ({currentAttempt.wrongCount})
              </button>
              <button
                onClick={() => setReviewFilter('correct')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                  reviewFilter === 'correct' ? 'bg-emerald-600 text-white shadow-xs' : 'text-[#687D78] hover:text-[#304B47]'
                }`}
              >
                Benar ({currentAttempt.correctCount})
              </button>
              <button
                onClick={() => setReviewFilter('flagged')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                  reviewFilter === 'flagged' ? 'bg-amber-600 text-white shadow-xs' : 'text-[#687D78] hover:text-[#304B47]'
                }`}
              >
                Ragu ({currentAttempt.flaggedQuestionIds.length})
              </button>
            </div>
          </div>

          <div className="space-y-6">
            {filteredQuestions.map((q, idx) => {
              const userAns = currentAttempt.answers[q.id];
              const isCorrect = currentAttempt.correctQuestionIds?.includes(q.id) ?? userAns === q.correctOptionId;
              const isFlagged = currentAttempt.flaggedQuestionIds.includes(q.id);

              return (
                <div
                  key={q.id}
                  className="p-6 rounded-3xl bg-white border border-[#E3ECE7] space-y-4 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-[#F8FAF9] border border-[#E3ECE7] text-[#304B47] flex items-center justify-center font-bold text-xs">
                        {idx + 1}
                      </span>
                      <span className="text-xs font-bold text-[#0F9E9A] bg-[#E5F5ED] px-2.5 py-0.5 rounded-md">
                        {q.section} · {q.subTopic}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {isFlagged && (
                        <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                          Ragu-ragu
                        </span>
                      )}
                      <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                        isCorrect
                          ? 'bg-[#E5F5ED] text-[#0F9E9A] border border-[#A8DDD5]'
                          : userAns
                          ? 'bg-[#FBE3EA] text-red-700 border border-[#F6C8D5]'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {isCorrect ? 'Jawaban Benar' : userAns ? 'Jawaban Keliru' : 'Kosong'}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm font-semibold text-[#304B47] leading-relaxed">
                    {q.text}
                  </p>
                  {q.imageUrl && <img src={assetUrl(q.imageUrl)} alt="Gambar pendukung soal" className="max-w-full max-h-72 object-contain rounded-2xl border border-[#E3ECE7]" />}

                  <div className="space-y-2 pl-1">
                    {q.options.map((opt) => {
                      const isChosen = userAns === opt.id;
                      const isKey = q.correctOptionId === opt.id;

                      let optClass = 'bg-[#F8FAF9] border-[#E3ECE7] text-[#687D78]';
                      if (isKey) {
                        optClass = 'bg-[#E5F5ED] border-[#A8DDD5] text-[#0F9E9A] font-bold';
                      } else if (isChosen && !isKey) {
                        optClass = 'bg-[#FBE3EA] border-[#F6C8D5] text-red-700 font-semibold';
                      }

                      return (
                        <div
                          key={opt.id}
                          className={`p-3 rounded-xl border text-xs flex items-start justify-between gap-3 ${optClass}`}
                        >
                          <div className="flex items-start gap-2.5">
                            <span className="font-bold w-4">{opt.id}.</span>
                            <span className="space-y-1.5">
                              {opt.imageUrl && <img src={assetUrl(opt.imageUrl)} alt={`Pilihan ${opt.id}`} className="max-h-28 object-contain rounded-lg border border-[#E3ECE7] bg-white" />}
                              {opt.text && <span className="block">{opt.text}</span>}
                            </span>
                          </div>
                          <div className="shrink-0 text-[11px]">
                            {isKey && <span className="text-[#0F9E9A] font-bold">✓ Kunci Jawaban</span>}
                            {isChosen && !isKey && <span className="text-red-700 font-bold">✕ Pilihan Anda</span>}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F8FAF9] border border-[#E3ECE7] text-xs text-[#304B47] space-y-1 leading-relaxed">
                    <p className="font-bold text-[#0F9E9A]">Rasionalisasi Pembahasan:</p>
                    <p>{q.explanation}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // --- 2. IN-PROGRESS ACTIVE EXAM SCREEN ---
  return (
    <div className="min-h-screen bg-white text-[#304B47] flex flex-col">
      {errorMessage && <p role="alert" className="p-3 bg-red-50 text-red-700 text-xs text-center">{errorMessage}</p>}
      {/* Sticky Top Exam Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#E3ECE7] px-4 sm:px-6 py-3 shadow-xs">
        <div className="max-w-[1200px] mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-xl bg-[#0F9E9A] text-white flex items-center justify-center font-bold text-sm">
              S
            </span>
            <div>
              <p className="text-xs sm:text-sm font-bold text-[#304B47] leading-none truncate max-w-[200px] sm:max-w-xs">
                {pkg.title}
              </p>
              <p className="text-[11px] text-[#687D78] mt-0.5">
                {mode === 'study' ? 'Mode Belajar (Tanpa Timer)' : 'Simulasi CAT Terjadwal'}
              </p>
            </div>
          </div>

          {/* Central Countdown Timer */}
          {mode === 'exam' && (
            <div className={`flex items-center gap-2 px-4 py-2 rounded-2xl font-mono text-base sm:text-lg font-black tracking-wider border shadow-2xs ${
              timeRemainingSeconds < 180
                ? 'bg-red-50 text-red-600 border-red-300 animate-pulse'
                : 'bg-[#F8FAF9] text-[#0F9E9A] border-[#A8DDD5]'
            }`}>
              <Clock className="w-4 h-4 shrink-0" />
              <span className="tabular-nums">{formatTimer(timeRemainingSeconds)}</span>
            </div>
          )}

          <div className="flex items-center gap-2">
            {/* Mobile Question Palette Toggle */}
            <button
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-white border border-[#E3ECE7] text-[#304B47] text-xs font-bold flex items-center gap-1.5"
            >
              <Grid className="w-4 h-4" />
              <span>{currentIndex + 1}/{questions.length}</span>
            </button>

            {/* Selesai Ujian Button */}
            <button
              onClick={() => setFinishModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-[#0F9E9A] hover:bg-[#0C807D] text-white font-bold text-xs sm:text-sm shadow-xs transition-colors"
            >
              Selesai Ujian
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout: Split Screen on Laptop */}
      <main className="flex-1 max-w-[1200px] w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (8 cols): Question Canvas */}
        <div className="lg:col-span-8 bg-white p-6 sm:p-8 rounded-3xl border border-[#E3ECE7] shadow-sm space-y-6">
          {/* Question Meta Bar */}
          <div className="flex items-center justify-between pb-4 border-b border-[#E3ECE7]">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-xl bg-[#E5F5ED] text-[#0F9E9A] font-bold text-xs">
                Soal Nomor {currentIndex + 1} dari {questions.length}
              </span>
              <span className="text-xs text-[#687D78] hidden sm:inline">
                {currentQ?.section} · {currentQ?.subTopic}
              </span>
            </div>

            {/* Flag / Ragu-ragu Checkbox */}
            <button
              type="button"
              onClick={handleToggleFlag}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                currentAttempt?.flaggedQuestionIds.includes(currentQ?.id)
                  ? 'bg-amber-100 text-amber-800 border-amber-300'
                  : 'bg-[#F8FAF9] text-[#687D78] border-[#E3ECE7] hover:border-amber-300'
              }`}
            >
              <Flag className="w-3.5 h-3.5" />
              <span>Ragu-ragu</span>
            </button>
          </div>

          {/* Question Text */}
          <div className="text-base sm:text-lg font-semibold text-[#304B47] leading-relaxed">
            {currentQ?.text}
          </div>
          {currentQ?.imageUrl && <img src={assetUrl(currentQ.imageUrl)} alt="Gambar pendukung soal" className="max-w-full max-h-96 object-contain rounded-2xl border border-[#E3ECE7]" />}

          {/* Options List */}
          <div className="space-y-3 pt-2">
            {currentQ?.options.map((opt) => {
              const isSelected = currentAttempt?.answers[currentQ.id] === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectAnswer(opt.id)}
                  className={`w-full p-4 rounded-2xl border text-left text-sm sm:text-base transition-all flex items-start gap-3.5 ${
                    isSelected
                      ? 'bg-[#E5F5ED] border-[#0F9E9A] text-[#304B47] shadow-xs ring-1 ring-[#0F9E9A]'
                      : 'bg-white border-[#E3ECE7] text-[#304B47] hover:bg-[#F8FAF9]'
                  }`}
                >
                  <span className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 transition-colors ${
                    isSelected ? 'bg-[#0F9E9A] text-white' : 'bg-[#F8FAF9] text-[#687D78] border border-[#E3ECE7]'
                  }`}>
                    {opt.id}
                  </span>
                  <span className="flex-1 leading-snug pt-0.5 space-y-2">
                    {opt.imageUrl && <img src={assetUrl(opt.imageUrl)} alt={`Pilihan ${opt.id}`} className="max-w-full max-h-40 object-contain rounded-xl border border-[#E3ECE7] bg-white" />}
                    {opt.text && <span className="block">{opt.text}</span>}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Nav Buttons (Previous / Next) */}
          <div className="flex items-center justify-between pt-6 border-t border-[#E3ECE7]">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => {
                setCurrentIndex(currentIndex - 1);
                setShowStudyExplanation(false);
              }}
              className="px-5 py-2.5 rounded-xl border border-[#E3ECE7] text-xs font-bold text-[#687D78] hover:bg-[#F8FAF9] disabled:opacity-40 disabled:hover:bg-transparent transition-colors flex items-center gap-1.5 min-h-[44px]"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Sebelumnya</span>
            </button>

            <span className="text-xs font-bold text-[#687D78]">
              {currentIndex + 1} / {questions.length}
            </span>

            {currentIndex < questions.length - 1 ? (
              <button
                type="button"
                onClick={() => {
                  setCurrentIndex(currentIndex + 1);
                  setShowStudyExplanation(false);
                }}
                className="px-5 py-2.5 rounded-xl bg-[#0F9E9A] hover:bg-[#0C807D] text-white text-xs font-bold transition-colors flex items-center gap-1.5 min-h-[44px] shadow-xs"
              >
                <span>Berikutnya</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setFinishModalOpen(true)}
                className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors flex items-center gap-1.5 min-h-[44px] shadow-xs"
              >
                <span>Selesai & Kumpul</span>
                <Check className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Right Column (4 cols): Desktop Question Palette Navigator */}
        <div className="hidden lg:block lg:col-span-4 bg-white p-6 rounded-3xl border border-[#E3ECE7] shadow-sm space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-[#E3ECE7]">
            <h3 className="text-sm font-bold text-[#304B47]">Lembar Nomor Soal</h3>
            <span className="text-xs text-[#687D78] tabular-nums">
              {answeredCount} dijawab
            </span>
          </div>

          {/* Palette Indicators Legend */}
          <div className="grid grid-cols-3 gap-2 text-[11px] text-[#687D78] pb-2">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-md bg-[#E5F5ED] border border-[#0F9E9A]" />
              <span>Dijawab</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-md bg-amber-100 border border-amber-400" />
              <span>Ragu-ragu</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-md bg-white border border-[#E3ECE7]" />
              <span>Belum</span>
            </div>
          </div>

          {/* Question Grid Buttons */}
          <div className="grid grid-cols-5 gap-2 max-h-[380px] overflow-y-auto p-1">
            {questions.map((q, idx) => {
              const isAnswered = !!currentAttempt?.answers[q.id];
              const isFlagged = currentAttempt?.flaggedQuestionIds.includes(q.id);
              const isCurrent = currentIndex === idx;

              let btnStyle = 'bg-white border-[#E3ECE7] text-[#687D78] hover:border-[#0F9E9A]';
              if (isFlagged) {
                btnStyle = 'bg-amber-100 border-amber-400 text-amber-900 font-bold';
              } else if (isAnswered) {
                btnStyle = 'bg-[#E5F5ED] border-[#0F9E9A] text-[#0F9E9A] font-bold';
              }

              return (
                <button
                  key={q.id}
                  onClick={() => {
                    setCurrentIndex(idx);
                    setShowStudyExplanation(false);
                  }}
                  className={`h-10 rounded-xl border text-xs font-semibold flex items-center justify-center transition-all ${btnStyle} ${
                    isCurrent ? 'ring-2 ring-[#0F9E9A] font-black' : ''
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[#E3ECE7] space-y-2">
            <button
              onClick={() => setFinishModalOpen(true)}
              className="w-full py-3 rounded-xl bg-[#0F9E9A] hover:bg-[#0C807D] text-white font-bold text-xs shadow-xs transition-colors"
            >
              Selesai Ujian Sekarang
            </button>
          </div>
        </div>
      </main>

      {/* Mobile Slide-Over Drawer for Question Palette */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-2xs" onClick={() => setMobileDrawerOpen(false)} />
          <div className="relative ml-auto w-72 bg-white h-full p-5 shadow-2xl flex flex-col justify-between z-10">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#E3ECE7]">
                <h3 className="text-sm font-bold text-[#304B47]">Nomor Soal</h3>
                <button onClick={() => setMobileDrawerOpen(false)} className="p-1 text-[#687D78]">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2 max-h-[70vh] overflow-y-auto">
                {questions.map((q, idx) => {
                  const isAnswered = !!currentAttempt?.answers[q.id];
                  const isFlagged = currentAttempt?.flaggedQuestionIds.includes(q.id);
                  const isCurrent = currentIndex === idx;

                  let style = 'bg-white border-[#E3ECE7] text-[#687D78]';
                  if (isFlagged) style = 'bg-amber-100 border-amber-400 text-amber-900 font-bold';
                  else if (isAnswered) style = 'bg-[#E5F5ED] border-[#0F9E9A] text-[#0F9E9A] font-bold';

                  return (
                    <button
                      key={q.id}
                      onClick={() => {
                        setCurrentIndex(idx);
                        setMobileDrawerOpen(false);
                      }}
                      className={`h-10 rounded-xl border text-xs font-semibold flex items-center justify-center ${style} ${
                        isCurrent ? 'ring-2 ring-[#0F9E9A]' : ''
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              onClick={() => {
                setMobileDrawerOpen(false);
                setFinishModalOpen(true);
              }}
              className="w-full py-3 rounded-xl bg-[#0F9E9A] text-white font-bold text-xs"
            >
              Selesai Ujian
            </button>
          </div>
        </div>
      )}

      {/* Confirmation Modal to Finish Exam */}
      <ConfirmModal
        isOpen={finishModalOpen}
        onClose={() => setFinishModalOpen(false)}
        onConfirm={handleConfirmFinish}
        title="Konfirmasi Selesai Ujian"
        description={
          <div className="space-y-3">
            <p>Apakah Anda yakin ingin mengakhiri sesi pengerjaan ujian sekarang?</p>
            <div className="p-3.5 bg-[#F8FAF9] rounded-xl border border-[#E3ECE7] text-xs space-y-1.5">
              <div className="flex justify-between">
                <span>Soal Dijawab:</span>
                <span className="font-bold text-[#0F9E9A]">{answeredCount} butir</span>
              </div>
              <div className="flex justify-between">
                <span>Belum Dijawab:</span>
                <span className="font-bold text-red-600">{unansweredCount} butir</span>
              </div>
              <div className="flex justify-between">
                <span>Ditandai Ragu-ragu:</span>
                <span className="font-bold text-amber-700">{flaggedCount} butir</span>
              </div>
            </div>
            {unansweredCount > 0 && (
              <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                Perhatian: Terdapat {unansweredCount} butir soal yang belum Anda jawab.
              </div>
            )}
          </div>
        }
        confirmText="Ya, Selesai & Kirim"
        cancelText="Kembali Mengerjakan"
      />
    </div>
  );
};
