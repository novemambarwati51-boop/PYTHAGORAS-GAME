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
  onCompleteQuestion,
}) => {
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [numericValue, setNumericValue] = useState<string>('');
  const [attempts, setAttempts] = useState<number>(0);
  const [status, setStatus] = useState<'answering' | 'retry_hint' | 'correct' | 'revealed_wrong'>('answering');
  const [showHintManual, setShowHintManual] = useState<boolean>(false);
  const [shakeKey, setShakeKey] = useState<number>(0);
  const [burstCount, setBurstCount] = useState<number>(0);

  useEffect(() => {
    setSelectedOption('');
    setNumericValue('');
    setAttempts(0);
    setStatus('answering');
    setShowHintManual(false);
  }, [question.id, playerLabel]);

  const isNumericMode = !question.options || question.options.length === 0;
  const maxAttempts = mode === 'campaign' ? 2 : 1;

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
      setStatus('correct');
    } else {
      audioEngine.playSfx('wrong');
      setShakeKey((k) => k + 1);
      if (nextAttempts < maxAttempts) {
        setStatus('retry_hint');
      } else {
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
      className={`relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm ${
        status === 'retry_hint' ? 'animate-shake-gentle' : ''
      }`}
    >
      {status === 'correct' && (
        <MagicParticles palette="victory" burstTrigger={burstCount} />
      )}

      {/* Header metadata tanpa pill sandwich */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600">
          <span className="text-sky-700">
            Soal <span className="tabular-nums">{questionNumber}</span> dari{' '}
            <span className="tabular-nums">{totalQuestions}</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>{TOPIC_LABELS[question.topic]}</span>
          {playerLabel && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-purple-700">Giliran: {playerLabel}</span>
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
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span>{showHintManual ? 'Tutup Petunjuk' : 'Tanya Prof. Pythagoras'}</span>
          </button>
        )}
      </div>

      {/* Konten Soal + Diagram */}
      <div className="relative z-10 mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className={question.diagram ? 'lg:col-span-7 space-y-4' : 'lg:col-span-12 space-y-4'}>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
            {question.prompt}
          </h3>

          {/* Petunjuk manual Professor Pythagoras */}
          {(showHintManual || status === 'retry_hint') && !isFinished && (
            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/90 p-3.5">
              <img
                src={NPC_IMAGES.professor}
                alt="Professor Pythagoras"
                referrerPolicy="no-referrer"
                className="h-11 w-11 rounded-xl object-cover border border-amber-300 shrink-0 animate-hero-breathe"
              />
              <div className="text-sm text-amber-950">
                <p className="font-bold flex items-center gap-1.5">
                  <Lightbulb className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>
                    {status === 'retry_hint'
                      ? 'BELUM TEPAT, COBA LAGI! — Petunjuk Konsep:'
                      : 'Petunjuk Professor Pythagoras:'}
                  </span>
                </p>
                <p className="mt-1 leading-relaxed">{question.hint}</p>
              </div>
            </div>
          )}

          {/* Form Jawaban */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {isNumericMode ? (
              <div className="space-y-2">
                <label
                  htmlFor={`num-input-${question.id}`}
                  className="block text-sm font-semibold text-slate-700"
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
                    className="w-44 rounded-xl border-2 border-slate-300 bg-white px-4 py-3 text-lg font-bold font-math text-slate-900 focus:border-sky-500 focus:outline-none disabled:bg-slate-100"
                  />
                  {question.unit && (
                    <span className="text-base font-semibold text-slate-600">{question.unit}</span>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {question.options?.map((opt) => {
                  const isSelected = selectedOption === opt.id;
                  const isCorrectOpt =
                    isFinished && opt.id.toLowerCase() === question.correctAnswer.toLowerCase();
                  const isWrongSelected =
                    isFinished && isSelected && !isCorrectOpt;

                  let cardClass =
                    'border-slate-200 bg-slate-50/70 hover:bg-sky-50 hover:border-sky-300 text-slate-900';
                  if (isCorrectOpt) {
                    cardClass = 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-200';
                  } else if (isWrongSelected) {
                    cardClass = 'border-rose-400 bg-rose-50 text-rose-950';
                  } else if (isSelected) {
                    cardClass = 'border-sky-600 bg-sky-50 text-sky-950 ring-2 ring-sky-200';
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
                      className={`flex items-center gap-3 rounded-xl border-2 px-4 py-3.5 text-left transition-all cursor-pointer disabled:cursor-default ${cardClass}`}
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
                          isCorrectOpt
                            ? 'bg-emerald-600 text-white'
                            : isWrongSelected
                            ? 'bg-rose-600 text-white'
                            : isSelected
                            ? 'bg-sky-600 text-white'
                            : 'bg-white border border-slate-300 text-slate-700'
                        }`}
                      >
                        {opt.id.toUpperCase()}
                      </span>
                      <span className="text-sm sm:text-base font-semibold leading-snug">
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
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-sky-700 disabled:bg-slate-300 disabled:text-slate-500 transition-colors cursor-pointer whitespace-nowrap"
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

        {/* Diagram SVG */}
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

      {/* Feedback Otomatis & Pembahasan Lengkap */}
      {isFinished && (
        <div
          className={`relative z-10 mt-6 rounded-2xl border p-5 ${
            status === 'correct'
              ? 'border-emerald-300 bg-emerald-50/90'
              : 'border-rose-300 bg-rose-50/90'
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
                    : 'BELUM TEPAT — YUK PELAJARI PEMBAHASANNYA!'}
                </h4>
                {status === 'correct' && mode === 'campaign' && (
                  <p className="text-xs font-bold text-emerald-700 flex items-center gap-1.5 mt-0.5">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>+100 XP & +50 Koin Emas ditambahkan!</span>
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

          <div className="mt-4 rounded-xl bg-white/95 border border-slate-200 p-4">
            <p className="text-xs font-bold text-slate-500 mb-2">
              Pembahasan dari Professor Pythagoras:
            </p>
            <ul className="space-y-1.5 text-sm text-slate-800">
              {question.explanation.map((step, i) => (
                <li key={i} className="leading-relaxed">
                  {i + 1}. {step}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
