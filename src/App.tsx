/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  ClipboardCheck,
  Coins,
  Gem,
  Map,
  Plus,
  RotateCcw,
  Settings,
  ShoppingBag,
  Sparkles,
  Swords,
  User,
  Users,
} from 'lucide-react';
import { LEVELS } from './data/levels';
import { getUpgradeCost } from './data/gear';
import { TopBar } from './components/TopBar';
import { ParallaxBackdrop } from './components/ParallaxBackdrop';
import { LevelPortalTransition } from './components/LevelPortalTransition';
import { CharacterSelectScreen } from './screens/CharacterSelectScreen';
import { WorldMapScreen } from './screens/WorldMapScreen';
import { GameplayScreen } from './screens/GameplayScreen';
import { ShopInventoryPanel } from './screens/ShopInventoryPanel';
import { MaterialScreen } from './screens/MaterialScreen';
import { EvaluationScreen } from './screens/EvaluationScreen';
import { MultiplayerScreen } from './screens/MultiplayerScreen';
import { StatsScreen } from './screens/StatsScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { GuideScreen } from './screens/GuideScreen';
import { AboutScreen } from './screens/AboutScreen';
import { VictoryScreen } from './screens/VictoryScreen';
import {
  AudioSettings,
  DashboardTab,
  EvaluationAttempt,
  GearItem,
  GearSlot,
  HERO_PROFILES,
  HeroId,
  LevelId,
  PlayerProgress,
  ScreenView,
  TopicTag,
} from './types/game';
import {
  computePlayerLevel,
  loadAudioSettings,
  loadProgress,
  resetProgress,
  saveAudioSettings,
  saveProgress,
} from './services/storage';
import { audioEngine } from './utils/audioEngine';

