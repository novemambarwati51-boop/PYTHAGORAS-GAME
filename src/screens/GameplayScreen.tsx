import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Coins,
  Gem,
  Heart,
  RotateCcw,
  Sparkles,
  Star,
  Swords,
  Trophy,
} from 'lucide-react';
import { LEVELS } from '../data/levels';
import { QUESTION_BANK } from '../data/questions';
import { computeHeroStats } from '../data/gear';
import {
  HERO_PROFILES,
  LevelId,
  NPC_IMAGES,
  PlayerProgress,
  Question,
  TopicTag,
} from '../types/game';
import { computePlayerLevel } from '../services/storage';
import { LevelStageBackdrop } from '../components/LevelStageBackdrop';
import { QuestionCard } from '../components/QuestionCard';
import { CrystalBadge } from '../components/CrystalBadge';
import { MagicParticles } from '../components/MagicParticles';
import { audioEngine } from '../utils/audioEngine';

interface GameplayScreenProps {
  levelId: LevelId;
  mode?: 'level' | 'practice';
  progress: PlayerProgress;
  onSelectLevel?: (lvl: LevelId) => void;
  onSelectPractice?: () => void;
  onRecordAnswer: (params: {
    topic: TopicTag;
    isCorrect: boolean;
    xpEarned: number;
    coinsEarned: number;
    currentStreak: number;
    isPractice?: boolean;
  }) => void;
  onCompleteLevel: (levelId: LevelId) => void;
  onExitToMap: () => void;
  onGoVictory: () => void;
}

