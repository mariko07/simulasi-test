import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { Check, Clock, Lightbulb, MousePointer2, X } from 'lucide-react';
import { SimulasiTestLogo } from '../common/SimulasiTestLogo';

const EASE = [0.22, 1, 0.36, 1] as const;

const QUESTIONS = [
  {
    subtest: 'TWK · Pancasila',
    text: 'Sikap toleransi antarumat beragama merupakan cerminan pengamalan sila...',
    options: ['Ketuhanan Yang Maha Esa', 'Kemanusiaan yang Adil dan Beradab', 'Persatuan Indonesia', 'Keadilan Sosial'],
    answer: 0,
    chosen: 0,
  },
  {
    subtest: 'TIU · Deret Angka',
    text: 'Angka berikutnya dari deret 3, 6, 12, 24, ... adalah',
    options: ['30', '36', '48', '54'],
    answer: 2,
    chosen: 1,
  },
  {
    subtest: 'TWK · Bhinneka Tunggal Ika',
    text: 'Semboyan Bhinneka Tunggal Ika diambil dari kitab...',
    options: ['Negarakertagama', 'Sutasoma', 'Pararaton', 'Arjunawiwaha'],
    answer: 1,
    chosen: 1,
  },
];

/** The review screen explains the one question the demo gets wrong. */
const WRONG = QUESTIONS.findIndex((item) => item.chosen !== item.answer);
const REASON = 'Deret ini tidak ditambah 12, tetapi dikali 2: 3, 6, 12, 24. Jadi angka berikutnya 24 × 2 = 48.';
const CORRECT = QUESTIONS.filter((item) => item.chosen === item.answer).length;

/** How long each phase stays on screen, in milliseconds. */
const PHASE_MS = { read: 1700, picked: 1300, done: 2400, review: 10000 };

/**
 * A looping, non-interactive preview of the exam room for the home hero:
 * the timer runs, answers get picked, then a score and an explanation of the wrong answer.
 * It stops while off screen, and stays still for users who prefer reduced motion.
 */
