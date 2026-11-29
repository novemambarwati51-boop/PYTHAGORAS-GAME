import { AudioSettings, PlayerProgress, TopicTag } from '../types/game';

const PROGRESS_KEY = 'pythagora_kingdom_progress_v1';
const AUDIO_KEY = 'pythagora_kingdom_audio_v1';

export const DEFAULT_TOPIC_STATS: Record<TopicTag, { attempted: number; correct: number }> = {
  konsep_siku: { attempted: 0, correct: 0 },
  identifikasi_hipotenusa: { attempted: 0, correct: 0 },
  hitung_miring: { attempted: 0, correct: 0 },
  hitung_siku: { attempted: 0, correct: 0 },
  kontekstual: { attempted: 0, correct: 0 },
};

export const createInitialProgress = (): PlayerProgress => ({
  playerName: '',
  heroId: 'arka',
  xp: 0,
  coins: 100,
  unlockedLevels: [1],
  completedLevels: [],
  crystals: [],
  achievements: [],
  totalAnswered: 0,
  totalCorrect: 0,
  bestStreak: 0,
  topicStats: {
    konsep_siku: { attempted: 0, correct: 0 },
    identifikasi_hipotenusa: { attempted: 0, correct: 0 },
    hitung_miring: { attempted: 0, correct: 0 },
    hitung_siku: { attempted: 0, correct: 0 },
    kontekstual: { attempted: 0, correct: 0 },
  },
  hasSeenIntro: false,
  hasStudiedMaterial: false,
  practiceCompleted: 0,
  ownedGear: [
    { itemId: 'staff_oak', upgradeLevel: 0 },
    { itemId: 'robe_novice', upgradeLevel: 0 },
  ],
  equippedGear: {
    weapon: 'staff_oak',
    armor: 'robe_novice',
  },
});

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  musicEnabled: true,
  sfxEnabled: true,
  muted: false,
  musicVolume: 0.45,
  sfxVolume: 0.7,
};

export function loadProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    const base = createInitialProgress();
    return {
      ...base,
      ...parsed,
      ownedGear:
        Array.isArray(parsed.ownedGear) && parsed.ownedGear.length > 0
          ? parsed.ownedGear
          : base.ownedGear,
      equippedGear: {
        ...base.equippedGear,
        ...(parsed.equippedGear ?? {}),
      },
      topicStats: {
        ...base.topicStats,
        ...(parsed.topicStats ?? {}),
      },
    };
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(progress: PlayerProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota errors
  }
}

export function resetProgress(): PlayerProgress {
  const fresh = createInitialProgress();
  saveProgress(fresh);
  return fresh;
}

export function loadAudioSettings(): AudioSettings {
  try {
    const raw = localStorage.getItem(AUDIO_KEY);
    if (!raw) return DEFAULT_AUDIO_SETTINGS;
    return { ...DEFAULT_AUDIO_SETTINGS, ...(JSON.parse(raw) as Partial<AudioSettings>) };
  } catch {
    return DEFAULT_AUDIO_SETTINGS;
  }
}

export function saveAudioSettings(settings: AudioSettings): void {
  try {
    localStorage.setItem(AUDIO_KEY, JSON.stringify(settings));
  } catch {
    // Ignore quota errors
  }
}

export function computePlayerLevel(xp: number): {
  level: number;
  currentXpInLevel: number;
  xpForNextLevel: number;
  title: string;
} {
  const xpPerLevel = 300;
  const level = Math.floor(xp / xpPerLevel) + 1;
  const currentXpInLevel = xp % xpPerLevel;
  const titles = [
    'Petualang Pemula',
    'Penjelajah Siku-Siku',
    'Ahli Hipotenusa',
    'Ksatria Geometri',
    'Penjaga Kerajaan',
    'Master Pythagora',
  ];
  const title = titles[Math.min(level - 1, titles.length - 1)];
  return { level, currentXpInLevel, xpForNextLevel: xpPerLevel, title };
}