export const GameplayScreen: React.FC<GameplayScreenProps> = ({
  levelId,
  mode = 'level',
  progress,
  onSelectLevel,
  onSelectPractice,
  onRecordAnswer,
  onCompleteLevel,
  onExitToMap,
  onGoVictory,
}) => {
  const levelConfig = LEVELS.find((l) => l.id === levelId) ?? LEVELS[0];
  const hero = HERO_PROFILES[progress.heroId];
  const heroStats = useMemo(() => computeHeroStats(progress), [progress]);
  const lvlInfo = computePlayerLevel(progress.xp);
  const maxHearts = heroStats.maxHearts;

  const [practiceSeed, setPracticeSeed] = useState(0);

  const levelQuestions: Question[] = useMemo(() => {
    if (mode === 'practice') {
      const shuffled = [...QUESTION_BANK].sort(
        (a, b) =>
          ((a.id.charCodeAt(0) * 31 + practiceSeed * 7) % 17) -
          ((b.id.charCodeAt(0) * 31 + practiceSeed * 7) % 17)
      );
      return shuffled.slice(0, 5);
    }
    const pool = QUESTION_BANK.filter((q) => q.difficulty === levelConfig.difficultyKey);
    const featured = levelConfig.featuredQuestionIds
      .map((id) => pool.find((q) => q.id === id))
      .filter((q): q is Question => Boolean(q));
    return featured.slice(0, levelConfig.questionCount);
  }, [levelConfig, mode, practiceSeed]);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const [hearts, setHearts] = useState(maxHearts);
  const [streak, setStreak] = useState(0);
  const [sessionXp, setSessionXp] = useState(0);
  const [sessionCoins, setSessionCoins] = useState(0);
  const [bossAttackFlash, setBossAttackFlash] = useState(false);
  const [celebrateTrigger, setCelebrateTrigger] = useState(0);
  const [phase, setPhase] = useState<'intro' | 'playing' | 'won' | 'lost'>(
    mode === 'practice' ? 'playing' : 'intro'
  );

  useEffect(() => {
    setCurrentIdx(0);
    setSolvedCount(0);
    setHearts(maxHearts);
    setStreak(0);
    setSessionXp(0);
    setSessionCoins(0);
    setPhase(mode === 'practice' ? 'playing' : 'intro');
  }, [levelId, mode, maxHearts]);

  useEffect(() => {
    audioEngine.playMusic(mode === 'practice' ? 'forest' : levelConfig.musicTheme);
  }, [levelConfig.musicTheme, mode]);

  const resetStage = () => {
    audioEngine.playSfx('click');
    setCurrentIdx(0);
    setSolvedCount(0);
    setHearts(maxHearts);
    setStreak(0);
    setSessionXp(0);
    setSessionCoins(0);
    if (mode === 'practice') {
      setPracticeSeed((s) => s + 1);
    }
    setPhase('playing');
  };

  const handleQuestionDone = (result: {
    isCorrect: boolean;
    attemptsUsed: number;
  }) => {
    const q = levelQuestions[currentIdx];
    const nextStreak = result.isCorrect ? streak + 1 : 0;
    const baseXp = mode === 'practice' ? 60 : 100;
    const baseCoins = mode === 'practice' ? 40 : 50;
    const xpEarned = result.isCorrect ? baseXp + heroStats.bonusXp : 0;
    const coinsEarned = result.isCorrect ? baseCoins + heroStats.bonusCoins : 0;

    setStreak(nextStreak);
    setSessionXp((x) => x + xpEarned);
    setSessionCoins((c) => c + coinsEarned);

    onRecordAnswer({
      topic: q.topic,
      isCorrect: result.isCorrect,
      xpEarned,
      coinsEarned,
      currentStreak: nextStreak,
      isPractice: mode === 'practice',
    });

    if (result.isCorrect) {
      setSolvedCount((s) => s + 1);
      setCelebrateTrigger((c) => c + 1);
      if (mode === 'level' && levelId === 3) {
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
      if (mode === 'level') {
        onCompleteLevel(levelId);
      }
      setPhase('won');
    } else {
      setCurrentIdx((i) => i + 1);
    }
  };

  const hpPct = Math.round((hearts / maxHearts) * 100);

  return (
    <div className="space-y-5">
      {/* Bilah Pemilih Mode Arena Kuis (Misi Level 1-3 atau Latihan Kuis Cepat) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#C8A66A] bg-[#2D2418] px-4 py-3 text-amber-50 shadow-md">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('click');
              onExitToMap();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-[#3E3121] px-3 py-1.5 text-xs font-bold text-amber-100 hover:bg-[#4E3E29] cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Peta Misi</span>
          </button>
          <div>
            <p className="text-xs font-extrabold text-amber-300">
              {mode === 'practice' ? 'Arena Latihan Bebas' : levelConfig.title}
            </p>
            <p className="text-[11px] text-amber-100/75">
              {mode === 'practice'
                ? 'Kumpulkan Koin Emas & XP untuk belanja perlengkapan'
                : levelConfig.locationName}
            </p>
          </div>
        </div>

        {/* Pilihan cepat arena */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={resetStage}
            title="Ulangi tantangan ini dari soal ke-1"
            className="inline-flex items-center gap-1 rounded-lg border border-amber-400/40 bg-[#3E3121] px-2.5 py-1.5 text-xs font-extrabold text-amber-200 hover:bg-[#4E3E29] cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Ulangi Level</span>
          </button>
          {LEVELS.map((lvl) => {
            const unlocked = progress.unlockedLevels.includes(lvl.id);
            const active = mode === 'level' && levelId === lvl.id;
            return (
              <button
                key={lvl.id}
                type="button"
                disabled={!unlocked}
                onClick={() => {
                  if (!unlocked || !onSelectLevel) return;
                  audioEngine.playSfx('click');
                  onSelectLevel(lvl.id);
                }}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-extrabold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-amber-400 text-slate-950'
                    : unlocked
                    ? 'bg-[#3E3121] text-amber-100 hover:bg-[#4E3E29] cursor-pointer'
                    : 'bg-[#221B12] text-amber-200/35 cursor-not-allowed'
                }`}
              >
                Lv {lvl.id}
              </button>
            );
          })}
          {onSelectPractice && (
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('click');
                onSelectPractice();
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'practice'
                  ? 'bg-emerald-500 text-white'
                  : 'bg-[#3E3121] text-emerald-200 hover:bg-[#4E3E29]'
              }`}
            >
              Latihan Cepat
            </button>
          )}
        </div>
      </div>

      {/* Stage Backdrop Interaktif */}
      <LevelStageBackdrop
        levelId={mode === 'practice' ? 1 : levelId}
        heroId={progress.heroId}
        playerName={progress.playerName}
        completedCount={solvedCount}
        totalCount={levelQuestions.length}
        bossAttackFlash={bossAttackFlash}
        celebrateTrigger={celebrateTrigger}
      />

      {/* Phase: Intro Cerita */}
      {phase === 'intro' && mode === 'level' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="rounded-2xl border-2 border-[#B88C43] bg-gradient-to-b from-[#FBF2DC] to-[#EEDBB0] p-6 sm:p-8 shadow-md space-y-6"
        >
          <div className="flex flex-col sm:flex-row items-center gap-5">
            <img
              src={levelId === 3 ? NPC_IMAGES.shadowMath : NPC_IMAGES.professor}
              alt={levelId === 3 ? 'Shadow Math' : 'Professor Pythagoras'}
              referrerPolicy="no-referrer"
              className={`h-24 w-24 rounded-2xl object-cover border-2 border-[#A68240] shrink-0 ${
                levelId === 3 ? 'animate-boss-hover' : 'animate-hero-breathe'
              }`}
            />
            <div className="space-y-2 text-center sm:text-left">
              <p className="text-xs font-extrabold text-[#7B5620]">
                {levelId === 3 ? 'Tantangan Boss Akhir' : 'Misi Petualangan'}
              </p>
              <h2 className="font-display text-2xl font-extrabold text-[#241A0F]">
                {levelConfig.subtitle}
              </h2>
              <p className="text-sm text-[#4A3822] leading-relaxed">{levelConfig.storyIntro}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#D3B680]">
            <div className="flex items-center gap-3">
              <img
                src={hero.image}
                alt={hero.name}
                referrerPolicy="no-referrer"
                className="h-11 w-11 rounded-xl object-cover border border-[#9B7A41] animate-hero-breathe"
              />
              <div className="text-xs">
                <p className="font-extrabold text-[#241A0F]">
                  {progress.playerName || hero.name} siap bertindak!
                </p>
                <p className="text-[#5C462A]">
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
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-extrabold text-white hover:bg-emerald-600 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Swords className="h-4 w-4" />
              <span>Mulai Tantangan</span>
            </button>
          </div>
        </motion.div>
      )}

      {/* Phase: Bermain Menjawab Soal (Ornate Parchment Quiz Frame) */}
      {phase === 'playing' && levelQuestions[currentIdx] && (
        <motion.div
          key={`${mode}-${levelId}-${levelQuestions[currentIdx].id}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          <QuestionCard
            question={levelQuestions[currentIdx]}
            questionNumber={currentIdx + 1}
            totalQuestions={levelQuestions.length}
            mode="campaign"
            theme="parchment"
            onCompleteQuestion={handleQuestionDone}
          />
        </motion.div>
      )}

      {/* Phase: Menang Level / Latihan */}
      {phase === 'won' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="relative overflow-hidden rounded-2xl border-2 border-[#B88C43] bg-gradient-to-b from-[#FBF2DC] to-[#F2E3BE] p-6 sm:p-8 text-center shadow-md space-y-5"
        >
          <MagicParticles palette="victory" burstTrigger={celebrateTrigger + 1} />
          {mode === 'level' && (
            <div className="relative z-10 flex justify-center">
              <CrystalBadge crystalId={levelConfig.crystalId} collected size="lg" />
            </div>
          )}
          <div className="relative z-10 space-y-2 max-w-xl mx-auto">
            <p className="text-xs font-extrabold text-emerald-800 flex items-center justify-center gap-1.5">
              <Sparkles className="h-4 w-4" />
              <span>
                {mode === 'practice'
                  ? 'SESI LATIHAN SELESAI!'
                  : 'MISI BERHASIL DISELESAIKAN!'}
              </span>
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#241A0F]">
              {mode === 'practice'
                ? `Hebat! +${sessionCoins} Koin & +${sessionXp} XP Diraih!`
                : `${levelConfig.crystalName} Berhasil Direbut!`}
            </h2>
            <p className="text-sm text-[#4A3822]">
              {mode === 'practice' ? (
                <>
                  Kamu menyelesaikan {solvedCount} dari {levelQuestions.length} soal latihan.
                  Gunakan Koin Emas di tab <strong>Toko & Tas</strong> untuk memperkuat hero!
                </>
              ) : (
                <>
                  Kamu mendapatkan bonus <strong>+{levelConfig.bonusXp} XP</strong> karena berhasil
                  menaklukkan {levelConfig.title}.
                  {levelId < 3
                    ? ` Level ${levelId + 1} kini telah terbuka!`
                    : ' Shadow Math telah dikalahkan dan Kerajaan Pythagora kembali damai!'}
                </>
              )}
            </p>
          </div>

          <div className="relative z-10 flex flex-wrap justify-center gap-3 pt-2">
            {mode === 'practice' ? (
              <>
                <button
                  type="button"
                  onClick={resetStage}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3.5 text-sm font-extrabold text-white hover:bg-emerald-600 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Latihan 5 Soal Lagi</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('click');
                    onExitToMap();
                  }}
                  className="rounded-xl border border-[#B88C43] bg-white px-5 py-3.5 text-sm font-bold text-[#2B1F12] hover:bg-amber-50 cursor-pointer"
                >
                  Kembali ke Peta Misi
                </button>
              </>
            ) : levelId === 3 ? (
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
                className="rounded-xl bg-emerald-700 px-6 py-3.5 text-sm font-extrabold text-white hover:bg-emerald-600 cursor-pointer"
              >
                Lanjut ke Peta Misi
              </button>
            )}
          </div>
        </motion.div>
      )}

      {/* Phase: HP Habis */}
      {phase === 'lost' && (
        <div className="rounded-2xl border-2 border-rose-300 bg-[#FFF5F5] p-6 sm:p-8 text-center shadow-sm space-y-4">
          <h2 className="font-display text-2xl font-extrabold text-rose-800">
            Energi Petualang Habis!
          </h2>
          <p className="max-w-lg mx-auto text-sm text-slate-700">
            Jangan menyerah! Professor Pythagoras menyarankan kamu meninjau kembali catatan rumus
            atau memakai zirah tambahan dari Toko & Tas sebelum mencoba lagi.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={resetStage}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-3 text-sm font-bold text-white hover:bg-sky-700 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Coba Tantangan Lagi</span>
            </button>
            <button
              type="button"
              onClick={onExitToMap}
              className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Kembali ke Peta
            </button>
          </div>
        </div>
      )}

      {/* BAR STATUS KARAKTER BAWAH (Gaya Panel Kanan-Atas Referensi: Avatar, Lv, HP Bar, Bintang, Koin, XP, Kristal) */}
      <div className="rounded-2xl border-2 border-[#B88C43] bg-gradient-to-r from-[#282016] via-[#372B1D] to-[#282016] px-4 py-3 text-amber-50 shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Kiri: Avatar, Nama, Level, Bar HP */}
          <div className="flex items-center gap-3.5 min-w-[230px]">
            <img
              src={hero.image}
              alt={hero.name}
              referrerPolicy="no-referrer"
              className="h-12 w-12 rounded-xl object-cover border-2 border-amber-400 shrink-0"
            />
            <div className="space-y-1 flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                <span className="text-amber-100 truncate">
                  {progress.playerName || hero.name}
                </span>
                <span className="font-math text-amber-300 tabular-nums shrink-0">
                  Lv {lvlInfo.level}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-emerald-300 inline-flex items-center gap-1 shrink-0">
                  <Heart className="h-3 w-3 fill-rose-500 text-rose-500" />
                  HP
                </span>
                <div className="h-2.5 w-32 sm:w-40 overflow-hidden rounded-full bg-[#19130D] border border-[#6E5530]">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      hpPct > 50
                        ? 'bg-emerald-500'
                        : hpPct > 25
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                    }`}
                    style={{ width: `${hpPct}%` }}
                  />
                </div>
                <span className="font-math text-[11px] font-bold text-amber-100 tabular-nums">
                  {hearts}/{maxHearts}
                </span>
              </div>
            </div>
          </div>

          {/* Kanan: Bintang + Koin + XP + Kristal */}
          <div className="flex flex-wrap items-center gap-4 text-xs font-extrabold tabular-nums">
            <div className="flex items-center gap-0.5" title="Peringkat Petualang">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${
                    i < heroStats.stars ? 'fill-amber-400 text-amber-400' : 'text-stone-600'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-1.5 text-amber-300">
              <Coins className="h-4 w-4 text-amber-400" />
              <span>{progress.coins}</span>
              {sessionCoins > 0 && (
                <span className="text-emerald-300">(+{sessionCoins})</span>
              )}
            </div>

            <div className="flex items-center gap-1 text-purple-200">
              <Sparkles className="h-4 w-4 text-purple-300" />
              <span>{progress.xp} XP</span>
            </div>

            <div className="flex items-center gap-1 text-sky-300">
              <Gem className="h-4 w-4 text-sky-400" />
              <span>{progress.crystals.length}/3</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