export const HeroExamDemo: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const reduceMotion = useReducedMotion();
  const playing = inView && !reduceMotion;

  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<keyof typeof PHASE_MS>('read');
  const [seconds, setSeconds] = useState(15 * 60);

  useEffect(() => {
    if (!playing) return;
    const tick = window.setInterval(() => setSeconds((value) => (value > 0 ? value - 1 : 15 * 60)), 1000);
    return () => window.clearInterval(tick);
  }, [playing]);

  useEffect(() => {
    if (!playing) return;
    const timeout = window.setTimeout(() => {
      if (phase === 'read') setPhase('picked');
      else if (phase === 'picked' && index < QUESTIONS.length - 1) {
        setIndex(index + 1);
        setPhase('read');
      } else if (phase === 'picked') setPhase('done');
      else if (phase === 'done') setPhase('review');
      else {
        setIndex(0);
        setPhase('read');
        setSeconds(15 * 60);
      }
    }, PHASE_MS[phase]);
    return () => window.clearTimeout(timeout);
  }, [playing, phase, index]);

  const question = QUESTIONS[index];
  const answered = phase === 'read' ? index : index + 1;
  const finished = phase === 'done' || phase === 'review';
  const clock = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

  return (
    <div
      ref={ref}
      role="img"
      aria-label="Contoh ruang ujian ZonaTest.id: soal pilihan ganda bertimer, lalu skor dan pembahasan jawaban yang salah"
      className="overflow-hidden rounded-2xl bg-white text-[#304B47] shadow-2xl shadow-black/20 select-none"
    >
      <div aria-hidden="true">
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-[#E3ECE7]">
          <div className="flex items-center gap-2.5 min-w-0">
            <SimulasiTestLogo showText={false} size="sm" />
            <div className="min-w-0">
              <p className="text-xs sm:text-[13px] font-bold leading-tight truncate">Tryout CPNS SKD</p>
              <p className="text-[10px] sm:text-[11px] text-[#687D78]">Simulasi CAT</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#A8DDD5] bg-[#F8FAF9] text-[#0F9E9A] font-mono font-bold text-sm tabular-nums">
            <Clock className="w-3.5 h-3.5" />
            {clock}
          </div>
        </div>

        {/* Fixed height, so the card never jumps between questions */}
        <div className="relative h-[292px] sm:h-[318px] px-4 sm:px-5 py-4">
          <AnimatePresence mode="wait" initial={false}>
            {phase === 'done' ? (
              <motion.div
                key="done"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35, ease: EASE }}
                className="h-full flex flex-col items-center justify-center text-center gap-3"
              >
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.1 }}
                  className="w-16 h-16 rounded-full bg-[#0F9E9A] text-white flex items-center justify-center"
                >
                  <Check className="w-8 h-8" strokeWidth={3} />
                </motion.span>
                <p className="text-lg font-extrabold">Ujian Selesai</p>
                <p className="text-sm font-bold">
                  <span className="text-emerald-600">{CORRECT} benar</span>
                  <span className="text-[#687D78]"> · </span>
                  <span className="text-red-600">{QUESTIONS.length - CORRECT} salah</span>
                </p>
                <p className="text-xs text-[#687D78]">Membuka pembahasan...</p>
              </motion.div>
            ) : phase === 'review' ? (
              <motion.div
                key="review"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.35, ease: EASE }}
              >
                <div className="flex items-center gap-2 mb-2.5">
                  <span className="px-2.5 py-1 rounded-full bg-red-50 text-red-700 text-[10px] sm:text-[11px] font-bold whitespace-nowrap">
                    Review soal {WRONG + 1}
                  </span>
                  <span className="text-[10px] sm:text-[11px] text-[#687D78] truncate">{QUESTIONS[WRONG].subtest}</span>
                </div>
                <p className="text-xs sm:text-[13px] font-semibold truncate mb-2.5">{QUESTIONS[WRONG].text}</p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl border border-red-300 bg-red-50 text-xs sm:text-[13px]">
                    <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-md bg-red-500 text-white flex items-center justify-center shrink-0">
                      <X className="w-3.5 h-3.5" strokeWidth={3} />
                    </span>
                    <span className="truncate">Jawabanmu: <strong>{QUESTIONS[WRONG].options[QUESTIONS[WRONG].chosen]}</strong></span>
                  </div>
                  <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl border border-emerald-300 bg-emerald-50 text-xs sm:text-[13px]">
                    <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-md bg-emerald-500 text-white flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" strokeWidth={3} />
                    </span>
                    <span className="truncate">Jawaban benar: <strong>{QUESTIONS[WRONG].options[QUESTIONS[WRONG].answer]}</strong></span>
                  </div>
                </div>
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.7, ease: EASE }}
                  className="mt-2.5 p-3 rounded-xl border border-amber-200 bg-amber-50"
                >
                  <p className="flex items-center gap-1.5 text-[11px] font-extrabold text-amber-800 mb-1">
                    <Lightbulb className="w-3.5 h-3.5" />
                    Kenapa salah?
                  </p>
                  <p className="text-[11px] sm:text-xs leading-relaxed">{REASON}</p>
                </motion.div>
              </motion.div>
            ) : (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: 28 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -28 }}
                transition={{ duration: 0.3, ease: EASE }}
              >
                <div className="flex items-center gap-2 mb-2.5">
                  <span className="px-2.5 py-1 rounded-full bg-[#E6F7F6] text-[#0F9E9A] text-[10px] sm:text-[11px] font-bold whitespace-nowrap">
                    Soal {index + 1} dari {QUESTIONS.length}
                  </span>
                  <span className="text-[10px] sm:text-[11px] text-[#687D78] truncate">{question.subtest}</span>
                </div>
                <p className="text-[13px] sm:text-sm font-semibold leading-snug h-10 line-clamp-2 mb-3">{question.text}</p>
                <div className="space-y-2">
                  {question.options.map((option, i) => {
                    const picked = phase === 'picked' && i === question.chosen;
                    return (
                      <motion.div
                        key={option}
                        animate={{ scale: picked ? [1, 0.97, 1] : 1 }}
                        transition={{ duration: 0.3 }}
                        className={`relative flex items-center gap-2.5 px-3 py-2 sm:py-2.5 rounded-xl border text-xs sm:text-[13px] transition-colors duration-200 ${
                          picked ? 'border-[#0F9E9A] bg-[#E6F7F6]' : 'border-[#E3ECE7]'
                        }`}
                      >
                        <span
                          className={`w-5 h-5 sm:w-6 sm:h-6 rounded-md flex items-center justify-center text-[10px] font-bold shrink-0 transition-colors duration-200 ${
                            picked ? 'bg-[#0F9E9A] text-white' : 'bg-[#F8FAF9] text-[#687D78]'
                          }`}
                        >
                          {'ABCD'[i]}
                        </span>
                        <span className="truncate">{option}</span>
                        {/* The pointer glides in, then "clicks" the answer */}
                        {i === question.chosen && playing && (
                          <motion.span
                            initial={{ opacity: 0, x: 60, y: 40 }}
                            animate={{ opacity: 1, x: 0, y: 0 }}
                            transition={{ duration: 0.9, delay: 0.6, ease: EASE }}
                            className="absolute right-8 top-1/2 text-[#304B47]"
                          >
                            <MousePointer2 className="w-5 h-5 fill-white drop-shadow" />
                          </motion.span>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-2 px-4 sm:px-5 py-3 border-t border-[#E3ECE7] bg-[#F8FAF9]">
          {QUESTIONS.map((item, i) => {
            const tone = finished
              ? item.chosen === item.answer ? 'bg-emerald-500 border-emerald-500 text-white' : 'bg-red-500 border-red-500 text-white'
              : i < answered ? 'bg-[#0F9E9A] border-[#0F9E9A] text-white' : 'bg-white border-[#E3ECE7] text-[#687D78]';
            return (
              <span key={item.subtest} className={`w-7 h-7 rounded-lg border flex items-center justify-center text-[11px] font-bold transition-colors duration-300 ${tone}`}>
                {i + 1}
              </span>
            );
          })}
          <span className="ml-auto text-[11px] text-[#687D78] font-medium">
            {finished ? `${CORRECT} benar · ${QUESTIONS.length - CORRECT} salah` : `${answered} dijawab`}
          </span>
        </div>
      </div>
    </div>
  );
};
