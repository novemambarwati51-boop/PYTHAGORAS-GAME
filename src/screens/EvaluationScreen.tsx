import React, { useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, ClipboardCheck, RotateCcw, XCircle } from 'lucide-react';
import { POSTTEST_QUESTIONS, PRETEST_QUESTIONS } from '../data/questions';
import { EvaluationAttempt, PlayerProgress, ScreenView, TOPIC_LABELS, TopicTag } from '../types/game';
import { QuestionCard } from '../components/QuestionCard';
import { audioEngine } from '../utils/audioEngine';

interface EvaluationScreenProps {
  progress: PlayerProgress;
  onSaveEvaluation: (attempt: EvaluationAttempt) => void;
  onNavigate: (screen: ScreenView) => void;
}

export const EvaluationScreen: React.FC<EvaluationScreenProps> = ({
  progress,
  onSaveEvaluation,
  onNavigate,
}) => {
  const [activeMode, setActiveMode] = useState<'select' | 'pretest' | 'posttest' | 'summary'>('select');
  const [testType, setTestType] = useState<'pretest' | 'posttest'>('pretest');
  const [qIdx, setQIdx] = useState(0);
  const [records, setRecords] = useState<{ questionId: string; topic: TopicTag; isCorrect: boolean; selected: string }[]>([]);
  const [latestAttempt, setLatestAttempt] = useState<EvaluationAttempt | null>(null);

  const questions = testType === 'pretest' ? PRETEST_QUESTIONS : POSTTEST_QUESTIONS;

  const startTest = (mode: 'pretest' | 'posttest') => {
    audioEngine.playSfx('click');
    setTestType(mode);
    setQIdx(0);
    setRecords([]);
    setActiveMode(mode);
  };

  const handleAnswer = (res: { isCorrect: boolean; selectedAnswer: string }) => {
    const q = questions[qIdx];
    const nextRecords = [
      ...records,
      { questionId: q.id, topic: q.topic, isCorrect: res.isCorrect, selected: res.selectedAnswer },
    ];
    setRecords(nextRecords);

    if (qIdx + 1 >= questions.length) {
      const correctCount = nextRecords.filter((r) => r.isCorrect).length;
      const wrongCount = questions.length - correctCount;
      const percentage = Math.round((correctCount / questions.length) * 100);
      const weakTopics = Array.from(
        new Set(nextRecords.filter((r) => !r.isCorrect).map((r) => r.topic))
      );

      const attempt: EvaluationAttempt = {
        mode: testType,
        score: percentage,
        correctCount,
        wrongCount,
        totalQuestions: questions.length,
        percentage,
        weakTopics,
        completedAt: new Date().toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }),
      };
      audioEngine.playSfx(percentage >= 80 ? 'victory' : 'crystal');
      onSaveEvaluation(attempt);
      setLatestAttempt(attempt);
      setActiveMode('summary');
    } else {
      setQIdx((i) => i + 1);
    }
  };

  const renderAttemptCard = (title: string, desc: string, mode: 'pretest' | 'posttest', saved?: EvaluationAttempt) => (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between gap-4 shadow-sm">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-xl font-extrabold text-slate-900">{title}</h2>
          {saved && (
            <span className="text-xs font-extrabold text-emerald-700 tabular-nums">
              Nilai: {saved.score}/100
            </span>
          )}
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>

        {saved ? (
          <div className="mt-3 rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs space-y-1">
            <p className="font-bold text-slate-800">Hasil Tersimpan ({saved.completedAt}):</p>
            <p className="text-slate-600 tabular-nums">
              Benar: {saved.correctCount} · Salah: {saved.wrongCount} · Persentase: {saved.percentage}%
            </p>
          </div>
        ) : (
          <p className="text-xs font-semibold text-slate-400">Belum dikerjakan</p>
        )}
      </div>

      <button
        type="button"
        onClick={() => startTest(mode)}
        className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white transition-colors cursor-pointer ${
          mode === 'pretest' ? 'bg-sky-600 hover:bg-sky-700' : 'bg-purple-700 hover:bg-purple-800'
        }`}
      >
        {saved ? <RotateCcw className="h-4 w-4" /> : <ClipboardCheck className="h-4 w-4" />}
        <span>{saved ? `Ulangi ${title}` : `Mulai ${title}`}</span>
      </button>
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-purple-700">Sistem Evaluasi Belajar</p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            Pre-Test & Post-Test Teorema Pythagoras
          </h1>
        </div>
        {activeMode !== 'select' && (
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('click');
              setActiveMode('select');
            }}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Kembali ke Pilihan Evaluasi
          </button>
        )}
      </div>

      {activeMode === 'select' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {renderAttemptCard(
              'Pre-Test (5 Soal)',
              'Kerjakan sebelum berpetualang untuk mengukur pemahaman awalmu tentang segitiga siku-siku dan Teorema Pythagoras.',
              'pretest',
              progress.preTest
            )}
            {renderAttemptCard(
              'Post-Test (5 Soal)',
              'Kerjakan setelah menyelesaikan petualangan untuk melihat peningkatan hasil belajar serta rekomendasi materi lanjutan.',
              'posttest',
              progress.postTest
            )}
          </div>

          {progress.preTest && progress.postTest && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-extrabold text-emerald-950">
                  Perbandingan Hasil Belajar Kamu
                </h3>
                <p className="text-sm text-emerald-900 mt-0.5 tabular-nums">
                  Pre-Test: <strong>{progress.preTest.score}%</strong> → Post-Test:{' '}
                  <strong>{progress.postTest.score}%</strong> (
                  {progress.postTest.score - progress.preTest.score >= 0 ? '+' : ''}
                  {progress.postTest.score - progress.preTest.score} poin peningkatan)
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('statistik')}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-800 cursor-pointer whitespace-nowrap"
              >
                <span>Lihat Statistik Lengkap</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {(activeMode === 'pretest' || activeMode === 'posttest') && questions[qIdx] && (
        <QuestionCard
          question={questions[qIdx]}
          questionNumber={qIdx + 1}
          totalQuestions={questions.length}
          mode="evaluation"
          onCompleteQuestion={handleAnswer}
        />
      )}

      {activeMode === 'summary' && latestAttempt && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
            <div>
              <p className="text-xs font-bold text-purple-700">
                Hasil {latestAttempt.mode === 'pretest' ? 'Pre-Test' : 'Post-Test'}
              </p>
              <h2 className="font-display text-2xl font-extrabold text-slate-900">
                Nilai Kamu: <span className="tabular-nums text-purple-700">{latestAttempt.score} / 100</span>
              </h2>
            </div>

            <div className="flex items-center gap-5 text-sm font-bold tabular-nums">
              <span className="inline-flex items-center gap-1.5 text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                Benar: {latestAttempt.correctCount}
              </span>
              <span className="inline-flex items-center gap-1.5 text-rose-600">
                <XCircle className="h-4 w-4" />
                Salah: {latestAttempt.wrongCount}
              </span>
              <span className="text-sky-700">Persentase: {latestAttempt.percentage}%</span>
            </div>
          </div>

          {/* Rekomendasi Materi */}
          <div className="space-y-3">
            <h3 className="text-base font-extrabold text-slate-900">
              Rekomendasi Materi Belajar
            </h3>
            {latestAttempt.weakTopics.length === 0 ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
                Luar biasa! Kamu menjawab seluruh soal evaluasi dengan benar. Kamu sangat siap
                menaklukkan seluruh tantangan Kerajaan Pythagora!
              </div>
            ) : (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-2.5">
                <p className="text-sm font-bold text-amber-950">
                  Topik yang disarankan untuk dipelajari kembali:
                </p>
                <ul className="space-y-1 text-sm text-amber-900">
                  {latestAttempt.weakTopics.map((topic) => (
                    <li key={topic}>• {TOPIC_LABELS[topic]}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('click');
                    onNavigate('materi');
                  }}
                  className="mt-2 inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-400 cursor-pointer"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>Buka Halaman Materi Sekarang</span>
                </button>
              </div>
            )}
          </div>

          {/* Tinjauan Jawaban Singkat */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-bold text-slate-700">Ringkasan Jawaban:</h3>
            <div className="space-y-2">
              {questions.map((q, i) => {
                const rec = records[i];
                return (
                  <div
                    key={q.id}
                    className={`rounded-xl border p-3.5 text-sm ${
                      rec?.isCorrect
                        ? 'border-emerald-200 bg-emerald-50/50'
                        : 'border-rose-200 bg-rose-50/50'
                    }`}
                  >
                    <p className="font-bold text-slate-900">
                      {i + 1}. {q.prompt}
                    </p>
                    <p className="mt-1 text-xs text-slate-700">
                      Status:{' '}
                      <strong className={rec?.isCorrect ? 'text-emerald-700' : 'text-rose-700'}>
                        {rec?.isCorrect ? 'Benar' : `Salah (Jawaban benar: ${q.correctAnswer})`}
                      </strong>{' '}
                      · Pembahasan: {q.explanation[0]}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => setActiveMode('select')}
              className="rounded-xl bg-purple-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-purple-800 cursor-pointer"
            >
              Selesai & Kembali
            </button>
            <button
              type="button"
              onClick={() => onNavigate('map')}
              className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Lanjut ke Peta Petualangan
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
