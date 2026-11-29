import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Coins, Heart, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { LEVELS } from '../data/levels';
import { QUESTION_BANK } from '../data/questions';
import { HERO_PROFILES, LevelId, NPC_IMAGES, PlayerProgress, Question, TopicTag } from '../types/game';
import { LevelStageBackdrop } from '../components/LevelStageBackdrop';
import { QuestionCard } from '../components/QuestionCard';
import { CrystalBadge } from '../components/CrystalBadge';
import { MagicParticles } from '../components/MagicParticles';
import { audioEngine } from '../utils/audioEngine';

interface GameplayScreenProps {
  levelId: LevelId;
  progress: PlayerProgress;
  onRecordAnswer: (params: {
    topic: TopicTag;
    isCorrect: boolean;
    xpEarned: number;
    coinsEarned: number;
    currentStreak: number;
  }) => void;
  onCompleteLevel: (levelId: LevelId) => void;
  onExitToMap: () => void;
  onGoVictory: () => void;
}

export const GameplayScreen: React.FC<GameplayScreenProps> = ({
  levelId,
  progress,
  onRecordAnswer,
  onCompleteLevel,
  onExitToMap,
  onGoVictory,
}) => {
  const levelConfig = LEVELS.find((l) => l.id === levelId) ?? LEVELS[0];
  const hero = HERO_PROFILES[progress.heroId];

  const levelQuestions: Question[] = useMemo(() => {
    const pool = QUESTION_BANK.filter((q) => q.difficulty === levelConfig.difficultyKey);
    const featured = levelConfig.featuredQuestionIds
      .map((id) => pool.find((q) => q.id === id))
      .filter((q): q is Question => Boolean(q));
    return featured.slice(0, levelConfig.questionCount);
  }, [levelConfig]);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const [hearts, setHearts] = useState(5);
  const [streak, setStreak] = useState(0);
  const [sessionXp, setSessionXp] = useState(0);
  const [sessionCoins, setSessionCoins] = useState(0);
  const [bossAttackFlash, setBossAttackFlash] = useState(false);
  const [celebrateTrigger, setCelebrateTrigger] = useState(0);
  const [phase, setPhase] = useState<'intro' | 'playing' | 'won' | 'lost'>('intro');

  useEffect(() => {
    audioEngine.playMusic(levelConfig.musicTheme);
  }, [levelConfig.musicTheme]);

  const resetStage = () => {
    audioEngine.playSfx('click');
    setCurrentIdx(0);
    setSolvedCount(0);
    setHearts(5);
    setStreak(0);
    setSessionXp(0);
    setSessionCoins(0);
    setPhase('playing');
  };

  const handleQuestionDone = (result: {
    isCorrect: boolean;
    attemptsUsed: number;
  }) => {
    const q = levelQuestions[currentIdx];
    const nextStreak = result.isCorrect ? streak + 1 : 0;
    const xpEarned = result.isCorrect ? 100 : 0;
    const coinsEarned = result.isCorrect ? 50 : 0;

    setStreak(nextStreak);
    setSessionXp((x) => x + xpEarned);
    setSessionCoins((c) => c + coinsEarned);

    onRecordAnswer({
      topic: q.topic,
      isCorrect: result.isCorrect,
      xpEarned,
      coinsEarned,
      currentStreak: nextStreak,
    });

    if (result.isCorrect) {
      setSolvedCount((s) => s + 1);
      setCelebrateTrigger((c) => c + 1);
      if (levelId === 3) {
        audioEngine.playSfx('attack');
        setBossAttackFlash(true);
        window.setTimeout(() => setBossAttackFlash(false), 650);
      }
    } else {
      const nextHearts = hearts - 1;
      setHearts(nextHearts);
      if (nextHearts <= 0) {
        setPhase('lost');
        return;
      }
    }

    if (currentIdx + 1 >= levelQuestions.length) {
      audioEngine.playSfx('crystal');
      onCompleteLevel(levelId);
      setPhase('won');
    } else {
      setCurrentIdx((i) => i + 1);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-6 space-y-5">
      {/* HUD Pemain */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 px-4 py-3 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('click');
              onExitToMap();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Peta</span>
          </button>
          <div>
            <p className="text-xs font-bold text-purple-700">{levelConfig.title}</p>
            <p className="text-xs text-slate-500">{levelConfig.locationName}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-bold">
          <div className="flex items-center gap-1.5" aria-label={`Nyawa ${hearts} dari 5`}>
            {[0, 1, 2, 3, 4].map((i) => (
              <Heart
                key={i}
                className={`h-4 w-4 transition-transform duration-200 ${
                  i < hearts ? 'fill-rose-500 text-rose-500 scale-100' : 'text-slate-300 scale-90'
                }`}
              />
            ))}
            <span className="ml-1 tabular-nums text-slate-700">HP: {hearts * 20}/100</span>
          </div>

          <span className="tabular-nums text-purple-700">+{sessionXp} XP</span>

          <span className="inline-flex items-center gap-1 tabular-nums text-amber-700">
            <Coins className="h-3.5 w-3.5" />
            +{sessionCoins}
          </span>
        </div>
      </div>

      {/* Stage Backdrop Interaktif */}
      <LevelStageBackdrop
        levelId={levelId}
        heroId={progress.heroId}
        playerName={progress.playerName}
        completedCount={solvedCount}
        totalCount={levelQuestions.length}
        bossAttackFlash={bossAttackFlash}
        celebrateTrigger={celebrateTrigger}
      />

      {/* Phase: Intro Cerita */}
      {phase === 'intro' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6"
        >
          <div className="flex flex-col sm:flex-row items-center gap-5">
            <img
              src={levelId === 3 ? NPC_IMAGES.shadowMath : NPC_IMAGES.professor}
              alt={levelId === 3 ? 'Shadow Math' : 'Professor Pythagoras'}
              referrerPolicy="no-referrer"
              className={`h-24 w-24 rounded-2xl object-cover border-2 border-purple-400 shrink-0 ${
                levelId === 3 ? 'animate-boss-hover' : 'animate-hero-breathe'
              }`}
            />
            <div className="space-y-2 text-center sm:text-left">
              <p className="text-xs font-bold text-purple-700">
                {levelId === 3 ? 'Tantangan Boss Akhir' : 'Misi Petualangan'}
              </p>
              <h2 className="font-display text-2xl font-extrabold text-slate-900">
                {levelConfig.subtitle}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">{levelConfig.storyIntro}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-3">
              <img
                src={hero.image}
                alt={hero.name}
                referrerPolicy="no-referrer"
                className="h-11 w-11 rounded-xl object-cover border border-slate-300 animate-hero-breathe"
              />
              <div className="text-xs">
                <p className="font-bold text-slate-900">
                  {progress.playerName || hero.name} siap bertindak!
                </p>
                <p className="text-slate-500">
                  {levelQuestions.length} tantangan · Hadiah: {levelConfig.crystalName} & +{levelConfig.bonusXp} XP
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('unlock');
                setPhase('playing');
              }}
              className="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-extrabold text-white hover:bg-emerald-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              Mulai Tantangan
            </button>
          </div>
        </motion.div>
      )}

      {/* Phase: Bermain Menjawab Soal */}
      {phase === 'playing' && levelQuestions[currentIdx] && (
        <motion.div
          key={levelQuestions[currentIdx].id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          <QuestionCard
            question={levelQuestions[currentIdx]}
            questionNumber={currentIdx + 1}
            totalQuestions={levelQuestions.length}
            mode="campaign"
            onCompleteQuestion={handleQuestionDone}
          />
        </motion.div>
      )}

      {/* Phase: Menang Level */}
      {phase === 'won' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="relative overflow-hidden rounded-2xl border border-emerald-300 bg-white p-6 sm:p-8 text-center shadow-md space-y-5"
        >
          <MagicParticles palette="victory" burstTrigger={celebrateTrigger + 1} />
          <div className="relative z-10 flex justify-center">
            <CrystalBadge crystalId={levelConfig.crystalId} collected size="lg" />
          </div>
          <div className="relative z-10 space-y-2 max-w-xl mx-auto">
            <p className="text-xs font-extrabold text-emerald-700 flex items-center justify-center gap-1.5">
              <Sparkles className="h-4 w-4" />
              <span>MISI BERHASIL DISELESAIKAN!</span>
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              {levelConfig.crystalName} Berhasil Direbut!
            </h2>
            <p className="text-sm text-slate-600">
              Kamu mendapatkan bonus <strong>+{levelConfig.bonusXp} XP</strong> karena berhasil
              menaklukkan {levelConfig.title}.
              {levelId < 3
                ? ` Level ${levelId + 1} kini telah terbuka!`
                : ' Shadow Math telah dikalahkan dan Kerajaan Pythagora kembali damai!'}
            </p>
          </div>

          <div className="relative z-10 flex flex-wrap justify-center gap-3 pt-2">
            {levelId === 3 ? (
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('victory');
                  onGoVictory();
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3.5 text-sm font-extrabold text-slate-950 hover:bg-amber-300 cursor-pointer"
              >
                <Trophy className="h-4 w-4" />
                <span>Lihat Halaman Kemenangan & Sertifikat</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('click');
                  onExitToMap();
                }}
                className="rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-extrabold text-white hover:bg-emerald-700 cursor-pointer"
              >
                Lanjut ke Peta Kerajaan
              </button>
            )}
          </div>
        </motion.div>
      )}

      {/* Phase: HP Habis */}
      {phase === 'lost' && (
        <div className="rounded-2xl border border-rose-200 bg-white p-6 sm:p-8 text-center shadow-sm space-y-4">
          <h2 className="font-display text-2xl font-extrabold text-rose-700">
            Energi Petualang Habis!
          </h2>
          <p className="max-w-lg mx-auto text-sm text-slate-600">
            Jangan menyerah! Professor Pythagoras menyarankan kamu meninjau kembali catatan rumus
            lalu mencoba tantangan ini lagi.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={resetStage}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-3 text-sm font-bold text-white hover:bg-sky-700 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Coba Level Ini Lagi</span>
            </button>
            <button
              type="button"
              onClick={onExitToMap}
              className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Kembali ke Peta
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
