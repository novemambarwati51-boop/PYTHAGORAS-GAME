import { Achievement, CrystalId, LevelId } from '../types/game';

export interface LevelConfig {
  id: LevelId;
  title: string;
  subtitle: string;
  difficultyLabel: 'Mudah' | 'Sedang' | 'Sulit · Boss';
  difficultyKey: 'easy' | 'medium' | 'hard';
  locationName: string;
  missionSummary: string;
  storyIntro: string;
  crystalId: CrystalId;
  crystalName: string;
  crystalColor: string;
  questionCount: number;
  bonusXp: number;
  musicTheme: 'forest' | 'mountain' | 'boss';
  topicsFocus: string[];
  featuredQuestionIds: string[];
}

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    title: 'Level 1: Forest of Triangles',
    subtitle: 'Misi Memperbaiki Jembatan Hutan',
    difficultyLabel: 'Mudah',
    difficultyKey: 'easy',
    locationName: 'Hutan Segitiga Ajaib',
    missionSummary:
      'Jembatan penyeberangan sungai di hutan hancur akibat mantra Shadow Math. Selesaikan 5 tantangan dasar segitiga siku-siku untuk memasang kembali papan jembatan dan merebut Kristal Emerald!',
    storyIntro:
      'Selamat datang di Forest of Triangles! Professor Pythagoras menunggu di tepi sungai. Setiap jawaban benar akan memasang satu bagian jembatan ajaib menuju menara berikutnya.',
    crystalId: 'forest',
    crystalName: 'Kristal Hutan Emerald',
    crystalColor: '#10B981',
    questionCount: 5,
    bonusXp: 200,
    musicTheme: 'forest',
    topicsFocus: [
      'Pengertian segitiga siku-siku',
      'Mengenal sisi alas (a), tegak (b), dan miring (c)',
      'Rumus dasar c² = a² + b²',
    ],
    featuredQuestionIds: ['e1', 'e2', 'e4', 'e8', 'e10'],
  },
  {
    id: 2,
    title: 'Level 2: Mountain of Numbers',
    subtitle: 'Misi Memperbaiki Menara Pegunungan',
    difficultyLabel: 'Sedang',
    difficultyKey: 'medium',
    locationName: 'Pegunungan Angka & Menara Batu',
    missionSummary:
      'Penduduk desa pegunungan membutuhkan bantuanmu untuk memperbaiki menara pengawas yang miring. Gunakan rumus mencari sisi siku-siku (a² = c² - b²) untuk merebut Kristal Langit!',
    storyIntro:
      'Di puncak bersalju Mountain of Numbers, tangga dan tali penopang menara harus dihitung dengan tepat. Gunakan pengetahuan Teorema Pythagoras untuk menuntaskan pembangunan menara!',
    crystalId: 'mountain',
    crystalName: 'Kristal Gunung Biru Langit',
    crystalColor: '#0EA5E9',
    questionCount: 5,
    bonusXp: 200,
    musicTheme: 'mountain',
    topicsFocus: [
      'Menghitung sisi siku-siku: b² = c² - a²',
      'Menghitung sisi miring dengan bilangan lebih besar',
      'Penerapan tangga, menara, dan pipa air',
    ],
    featuredQuestionIds: ['m1', 'm2', 'm3', 'm5', 'm9'],
  },
  {
    id: 3,
    title: 'Level 3: Shadow Math Castle',
    subtitle: 'Pertarungan Boss Melawan Shadow Math',
    difficultyLabel: 'Sulit · Boss',
    difficultyKey: 'hard',
    locationName: 'Kastil Gelap Shadow Math',
    missionSummary:
      'Inilah pertarungan penentuan! Kalahkan penyihir jahat Shadow Math dengan menaklukkan 5 soal cerita kontekstual Pythagoras. Setiap jawaban benar mengurangi energi Boss hingga kristal terakhir kembali!',
    storyIntro:
      'Shadow Math tertawa di balik gerbang kastil gelap sambil menggenggam Kristal Ungu Magis. Fokuskan pikiranmu, baca setiap soal cerita dengan saksama, dan luncurkan serangan geometri!',
    crystalId: 'castle',
    crystalName: 'Kristal Kastil Ungu Magis',
    crystalColor: '#7C3AED',
    questionCount: 5,
    bonusXp: 200,
    musicTheme: 'boss',
    topicsFocus: [
      'Soal cerita navigasi & arah kompas',
      'Masalah kontekstual ketinggian & jarak',
      'Analisis bangun datar dengan Pythagoras',
    ],
    featuredQuestionIds: ['h1', 'h2', 'h3', 'h5', 'h8'],
  },
];

export const ACHIEVEMENTS_LIST: Achievement[] = [
  {
    id: 'first_step',
    title: 'Petualang Pemula',
    description: 'Menyelesaikan tantangan pertama di Kerajaan Pythagora.',
  },
  {
    id: 'forest_guardian',
    title: 'Penjaga Jembatan Hutan',
    description: 'Menyelesaikan Level 1: Forest of Triangles dan meraih Kristal Emerald.',
  },
  {
    id: 'tower_architect',
    title: 'Arsitek Menara Gunung',
    description: 'Menyelesaikan Level 2: Mountain of Numbers dan meraih Kristal Langit.',
  },
  {
    id: 'streak_master',
    title: 'Kombo Geometri',
    description: 'Menjawab 5 soal berturut-turut dengan tepat tanpa salah.',
  },
  {
    id: 'evaluation_hero',
    title: 'Sarjana Pythagoras',
    description: 'Menyelesaikan Pre-Test dan Post-Test dengan nilai minimal 80.',
  },
  {
    id: 'master_pythagora',
    title: 'MASTER PYTHAGORA',
    description: 'Mengalahkan Shadow Math di Level 3 dan mengumpulkan seluruh 3 kristal ajaib.',
  },
];