export default function App() {
  const [activeTab, setActiveTab] = useState<DashboardTab>('map');
  const [showVictory, setShowVictory] = useState(false);
  const [quizMode, setQuizMode] = useState<'level' | 'practice'>('level');
  const [evalSubTab, setEvalSubTab] = useState<'evaluasi' | 'statistik'>('evaluasi');
  const [settingsSubTab, setSettingsSubTab] = useState<'audio' | 'petunjuk' | 'tentang'>('audio');

  const [activeLevel, setActiveLevel] = useState<LevelId>(1);
  const [portalLevel, setPortalLevel] = useState<LevelId | null>(null);
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [audioSettings, setAudioSettings] = useState<AudioSettings>(() => loadAudioSettings());
  const [quickName, setQuickName] = useState('');
  const [restartConfirmOpen, setRestartConfirmOpen] = useState(false);

  useEffect(() => {
    audioEngine.updateSettings(audioSettings);
    saveAudioSettings(audioSettings);
  }, [audioSettings]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    if (showVictory) return;
    if (activeTab === 'quiz') return;
    audioEngine.playMusic('menu');
  }, [activeTab, showVictory]);

  const selectDashboardTab = (tab: DashboardTab) => {
    setShowVictory(false);
    setActiveTab(tab);
    if (tab === 'materi') {
      setProgress((prev) =>
        prev.hasStudiedMaterial ? prev : { ...prev, hasStudiedMaterial: true }
      );
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Adapter untuk layar internal yang masih memanggil ScreenView
  const navigateFromScreen = (next: ScreenView) => {
    if (next === 'victory') {
      setShowVictory(true);
      return;
    }
    setShowVictory(false);
    if (next === 'menu' || next === 'map') {
      selectDashboardTab('map');
    } else if (next === 'play') {
      setQuizMode('level');
      selectDashboardTab('quiz');
    } else if (next === 'materi') {
      selectDashboardTab('materi');
    } else if (next === 'character') {
      selectDashboardTab('character');
    } else if (next === 'multiplayer') {
      selectDashboardTab('multiplayer');
    } else if (next === 'evaluasi') {
      setEvalSubTab('evaluasi');
      selectDashboardTab('evaluasi');
    } else if (next === 'statistik') {
      setEvalSubTab('statistik');
      selectDashboardTab('evaluasi');
    } else if (next === 'pengaturan') {
      setSettingsSubTab('audio');
      selectDashboardTab('pengaturan');
    } else if (next === 'petunjuk') {
      setSettingsSubTab('petunjuk');
      selectDashboardTab('pengaturan');
    } else if (next === 'tentang') {
      setSettingsSubTab('tentang');
      selectDashboardTab('pengaturan');
    }
  };

  const handleToggleMute = () => {
    audioEngine.unlockAndResume();
    setAudioSettings((prev) => ({
      ...prev,
      muted: !prev.muted,
      musicEnabled: prev.muted ? true : prev.musicEnabled,
    }));
  };

  const handleConfirmCharacter = (name: string, heroId: HeroId) => {
    setProgress((prev) => ({
      ...prev,
      playerName: name,
      heroId,
      hasSeenIntro: true,
    }));
    selectDashboardTab('map');
  };

  const handleStartLevel = (levelId: LevelId) => {
    audioEngine.unlockAndResume();
    audioEngine.playSfx('unlock');
    setActiveLevel(levelId);
    setQuizMode('level');
    setPortalLevel(levelId);
  };

  const handleStartPractice = () => {
    audioEngine.unlockAndResume();
    audioEngine.playSfx('click');
    setQuizMode('practice');
    selectDashboardTab('quiz');
  };

  const finishPortalTransition = () => {
    setPortalLevel(null);
    setShowVictory(false);
    setActiveTab('quiz');
  };

  const handleRecordAnswer = ({
    topic,
    isCorrect,
    xpEarned,
    coinsEarned,
    currentStreak,
    isPractice,
  }: {
    topic: TopicTag;
    isCorrect: boolean;
    xpEarned: number;
    coinsEarned: number;
    currentStreak: number;
    isPractice?: boolean;
  }) => {
    setProgress((prev) => {
      const nextAchievements = new Set(prev.achievements);
      nextAchievements.add('first_step');
      if (currentStreak >= 5) {
        nextAchievements.add('streak_master');
      }

      const prevTopic = prev.topicStats[topic];
      return {
        ...prev,
        xp: prev.xp + xpEarned,
        coins: prev.coins + coinsEarned,
        totalAnswered: prev.totalAnswered + 1,
        totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
        bestStreak: Math.max(prev.bestStreak, currentStreak),
        practiceCompleted:
          isPractice && isCorrect ? prev.practiceCompleted + 1 : prev.practiceCompleted,
        achievements: Array.from(nextAchievements),
        topicStats: {
          ...prev.topicStats,
          [topic]: {
            attempted: prevTopic.attempted + 1,
            correct: prevTopic.correct + (isCorrect ? 1 : 0),
          },
        },
      };
    });
  };

  const handleCompleteLevel = (levelId: LevelId) => {
    const levelCfg = LEVELS.find((l) => l.id === levelId);
    if (!levelCfg) return;

    setProgress((prev) => {
      const nextUnlocked = new Set<LevelId>(prev.unlockedLevels);
      if (levelId === 1) nextUnlocked.add(2);
      if (levelId === 2) nextUnlocked.add(3);

      const nextCompleted = new Set<LevelId>(prev.completedLevels);
      nextCompleted.add(levelId);

      const nextCrystals = new Set(prev.crystals);
      nextCrystals.add(levelCfg.crystalId);

      const nextAchievements = new Set(prev.achievements);
      if (levelId === 1) nextAchievements.add('forest_guardian');
      if (levelId === 2) nextAchievements.add('tower_architect');
      if (levelId === 3) nextAchievements.add('master_pythagora');

      return {
        ...prev,
        xp: prev.xp + levelCfg.bonusXp,
        coins: prev.coins + 100,
        unlockedLevels: Array.from(nextUnlocked),
        completedLevels: Array.from(nextCompleted),
        crystals: Array.from(nextCrystals),
        achievements: Array.from(nextAchievements),
      };
    });
  };

  const handleSaveEvaluation = (attempt: EvaluationAttempt) => {
    setProgress((prev) => {
      const nextPre = attempt.mode === 'pretest' ? attempt : prev.preTest;
      const nextPost = attempt.mode === 'posttest' ? attempt : prev.postTest;
      const nextAchievements = new Set(prev.achievements);
      if (nextPre && nextPost && nextPost.score >= 80) {
        nextAchievements.add('evaluation_hero');
      }
      return {
        ...prev,
        hasSeenIntro: true,
        preTest: nextPre,
        postTest: nextPost,
        achievements: Array.from(nextAchievements),
      };
    });
  };

  // Aksi Toko & Perlengkapan RPG
  const handleBuyGear = (item: GearItem) => {
    setProgress((prev) => {
      if (prev.coins < item.price) return prev;
      if (prev.ownedGear.some((g) => g.itemId === item.id)) return prev;
      return {
        ...prev,
        coins: prev.coins - item.price,
        ownedGear: [...prev.ownedGear, { itemId: item.id, upgradeLevel: 0 }],
        equippedGear: {
          ...prev.equippedGear,
          [item.slot]: item.id,
        },
      };
    });
  };

  const handleEquipGear = (item: GearItem) => {
    setProgress((prev) => ({
      ...prev,
      equippedGear: {
        ...prev.equippedGear,
        [item.slot]: item.id,
      },
    }));
  };

  const handleUnequipSlot = (slot: GearSlot) => {
    setProgress((prev) => {
      const nextEq = { ...prev.equippedGear };
      delete nextEq[slot];
      return {
        ...prev,
        equippedGear: nextEq,
      };
    });
  };

  const handleUpgradeGear = (item: GearItem) => {
    setProgress((prev) => {
      const target = prev.ownedGear.find((g) => g.itemId === item.id);
      if (!target || target.upgradeLevel >= 3) return prev;
      const cost = getUpgradeCost(item, target.upgradeLevel);
      if (prev.coins < cost) return prev;
      return {
        ...prev,
        coins: prev.coins - cost,
        ownedGear: prev.ownedGear.map((g) =>
          g.itemId === item.id ? { ...g, upgradeLevel: g.upgradeLevel + 1 } : g
        ),
      };
    });
  };

  const handleSellGear = (item: GearItem) => {
    setProgress((prev) => {
      if (!prev.ownedGear.some((g) => g.itemId === item.id)) return prev;
      const refund = Math.round(item.price * 0.5);
      const nextEq = { ...prev.equippedGear };
      if (nextEq[item.slot] === item.id) {
        delete nextEq[item.slot];
      }
      return {
        ...prev,
        coins: prev.coins + refund,
        ownedGear: prev.ownedGear.filter((g) => g.itemId !== item.id),
        equippedGear: nextEq,
      };
    });
  };

  const handleResetProgress = () => {
    const fresh = resetProgress();
    setProgress(fresh);
    setActiveLevel(1);
    setQuizMode('level');
    setPortalLevel(null);
    setShowVictory(false);
    setQuickName('');
    setEvalSubTab('evaluasi');
    setSettingsSubTab('audio');
  };

  const handleRestartFromBeginning = () => {
    audioEngine.unlockAndResume('menu');
    audioEngine.playSfx('unlock');
    handleResetProgress();
    setRestartConfirmOpen(false);
    setActiveTab('map');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const portalLevelConfig = portalLevel ? LEVELS.find((l) => l.id === portalLevel) : null;
  const hero = HERO_PROFILES[progress.heroId];
  const lvlInfo = computePlayerLevel(progress.xp);

  const parallaxScreen: ScreenView = showVictory
    ? 'victory'
    : activeTab === 'quiz'
    ? 'play'
    : activeTab === 'gear'
    ? 'map'
    : (activeTab as ScreenView);

  const dockTabs: { id: DashboardTab; label: string; icon: typeof Map }[] = [
    { id: 'map', label: 'Peta Misi', icon: Map },
    { id: 'quiz', label: 'Arena Kuis', icon: Swords },
    { id: 'gear', label: 'Toko & Tas', icon: ShoppingBag },
    { id: 'materi', label: 'Materi', icon: BookOpen },
    { id: 'character', label: 'Karakter', icon: User },
    { id: 'multiplayer', label: 'Multiplayer', icon: Users },
    { id: 'evaluasi', label: 'Evaluasi', icon: ClipboardCheck },
    { id: 'pengaturan', label: 'Pengaturan', icon: Settings },
  ];

  return (
    <div className="relative min-h-screen flex flex-col text-slate-900">
      <ParallaxBackdrop screen={parallaxScreen} activeLevelId={activeLevel} />

      <TopBar
        activeTab={showVictory ? 'victory' : activeTab}
        onSelectTab={selectDashboardTab}
        audioSettings={audioSettings}
        onUpdateAudio={setAudioSettings}
        onToggleMute={handleToggleMute}
      />

      <AnimatePresence>
        {portalLevelConfig && (
          <LevelPortalTransition
            level={portalLevelConfig}
            onFinish={finishPortalTransition}
          />
        )}
      </AnimatePresence>

      {/* SATU DASHBOARD GAME TERPADU */}
      <main className="flex-1">
        <div className="mx-auto max-w-[1380px] px-3 sm:px-6 py-4 sm:py-6 space-y-5">
          {/* Bilah Ikon RPG Dashboard & Mata Uang (Gaya Panel Kanan-Bawah Referensi) */}
          <section
            aria-label="Navigasi Dashboard RPG Pythagora"
            className="no-print rounded-2xl border-2 border-[#B88C43] bg-gradient-to-r from-[#282016] via-[#3A2D1E] to-[#282016] px-3 sm:px-4 py-2.5 text-amber-50 shadow-lg"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              {/* 8 Ikon-Tab RPG Satu Baris */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
                {dockTabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = !showVictory && activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        audioEngine.unlockAndResume('menu');
                        audioEngine.playSfx('click');
                        selectDashboardTab(tab.id);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-gradient-to-b from-amber-400 to-amber-500 text-slate-950 shadow-sm'
                          : 'bg-[#3A2D1F]/80 text-amber-100/85 border border-[#6E5530]/60 hover:bg-[#4D3C29] hover:text-white'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Status Koin, Kristal, Level & Profil Cepat */}
              <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3 text-xs font-extrabold tabular-nums">
                <button
                  type="button"
                  onClick={() => selectDashboardTab('character')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#1D160F] border border-[#6E5530] px-2.5 py-1.5 hover:border-amber-400 transition-colors cursor-pointer"
                >
                  <img
                    src={hero.image}
                    alt={hero.name}
                    referrerPolicy="no-referrer"
                    className="h-6 w-6 rounded-md object-cover border border-amber-400"
                  />
                  <span className="text-amber-100 max-w-[110px] truncate">
                    {progress.playerName || hero.name}
                  </span>
                  <span className="text-amber-300">Lv.{lvlInfo.level}</span>
                </button>

                <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D160F] border border-[#6E5530] px-3 py-1.5 text-amber-300">
                  <Coins className="h-3.5 w-3.5 text-amber-400" />
                  <span>{progress.coins}</span>
                  <button
                    type="button"
                    onClick={handleStartPractice}
                    title="Tambah Koin lewat Latihan Kuis"
                    className="ml-1 flex h-4 w-4 items-center justify-center rounded bg-emerald-600 text-white hover:bg-emerald-500 cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>

                <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D160F] border border-[#6E5530] px-3 py-1.5 text-sky-300">
                  <Gem className="h-3.5 w-3.5 text-sky-400" />
                  <span>{progress.crystals.length}/3</span>
                </div>

                <div className="hidden sm:inline-flex items-center gap-1 rounded-xl bg-[#1D160F] border border-[#6E5530] px-3 py-1.5 text-purple-200">
                  <Sparkles className="h-3.5 w-3.5 text-purple-300" />
                  <span>{progress.xp} XP</span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('click');
                    setRestartConfirmOpen(true);
                  }}
                  title="Main ulang game dari awal"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/50 bg-rose-950/70 px-3 py-1.5 text-xs font-extrabold text-rose-100 hover:bg-rose-900 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Main Ulang</span>
                </button>
              </div>
            </div>
          </section>

          {/* Modal Konfirmasi Main Ulang dari Awal */}
          <AnimatePresence>
            {restartConfirmOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
                role="dialog"
                aria-modal="true"
                aria-labelledby="restart-modal-title"
              >
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  transition={{ duration: 0.16 }}
                  className="w-full max-w-md rounded-3xl border-2 border-[#C8A66A] bg-[#FBF4E4] p-6 shadow-2xl space-y-4 text-slate-900"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-700 border border-rose-300">
                      <RotateCcw className="h-5 w-5" />
                    </div>
                    <div>
                      <h2
                        id="restart-modal-title"
                        className="font-display text-lg font-extrabold text-[#241A0F]"
                      >
                        Main Ulang Game dari Awal?
                      </h2>
                      <p className="text-xs font-semibold text-[#6E532D]">
                        Reset seluruh petualangan ke titik awal
                      </p>
                    </div>
                  </div>

                  <p className="text-sm text-[#4A3822] leading-relaxed">
                    Seluruh progres misi, kristal, XP, perlengkapan yang dibeli, dan hasil evaluasi
                    akan diatur ulang kembali ke awal agar kamu bisa memulai petualangan baru.
                  </p>

                  <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('click');
                        setRestartConfirmOpen(false);
                      }}
                      className="rounded-xl border border-[#C8A66A] bg-white px-4 py-2.5 text-xs font-extrabold text-[#4A3822] hover:bg-amber-50 cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={handleRestartFromBeginning}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-rose-700 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Ya, Mulai dari Awal</span>
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Banner Sambutan Nama Petualang jika belum diisi */}
          {!progress.playerName.trim() && activeTab !== 'character' && !showVictory && (
            <div className="rounded-2xl border-2 border-[#C8A66A] bg-[#FBF4E4] px-4 py-3.5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={hero.image}
                  alt={hero.name}
                  referrerPolicy="no-referrer"
                  className="h-11 w-11 rounded-xl object-cover border-2 border-amber-500 shrink-0"
                />
                <div className="text-xs sm:text-sm text-[#2B1F12]">
                  <p className="font-extrabold">
                    Selamat datang di Kerajaan Pythagora! Siapa nama petualangmu?
                  </p>
                  <p className="text-xs text-[#6E532D]">
                    Isi namamu untuk tampil di Peta Misi, Papan Peringkat, dan Sertifikat.
                  </p>
                </div>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const clean = quickName.trim();
                  if (clean.length < 2) return;
                  audioEngine.playSfx('unlock');
                  setProgress((prev) => ({
                    ...prev,
                    playerName: clean,
                    hasSeenIntro: true,
                  }));
                }}
                className="flex flex-wrap items-center gap-2 shrink-0"
              >
                <input
                  type="text"
                  maxLength={28}
                  value={quickName}
                  onChange={(e) => setQuickName(e.target.value)}
                  placeholder="Ketik namamu..."
                  className="rounded-xl border border-[#B88C43] bg-white px-3 py-2 text-xs font-bold text-slate-900 focus:border-emerald-600 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={quickName.trim().length < 2}
                  className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-600 disabled:bg-slate-300 disabled:text-slate-500 cursor-pointer whitespace-nowrap"
                >
                  Simpan Nama
                </button>
                <button
                  type="button"
                  onClick={() => selectDashboardTab('character')}
                  className="rounded-xl border border-[#B88C43] bg-white px-3 py-2 text-xs font-bold text-[#4A3822] hover:bg-amber-50 cursor-pointer whitespace-nowrap"
                >
                  Pilih Arka / Luna
                </button>
              </form>
            </div>
          )}

          {/* KONTEN WORKSPACE AKTIF DALAM SATU DASHBOARD */}
          <AnimatePresence mode="wait">
            <motion.div
              key={showVictory ? 'victory' : activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {showVictory ? (
                <VictoryScreen
                  progress={progress}
                  onPlayAgain={() => selectDashboardTab('map')}
                  onBackToMenu={() => selectDashboardTab('map')}
                  onRestartFromBeginning={() => setRestartConfirmOpen(true)}
                />
              ) : (
                <>
                  {activeTab === 'map' && (
                    <WorldMapScreen
                      progress={progress}
                      onStartLevel={handleStartLevel}
                      onStartPractice={handleStartPractice}
                      onNavigateTab={selectDashboardTab}
                      onMarkIntroSeen={() =>
                        setProgress((prev) =>
                          prev.hasSeenIntro ? prev : { ...prev, hasSeenIntro: true }
                        )
                      }
                    />
                  )}

                  {activeTab === 'quiz' && (
                    <GameplayScreen
                      levelId={activeLevel}
                      mode={quizMode}
                      progress={progress}
                      onSelectLevel={(lvl) => {
                        setActiveLevel(lvl);
                        setQuizMode('level');
                      }}
                      onSelectPractice={() => setQuizMode('practice')}
                      onRecordAnswer={handleRecordAnswer}
                      onCompleteLevel={handleCompleteLevel}
                      onExitToMap={() => selectDashboardTab('map')}
                      onGoVictory={() => setShowVictory(true)}
                    />
                  )}

                  {activeTab === 'gear' && (
                    <ShopInventoryPanel
                      progress={progress}
                      onBuyGear={handleBuyGear}
                      onEquipGear={handleEquipGear}
                      onUnequipSlot={handleUnequipSlot}
                      onUpgradeGear={handleUpgradeGear}
                      onSellGear={handleSellGear}
                      onSwitchHero={(heroId) =>
                        setProgress((prev) => ({ ...prev, heroId }))
                      }
                      onGoEarnCoins={handleStartPractice}
                    />
                  )}

                  {activeTab === 'materi' && (
                    <div className="rounded-3xl border-2 border-[#C8A66A] bg-white/95 shadow-md overflow-hidden">
                      <MaterialScreen onNavigate={navigateFromScreen} />
                    </div>
                  )}

                  {activeTab === 'character' && (
                    <div className="rounded-3xl border-2 border-[#C8A66A] bg-[#FBF4E4] shadow-md overflow-hidden">
                      <CharacterSelectScreen
                        initialName={progress.playerName}
                        initialHeroId={progress.heroId}
                        onConfirm={handleConfirmCharacter}
                        onBack={() => selectDashboardTab('map')}
                      />
                    </div>
                  )}

                  {activeTab === 'multiplayer' && (
                    <div className="rounded-3xl border-2 border-[#C8A66A] bg-white/95 shadow-md overflow-hidden">
                      <MultiplayerScreen
                        defaultName={progress.playerName}
                        defaultHeroId={progress.heroId}
                        onBackMenu={() => selectDashboardTab('map')}
                      />
                    </div>
                  )}

                  {activeTab === 'evaluasi' && (
                    <div className="rounded-3xl border-2 border-[#C8A66A] bg-white/95 shadow-md overflow-hidden">
                      <div className="border-b border-[#DFC99B] bg-[#FBF4E4] px-5 py-3 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            audioEngine.playSfx('click');
                            setEvalSubTab('evaluasi');
                          }}
                          className={`rounded-xl px-4 py-2 text-xs font-extrabold cursor-pointer ${
                            evalSubTab === 'evaluasi'
                              ? 'bg-[#3C2D1E] text-amber-200'
                              : 'bg-white text-slate-700 border border-[#D2B47C]'
                          }`}
                        >
                          Pre-Test & Post-Test
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            audioEngine.playSfx('click');
                            setEvalSubTab('statistik');
                          }}
                          className={`rounded-xl px-4 py-2 text-xs font-extrabold cursor-pointer ${
                            evalSubTab === 'statistik'
                              ? 'bg-[#3C2D1E] text-amber-200'
                              : 'bg-white text-slate-700 border border-[#D2B47C]'
                          }`}
                        >
                          Statistik & Pencapaian
                        </button>
                      </div>

                      {evalSubTab === 'evaluasi' ? (
                        <EvaluationScreen
                          progress={progress}
                          onSaveEvaluation={handleSaveEvaluation}
                          onNavigate={navigateFromScreen}
                        />
                      ) : (
                        <StatsScreen progress={progress} onNavigate={navigateFromScreen} />
                      )}
                    </div>
                  )}

                  {activeTab === 'pengaturan' && (
                    <div className="rounded-3xl border-2 border-[#C8A66A] bg-white/95 shadow-md overflow-hidden">
                      <div className="border-b border-[#DFC99B] bg-[#FBF4E4] px-5 py-3 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            audioEngine.playSfx('click');
                            setSettingsSubTab('audio');
                          }}
                          className={`rounded-xl px-4 py-2 text-xs font-extrabold cursor-pointer ${
                            settingsSubTab === 'audio'
                              ? 'bg-[#3C2D1E] text-amber-200'
                              : 'bg-white text-slate-700 border border-[#D2B47C]'
                          }`}
                        >
                          Audio & Reset Data
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            audioEngine.playSfx('click');
                            setSettingsSubTab('petunjuk');
                          }}
                          className={`rounded-xl px-4 py-2 text-xs font-extrabold cursor-pointer ${
                            settingsSubTab === 'petunjuk'
                              ? 'bg-[#3C2D1E] text-amber-200'
                              : 'bg-white text-slate-700 border border-[#D2B47C]'
                          }`}
                        >
                          Petunjuk Bermain
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            audioEngine.playSfx('click');
                            setSettingsSubTab('tentang');
                          }}
                          className={`rounded-xl px-4 py-2 text-xs font-extrabold cursor-pointer ${
                            settingsSubTab === 'tentang'
                              ? 'bg-[#3C2D1E] text-amber-200'
                              : 'bg-white text-slate-700 border border-[#D2B47C]'
                          }`}
                        >
                          Tentang Game
                        </button>
                      </div>

                      {settingsSubTab === 'audio' && (
                        <SettingsScreen
                          audioSettings={audioSettings}
                          onUpdateAudio={setAudioSettings}
                          onResetProgress={handleResetProgress}
                          onBackMenu={() => selectDashboardTab('map')}
                        />
                      )}
                      {settingsSubTab === 'petunjuk' && (
                        <GuideScreen onNavigate={navigateFromScreen} />
                      )}
                      {settingsSubTab === 'tentang' && (
                        <AboutScreen onNavigate={navigateFromScreen} />
                      )}
                    </div>
                  )}
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      <footer className="no-print border-t border-[#C8A66A]/60 bg-[#231B12]/95 py-3.5 px-4 sm:px-6 text-center text-xs text-amber-200/80">
        PYTHAGORA: THE LOST KINGDOM · Media Pembelajaran Interaktif Teorema Pythagoras SMP Kelas VIII
      </footer>
    </div>
  );
}
