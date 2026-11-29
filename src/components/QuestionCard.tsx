import React, { useEffect, useState } from 'react';
import { CheckCircle2, HelpCircle, Lightbulb, Sparkles, XCircle } from 'lucide-react';
import { NPC_IMAGES, Question, TOPIC_LABELS } from '../types/game';
import { GeometricDiagram } from './GeometricDiagram';
import { MagicParticles } from './MagicParticles';
import { audioEngine } from '../utils/audioEngine';

interface QuestionCardProps {
  question: Question;
  questionNumber: number;
  totalQuestions: number;
  mode: 'campaign' | 'multiplayer' | 'evaluation';
  playerLabel?: string;
  theme?: 'clean' | 'parchment';
  onCompleteQuestion: (result: {
    isCorrect: boolean;
    attemptsUsed: number;
    selectedAnswer: string;
  }) => void;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  questionNumber,
  totalQuestions,
  mode,
  playerLabel,
  theme = 'clean',
  onCompleteQuestion,
}) => {
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [numericValue, setNumericValue] = useState<string>('');
  const [attempts, setAttempts] = useState<number>(0);
  const [status, setStatus] = useState<'answering' | 'retry_hint' | 'correct' | 'revealed_wrong'>('answering');
  const [showHintManual, setShowHintManual] = useState<boolean>(false);
  const [shakeKey, setShakeKey] = useState<number>(0);
  const [burstCount, setBurstCount] = useState<number>(0);
  const [revealedStepCount, setRevealedStepCount] = useState<number>(1);

  useEffect(() => {
    setSelectedOption('');
    setNumericValue('');
    setAttempts(0);
    setStatus('answering');
    setShowHintManual(false);
    setRevealedStepCount(1);
  }, [question.id, playerLabel]);

  const isNumericMode = !question.options || question.options.length === 0;
  const maxAttempts = mode === 'campaign' ? 2 : 1;
  const isParchment = theme === 'parchment';

  // Bangun alasan konseptual otomatis berdasar topik & sisi yang dicari
  const getConceptReason = () => {
    if (question.topic === 'hitung_miring') {
      return {
        formula: 'c² = a² + b²  →  c = √(a² + b²)',
        reason:
          'Kita menjumlahkan a² dan b² karena sisi miring (c) berada di depan sudut 90° dan selalu lebih panjang daripada kedua sisi siku-sikunya.',
      };
    }
    if (question.topic === 'hitung_siku') {
      return {
        formula: 'b² = c² - a²  atau  a² = c² - b²',
        reason:
          'Kita mengurangkan kuadrat sisi miring (c²) dengan kuadrat sisi siku-siku yang diketahui karena sisi siku-siku selalu lebih pendek daripada hipotenusa (c).',
      };
    }
    if (question.topic === 'identifikasi_hipotenusa') {
      return {
        formula: 'Hipotenusa (c) = sisi di depan sudut 90°',
        reason:
          'Sisi miring (hipotenusa) selalu menghadap langsung sudut siku-siku (90°) dan tidak menempel pada sudut siku-siku.',
      };
    }
    if (question.topic === 'kontekstual') {
      const target = question.diagram?.highlightTarget;
      if (target === 'a' || target === 'b') {
        return {
          formula: 'Sisi siku-siku = √(c² - sisi diketahui²)',
          reason:
            'Pada soal cerita ini, sisi miring (c) sudah diketahui sehingga panjang sisi tegak/alas dicari dengan mengurangkan kuadrat sisi miring.',
        };
      }
      return {
        formula: 'c = √(a² + b²)',
        reason:
          'Kedua jarak/ukuran pada soal membentuk sudut siku-siku 90°, sehingga jarak terpendek atau tali penarik adalah sisi miring (c) yang dicari dengan menjumlahkan kuadratnya.',
      };
    }
    return {
      formula: 'c² = a² + b² (sudut siku-siku = 90°)',
      reason:
        'Segitiga siku-siku memiliki satu sudut 90°, dan kuadrat sisi terpanjangnya sama dengan jumlah kuadrat kedua sisi siku-siku.',
    };
  };

  const conceptMeta = getConceptReason();

  const checkAnswer = (rawAnswer: string) => {
    const trimmed = rawAnswer.trim();
    if (!trimmed) return;

    let isCorrect = false;
    if (isNumericMode) {
      const userNum = Number(trimmed.replace(',', '.'));
      const targetNum = Number(question.correctAnswer);
      const tol = question.numericTolerance ?? 0.01;
      isCorrect = !Number.isNaN(userNum) && Math.abs(userNum - targetNum) <= tol;
    } else {
      isCorrect = trimmed.toLowerCase() === question.correctAnswer.toLowerCase();
    }

    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (mode === 'evaluation') {
      audioEngine.playSfx('click');
      onCompleteQuestion({
        isCorrect,
        attemptsUsed: nextAttempts,
        selectedAnswer: trimmed,
      });
      return;
    }

    if (isCorrect) {
      audioEngine.playSfx('correct');
      setBurstCount((c) => c + 1);
      setRevealedStepCount(question.explanation.length);
      setStatus('correct');
    } else {
      audioEngine.playSfx('wrong');
      setShakeKey((k) => k + 1);
      if (nextAttempts < maxAttempts) {
        setStatus('retry_hint');
      } else {
        setRevealedStepCount(question.explanation.length);
        setStatus('revealed_wrong');
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'correct' || status === 'revealed_wrong') return;
    const val = isNumericMode ? numericValue : selectedOption;
    if (!val.trim()) return;
    checkAnswer(val);
  };

  const handleContinue = () => {
    audioEngine.playSfx('click');
    onCompleteQuestion({
      isCorrect: status === 'correct',
      attemptsUsed: attempts,
      selectedAnswer: isNumericMode ? numericValue : selectedOption,
    });
  };

  const isFinished = status === 'correct' || status === 'revealed_wrong';

  return (
    <div
      key={shakeKey}
      className={`relative overflow-hidden rounded-2xl shadow-md ${
        isParchment
          ? 'border-2 border-[#B88C43] bg-gradient-to-b from-[#FBF2DC] via-[#F4E6C4] to-[#EEDBB0]'
          : 'border border-slate-200 bg-white'
      } ${status === 'retry_hint' ? 'animate-shake-gentle' : ''}`}
    >
      {status === 'correct' && (
        <MagicParticles palette="victory" burstTrigger={burstCount} />
      )}

      {/* Header metadata / Banner Klasik */}
      <div
        className={`relative z-10 flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 ${
          isParchment
            ? 'bg-gradient-to-r from-[#2D2418] via-[#403221] to-[#2D2418] border-b-2 border-[#B88C43] text-amber-100'
            : 'border-b border-slate-100 px-5 sm:px-6 pt-5 pb-4 text-slate-600'
        }`}
      >
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span className={isParchment ? 'text-amber-300' : 'text-sky-700'}>
            Soal <span className="tabular-nums">{questionNumber}</span> dari{' '}
            <span className="tabular-nums">{totalQuestions}</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>{TOPIC_LABELS[question.topic]}</span>
          {playerLabel && (
            <>
              <span aria-hidden="true">·</span>
              <span className={isParchment ? 'text-emerald-300' : 'text-purple-700'}>
                Giliran: {playerLabel}
              </span>
            </>
          )}
        </div>

        {mode === 'campaign' && !isFinished && (
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('click');
              setShowHintManual((v) => !v);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isParchment
                ? 'border-amber-400/50 bg-amber-400/15 text-amber-200 hover:bg-amber-400/25'
                : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
            }`}
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span>{showHintManual ? 'Tutup Bantuan' : 'Tanya Prof. Pythagoras'}</span>
          </button>
        )}
      </div>

      {/* Konten Soal + Diagram */}
      <div className="relative z-10 p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className={question.diagram ? 'lg:col-span-7 space-y-4' : 'lg:col-span-12 space-y-4'}>
          <h3
            className={`text-lg sm:text-xl font-extrabold leading-snug ${
              isParchment ? 'text-[#241A0F]' : 'text-slate-900'
            }`}
          >
            {question.prompt}
          </h3>

          {/* Bantuan Bertahap saat menjawab salah (Percobaan 1) atau manual */}
          {(showHintManual || status === 'retry_hint') && !isFinished && (
            <div className="rounded-xl border-2 border-amber-400 bg-amber-50/95 p-4 space-y-3 shadow-sm">
              <div className="flex items-start gap-3">
                <img
                  src={NPC_IMAGES.professor}
                  alt="Professor Pythagoras"
                  referrerPolicy="no-referrer"
                  className="h-12 w-12 rounded-xl object-cover border border-amber-400 shrink-0 animate-hero-breathe"
                />
                <div>
                  <p className="text-sm font-extrabold text-amber-950 flex items-center gap-1.5">
                    <Lightbulb className="h-4 w-4 text-amber-600 shrink-0" />
                    <span>
                      {status === 'retry_hint'
                        ? 'BELUM TEPAT, COBA LAGI! Mari kita bedah langkahnya:'
                        : 'Panduan Langkah Professor Pythagoras:'}
                    </span>
                  </p>
                  <p className="text-xs text-amber-900 mt-0.5">
                    Ikuti alasan di bawah ini agar kamu bisa menemukan jawaban yang benar pada kesempatan berikutnya!
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 text-xs text-slate-800">
                {question.diagram && (
                  <div className="rounded-lg bg-white/95 border border-amber-200 p-2.5">
                    <strong className="text-emerald-800">Langkah 1 (Kenali Sisi):</strong>{' '}
                    Alas (<span className="font-math font-bold">a</span>) = {question.diagram.aLabel} ·
                    Tegak (<span className="font-math font-bold">b</span>) = {question.diagram.bLabel} ·
                    Miring (<span className="font-math font-bold">c</span>) = {question.diagram.cLabel}
                  </div>
                )}
                <div className="rounded-lg bg-white/95 border border-amber-200 p-2.5">
                  <strong className="text-purple-800">Langkah 2 (Alasan Rumus):</strong>{' '}
                  <span className="font-math font-bold">{conceptMeta.formula}</span> — {conceptMeta.reason}
                </div>
                <div className="rounded-lg bg-white/95 border border-amber-200 p-2.5">
                  <strong className="text-sky-800">Langkah 3 (Petunjuk Hitung):</strong> {question.hint}
                </div>
              </div>
            </div>
          )}

          {/* Form Jawaban */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {isNumericMode ? (
              <div className="space-y-2">
                <label
                  htmlFor={`num-input-${question.id}`}
                  className={`block text-sm font-bold ${
                    isParchment ? 'text-[#3A2C1B]' : 'text-slate-700'
                  }`}
                >
                  Masukkan jawaban angka kamu:
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    id={`num-input-${question.id}`}
                    type="number"
                    step="any"
                    disabled={isFinished}
                    value={numericValue}
                    onChange={(e) => setNumericValue(e.target.value)}
                    placeholder="Contoh: 15"
                    className={`w-48 rounded-xl border-2 px-4 py-3 text-lg font-bold font-math focus:outline-none disabled:opacity-75 ${
                      isParchment
                        ? 'border-[#8D6C34] bg-[#2D2419] text-amber-100 placeholder:text-amber-200/40 focus:border-amber-400'
                        : 'border-slate-300 bg-white text-slate-900 focus:border-sky-500 disabled:bg-slate-100'
                    }`}
                  />
                  {question.unit && (
                    <span
                      className={`text-base font-bold ${
                        isParchment ? 'text-[#4A3822]' : 'text-slate-600'
                      }`}
                    >
                      {question.unit}
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div
                className={
                  isParchment
                    ? 'grid grid-cols-1 gap-2.5'
                    : 'grid grid-cols-1 sm:grid-cols-2 gap-3'
                }
              >
                {question.options?.map((opt, idx) => {
                  const isSelected = selectedOption === opt.id;
                  const isCorrectOpt =
                    isFinished && opt.id.toLowerCase() === question.correctAnswer.toLowerCase();
                  const isWrongSelected = isFinished && isSelected && !isCorrectOpt;

                  let cardClass = isParchment
                    ? 'border-[#9B7A41] bg-gradient-to-r from-[#382E22] via-[#463A2B] to-[#382E22] text-amber-50 hover:from-[#4A3C2B] hover:to-[#564632]'
                    : 'border-slate-200 bg-slate-50/70 hover:bg-sky-50 hover:border-sky-300 text-slate-900';

                  if (isCorrectOpt) {
                    cardClass = isParchment
                      ? 'border-emerald-400 bg-emerald-900 text-emerald-50 ring-2 ring-emerald-400/60'
                      : 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-200';
                  } else if (isWrongSelected) {
                    cardClass = isParchment
                      ? 'border-rose-400 bg-rose-900 text-rose-50'
                      : 'border-rose-400 bg-rose-50 text-rose-950';
                  } else if (isSelected) {
                    cardClass = isParchment
                      ? 'border-amber-400 bg-gradient-to-r from-[#5B482F] to-[#6E5637] text-white ring-2 ring-amber-400/60'
                      : 'border-sky-600 bg-sky-50 text-sky-950 ring-2 ring-sky-200';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={isFinished}
                      onClick={() => {
                        audioEngine.playSfx('click');
                        setSelectedOption(opt.id);
                      }}
                      className={`flex items-center gap-3.5 rounded-xl border-2 px-4 py-3 text-left transition-all cursor-pointer disabled:cursor-default shadow-sm ${cardClass}`}
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-extrabold tabular-nums ${
                          isCorrectOpt
                            ? 'bg-emerald-500 text-white'
                            : isWrongSelected
                            ? 'bg-rose-500 text-white'
                            : isSelected
                            ? isParchment
                              ? 'bg-amber-400 text-slate-950'
                              : 'bg-sky-600 text-white'
                            : isParchment
                            ? 'bg-[#231B13] border border-[#9B7A41] text-amber-300'
                            : 'bg-white border border-slate-300 text-slate-700'
                        }`}
                      >
                        {isParchment ? idx + 1 : opt.id.toUpperCase()}
                      </span>
                      <span className="text-sm sm:text-base font-bold leading-snug">
                        {opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {!isFinished && (
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isNumericMode ? !numericValue.trim() : !selectedOption}
                  className={`inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-extrabold shadow-sm transition-colors cursor-pointer whitespace-nowrap disabled:cursor-not-allowed ${
                    isParchment
                      ? 'bg-emerald-700 text-white hover:bg-emerald-600 disabled:bg-[#CBB994] disabled:text-[#6B5A3C]'
                      : 'bg-sky-600 text-white hover:bg-sky-700 disabled:bg-slate-300 disabled:text-slate-500'
                  }`}
                >
                  <span>
                    {mode === 'evaluation'
                      ? 'Simpan & Lanjut'
                      : status === 'retry_hint'
                      ? 'Coba Jawab Lagi'
                      : 'Kirim Jawaban'}
                  </span>
                </button>
              </div>
            )}
          </form>
        </div>

        {/* Diagram SVG Dinamis */}
        {question.diagram && (
          <div className="lg:col-span-5">
            <GeometricDiagram
              diagram={question.diagram}
              interactiveSideSelect={question.type === 'identify_side'}
              selectedSide={selectedOption}
              disabled={isFinished}
              onSelectSide={(sideId) => {
                audioEngine.playSfx('click');
                setSelectedOption(sideId);
              }}
            />
          </div>
        )}
      </div>

      {/* Feedback Otomatis & Penjelasan Bertahap + Alasan */}
      {isFinished && (
        <div
          className={`relative z-10 mx-5 sm:mx-6 mb-5 sm:mb-6 rounded-2xl border-2 p-5 ${
            status === 'correct'
              ? 'border-emerald-400 bg-emerald-50/95'
              : 'border-rose-400 bg-rose-50/95'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {status === 'correct' ? (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
              ) : (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-600 text-white">
                  <XCircle className="h-6 w-6" />
                </div>
              )}
              <div>
                <h4
                  className={`text-base sm:text-lg font-extrabold ${
                    status === 'correct' ? 'text-emerald-900' : 'text-rose-900'
                  }`}
                >
                  {status === 'correct'
                    ? 'HEBAT! JAWABAN KAMU BENAR!'
                    : 'BELUM TEPAT — PELAJARI LANGKAH PENYELESAIANNYA!'}
                </h4>
                {status === 'correct' && mode === 'campaign' && (
                  <p className="text-xs font-bold text-emerald-700 flex items-center gap-1.5 mt-0.5">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>XP & Koin Emas ditambahkan (termasuk bonus perlengkapan)!</span>
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleContinue}
              className={`rounded-xl px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                status === 'correct'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-purple-700 hover:bg-purple-800'
              }`}
            >
              Lanjutkan Petualangan
            </button>
          </div>

          <div className="mt-4 rounded-xl bg-white/95 border border-slate-200 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-slate-600">
                Pembahasan Bertahap & Alasan Konsep:
              </p>
              <span className="font-math text-xs font-bold text-purple-700">
                {conceptMeta.formula}
              </span>
            </div>

            <div className="rounded-lg bg-purple-50 border border-purple-100 p-3 text-xs text-purple-950">
              <strong>Mengapa rumus ini digunakan?</strong> {conceptMeta.reason}
            </div>

            <div className="space-y-2">
              {question.explanation.slice(0, revealedStepCount).map((step, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2.5 rounded-lg bg-slate-50 border border-slate-100 p-2.5 text-sm text-slate-800"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-sky-600 text-xs font-bold text-white tabular-nums">
                    {i + 1}
                  </span>
                  <p className="leading-relaxed">{step}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
