export type DashboardTab =
  | 'map'
  | 'quiz'
  | 'gear'
  | 'materi'
  | 'character'
  | 'multiplayer'
  | 'evaluasi'
  | 'pengaturan';

export type ScreenView =
  | 'menu'
  | 'character'
  | 'map'
  | 'play'
  | 'multiplayer'
  | 'materi'
  | 'evaluasi'
  | 'statistik'
  | 'petunjuk'
  | 'tentang'
  | 'pengaturan'
  | 'victory';

export type HeroId = 'arka' | 'luna';

export type GearSlot = 'weapon' | 'armor' | 'helm' | 'artifact';

export type GearRarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface GearItem {
  id: string;
  name: string;
  slot: GearSlot;
  rarity: GearRarity;
  price: number;
  description: string;
  bonusXp: number;
  bonusCoins: number;
  extraHearts: number;
  precision: number;
  requiredCrystal?: CrystalId;
}

export interface OwnedGearEntry {
  itemId: string;
  upgradeLevel: number; // 0..3
}

export type Difficulty = 'easy' | 'medium' | 'hard';

export type QuestionType =
  | 'multiple_choice'
  | 'numeric_input'
  | 'identify_side'
  | 'story_problem'
  | 'step_order';

export type TopicTag =
  | 'konsep_siku'
  | 'identifikasi_hipotenusa'
  | 'hitung_miring'
  | 'hitung_siku'
  | 'kontekstual';

export type DiagramKind =
  | 'triangle'
  | 'identify_sides'
  | 'bridge'
  | 'ladder'
  | 'tower'
  | 'compass'
  | 'kite'
  | 'ship'
  | 'roof';

export interface QuestionDiagram {
  kind: DiagramKind;
  aLabel: string;
  bLabel: string;
  cLabel: string;
  aVal?: number;
  bVal?: number;
  cVal?: number;
  rightAngleAt?: 'bottom-left' | 'bottom-right';
  highlightTarget?: 'a' | 'b' | 'c' | 'none';
  contextCaption?: string;
}

export interface Question {
  id: string;
  difficulty: Difficulty;
  type: QuestionType;
  topic: TopicTag;
  prompt: string;
  diagram?: QuestionDiagram;
  options?: { id: string; label: string }[];
  correctAnswer: string;
  numericTolerance?: number;
  unit?: string;
  hint: string;
  explanation: string[];
}

export type LevelId = 1 | 2 | 3;

export type CrystalId = 'forest' | 'mountain' | 'castle';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  unlockedAt?: string;
}

export interface TopicStat {
  attempted: number;
  correct: number;
}

export interface EvaluationAttempt {
  mode: 'pretest' | 'posttest';
  score: number;
  correctCount: number;
  wrongCount: number;
  totalQuestions: number;
  percentage: number;
  weakTopics: TopicTag[];
  completedAt: string;
}

export interface AudioSettings {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  muted: boolean;
  musicVolume: number; // 0 to 1
  sfxVolume: number; // 0 to 1
}

export interface PlayerProgress {
  playerName: string;
  heroId: HeroId;
  xp: number;
  coins: number;
  unlockedLevels: LevelId[];
  completedLevels: LevelId[];
  crystals: CrystalId[];
  achievements: string[];
  totalAnswered: number;
  totalCorrect: number;
  bestStreak: number;
  topicStats: Record<TopicTag, TopicStat>;
  preTest?: EvaluationAttempt;
  postTest?: EvaluationAttempt;
  hasSeenIntro: boolean;
  hasStudiedMaterial: boolean;
  practiceCompleted: number;
  ownedGear: OwnedGearEntry[];
  equippedGear: Partial<Record<GearSlot, string>>;
}

export interface MultiplayerParticipant {
  id: string;
  name: string;
  heroId: HeroId;
  isBot: boolean;
  score: number;
  correctCount: number;
  answers: { questionId: string; isCorrect: boolean; points: number }[];
}

export interface MultiplayerRoom {
  code: string;
  hostName: string;
  difficulty: Difficulty | 'mixed';
  questionIds: string[];
  participants: MultiplayerParticipant[];
  status: 'lobby' | 'playing' | 'finished';
  currentQuestionIndex: number;
  currentTurnIndex: number;
}

export const HERO_PROFILES: Record<
  HeroId,
  {
    id: HeroId;
    name: string;
    role: string;
    specialty: string;
    description: string;
    image: string;
    accentColor: string;
  }
> = {
  arka: {
    id: 'arka',
    name: 'Arka',
    role: 'Penyihir Muda',
    specialty: 'Sihir Sudut & Rumus Cepat',
    description:
      'Penyihir muda berbakat dari Akademi Geometri yang memancarkan energi kristal untuk mengungkap sisi miring segitiga.',
    image: '/src/assets/images/char_arka_mage_1795921774287.jpg',
    accentColor: '#0EA5E9',
  },
  luna: {
    id: 'luna',
    name: 'Luna',
    role: 'Ksatria Geometri',
    specialty: 'Perisai Siku-Siku & Ketelitian',
    description:
      'Ksatria pelindung Kerajaan Pythagora yang membawa perisai segitiga emas untuk menangkis mantra gelap Shadow Math.',
    image: '/src/assets/images/char_luna_knight_1795921775243.jpg',
    accentColor: '#10B981',
  },
};

export const NPC_IMAGES = {
  professor: '/src/assets/images/npc_prof_pythagoras_1795921776603.jpg',
  shadowMath: '/src/assets/images/boss_shadow_math_1795921776521.jpg',
  kingdomHero: '/src/assets/images/kingdom_hero_backdrop_1795921773739.jpg',
  victoryKingdom: '/src/assets/images/victory_kingdom_celebration_1795921776374.jpg',
};

export const TOPIC_LABELS: Record<TopicTag, string> = {
  konsep_siku: 'Pengertian Segitiga Siku-Siku',
  identifikasi_hipotenusa: 'Identifikasi Sisi Miring (Hipotenusa)',
  hitung_miring: 'Menghitung Panjang Sisi Miring (c)',
  hitung_siku: 'Menghitung Panjang Sisi Siku-Siku (a atau b)',
  kontekstual: 'Penerapan Soal Cerita Pythagoras',
};
