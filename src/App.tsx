/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { LEVELS } from './data/levels';
import { TopBar } from './components/TopBar';
import { ParallaxBackdrop } from './components/ParallaxBackdrop';
import { LevelPortalTransition } from './components/LevelPortalTransition';
import { MainMenuScreen } from './screens/MainMenuScreen';
import { CharacterSelectScreen } from './screens/CharacterSelectScreen';
import { WorldMapScreen } from './screens/WorldMapScreen';
import { GameplayScreen } from './screens/GameplayScreen';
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
  EvaluationAttempt,
  HeroId,
  LevelId,
  PlayerProgress,
  ScreenView,
  TopicTag,
} from './types/game';
import {
  loadAudioSettings,
  loadProgress,
  resetProgress,
  saveAudioSettings,
  saveProgress,
} from './services/storage';
import { audioEngine } from './utils/audioEngine';

export default function App() {
  const [screen, setScreen] = useState<ScreenView>('menu');
  const [activeLevel, setActiveLevel] = useState<LevelId>(1);
  const [portalLevel, setPortalLevel] = useState<LevelId | null>(null);
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [audioSettings, setAudioSettings] = useState<AudioSettings>(() => loadAudioSettings());

  useEffect(() => {
    audioEngine.updateSettings(audioSettings);
    saveAudioSettings(audioSettings);
  }, [audioSettings]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    if (screen !== 'play' && screen !== 'victory') {
      audioEngine.playMusic('menu');
    }
  }, [screen]);

  const navigate = (next: ScreenView) => {
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleMute = () => {
    audioEngine.unlockAndResume();
    setAudioSettings((prev) => ({
      ...prev,
      muted: !prev.muted,
      musicEnabled: prev.muted ? true : prev.musicEnabled,
    }));
  };

  const handleToggleMusic = () => {
    audioEngine.unlockAndResume('menu');
    setAudioSettings((prev) => ({
      ...prev,
      muted: false,
      musicEnabled: !prev.musicEnabled,
    }));
  };

  const handleConfirmCharacter = (name: string, heroId: HeroId) => {
    setProgress((prev) => ({
      ...prev,
      playerName: name,
      heroId,
      hasSeenIntro: true,
    }));
    navigate('map');
  };

  const handleStartLevel = (levelId: LevelId) => {
    audioEngine.unlockAndResume();
    audioEngine.playSfx('unlock');
    setActiveLevel(levelId);
    setPortalLevel(levelId);
  };

  const finishPortalTransition = () => {
    setPortalLevel(null);
    navigate('play');
  };

  const handleRecordAnswer = ({
    topic,
    isCorrect,
    xpEarned,
    coinsEarned,
    currentStreak,
  }: {
    topic: TopicTag;
    isCorrect: boolean;
    xpEarned: number;
    coinsEarned: number;
    currentStreak: number;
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
        preTest: nextPre,
        postTest: nextPost,
        achievements: Array.from(nextAchievements),
      };
    });
  };

  const handleResetProgress = () => {
    const fresh = resetProgress();
    setProgress(fresh);
  };

  const portalLevelConfig = portalLevel ? LEVELS.find((l) => l.id === portalLevel) : null;

  return (
    <div className="relative min-h-screen flex flex-col text-slate-900">
      <ParallaxBackdrop screen={screen} activeLevelId={activeLevel} />

      <TopBar
        currentScreen={screen}
        onNavigate={navigate}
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

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={screen}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            {screen === 'menu' && (
              <MainMenuScreen
                progress={progress}
                audioSettings={audioSettings}
                onNavigate={navigate}
                onToggleMusic={handleToggleMusic}
              />
            )}

            {screen === 'character' && (
              <CharacterSelectScreen
                initialName={progress.playerName}
                initialHeroId={progress.heroId}
                onConfirm={handleConfirmCharacter}
                onBack={() => navigate('menu')}
              />
            )}

            {screen === 'map' && (
              <WorldMapScreen
                progress={progress}
                onStartLevel={handleStartLevel}
                onNavigate={navigate}
              />
            )}

            {screen === 'play' && (
              <GameplayScreen
                levelId={activeLevel}
                progress={progress}
                onRecordAnswer={handleRecordAnswer}
                onCompleteLevel={handleCompleteLevel}
                onExitToMap={() => navigate('map')}
                onGoVictory={() => navigate('victory')}
              />
            )}

            {screen === 'materi' && <MaterialScreen onNavigate={navigate} />}

            {screen === 'evaluasi' && (
              <EvaluationScreen
                progress={progress}
                onSaveEvaluation={handleSaveEvaluation}
                onNavigate={navigate}
              />
            )}

            {screen === 'multiplayer' && (
              <MultiplayerScreen
                defaultName={progress.playerName}
                defaultHeroId={progress.heroId}
                onBackMenu={() => navigate('menu')}
              />
            )}

            {screen === 'statistik' && (
              <StatsScreen progress={progress} onNavigate={navigate} />
            )}

            {screen === 'pengaturan' && (
              <SettingsScreen
                audioSettings={audioSettings}
                onUpdateAudio={setAudioSettings}
                onResetProgress={handleResetProgress}
                onBackMenu={() => navigate('menu')}
              />
            )}

            {screen === 'petunjuk' && <GuideScreen onNavigate={navigate} />}

            {screen === 'tentang' && <AboutScreen onNavigate={navigate} />}

            {screen === 'victory' && (
              <VictoryScreen
                progress={progress}
                onPlayAgain={() => navigate('map')}
                onBackToMenu={() => navigate('menu')}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="no-print border-t border-slate-200/80 bg-white/90 backdrop-blur-sm py-4 px-4 sm:px-6 text-center text-xs text-slate-500">
        PYTHAGORA: THE LOST KINGDOM · Media Pembelajaran Interaktif Teorema Pythagoras SMP Kelas VIII
      </footer>
    </div>
  );
}
