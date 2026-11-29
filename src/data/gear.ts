import { GearItem, GearRarity, GearSlot, PlayerProgress } from '../types/game';

export const STARTER_GEAR_IDS = ['staff_oak', 'robe_novice'];

export const GEAR_CATALOG: GearItem[] = [
  // SENJATA (weapon)
  {
    id: 'staff_oak',
    name: 'Tongkat Kayu Segitiga',
    slot: 'weapon',
    rarity: 'common',
    price: 0,
    description: 'Tongkat dasar akademi untuk memusatkan rumus sisi siku-siku.',
    bonusXp: 5,
    bonusCoins: 0,
    extraHearts: 0,
    precision: 6,
  },
  {
    id: 'blade_emerald',
    name: 'Pedang Sudut Emerald',
    slot: 'weapon',
    rarity: 'rare',
    price: 120,
    description: 'Ditempa dari kristal hutan, mempertajam hitungan sisi miring c.',
    bonusXp: 15,
    bonusCoins: 10,
    extraHearts: 0,
    precision: 14,
  },
  {
    id: 'scepter_pythagora',
    name: 'Tongkat Agung Pythagora',
    slot: 'weapon',
    rarity: 'legendary',
    price: 320,
    description: 'Senjata pusaka Kerajaan Pythagora yang menggandakan wawasan geometri.',
    bonusXp: 35,
    bonusCoins: 25,
    extraHearts: 0,
    precision: 28,
    requiredCrystal: 'mountain',
  },

  // JUBAH / ZIRAH (armor)
  {
    id: 'robe_novice',
    name: 'Jubah Akademi Geometri',
    slot: 'armor',
    rarity: 'common',
    price: 0,
    description: 'Seragam resmi murid Professor Pythagoras saat mulai bertualang.',
    bonusXp: 0,
    bonusCoins: 5,
    extraHearts: 0,
    precision: 5,
  },
  {
    id: 'armor_guardian',
    name: 'Zirah Penjaga Siku-Siku',
    slot: 'armor',
    rarity: 'rare',
    price: 150,
    description: 'Menambah +1 Hati (HP) saat menghadapi jebakan Shadow Math.',
    bonusXp: 10,
    bonusCoins: 10,
    extraHearts: 1,
    precision: 12,
  },
  {
    id: 'armor_celestial',
    name: 'Zirah Baja Langit Emas',
    slot: 'armor',
    rarity: 'epic',
    price: 280,
    description: 'Perisai berlapis emas pegunungan yang memberi +2 Hati ekstra di arena.',
    bonusXp: 20,
    bonusCoins: 20,
    extraHearts: 2,
    precision: 22,
    requiredCrystal: 'forest',
  },

  // MAHKOTA / HELM (helm)
  {
    id: 'circlet_copper',
    name: 'Ikat Kepala Pengukur',
    slot: 'helm',
    rarity: 'common',
    price: 80,
    description: 'Membantu fokus membaca soal cerita segitiga siku-siku.',
    bonusXp: 10,
    bonusCoins: 5,
    extraHearts: 0,
    precision: 10,
  },
  {
    id: 'helm_knight',
    name: 'Helm Ksatria Hipotenusa',
    slot: 'helm',
    rarity: 'epic',
    price: 210,
    description: 'Dirancang untuk menangkis kebingungan antara sisi alas dan sisi miring.',
    bonusXp: 25,
    bonusCoins: 15,
    extraHearts: 1,
    precision: 20,
  },
  {
    id: 'crown_kingdom',
    name: 'Mahkota Tiga Kristal',
    slot: 'helm',
    rarity: 'legendary',
    price: 380,
    description: 'Mahkota bangsawan ahli matematika dengan bonus koin dan XP tertinggi.',
    bonusXp: 40,
    bonusCoins: 30,
    extraHearts: 1,
    precision: 30,
    requiredCrystal: 'castle',
  },

  // ARTEFAK / PERISAI (artifact)
  {
    id: 'compass_brass',
    name: 'Kompas Siku Kuningan',
    slot: 'artifact',
    rarity: 'rare',
    price: 110,
    description: 'Menuntun arah utara-timur pada soal navigasi kapal & layang-layang.',
    bonusXp: 10,
    bonusCoins: 15,
    extraHearts: 0,
    precision: 15,
  },
  {
    id: 'tome_formula',
    name: 'Kitab Tripel Pythagoras',
    slot: 'artifact',
    rarity: 'epic',
    price: 230,
    description: 'Berisi rahasia pola 3-4-5, 5-12-13, dan 8-15-17.',
    bonusXp: 25,
    bonusCoins: 20,
    extraHearts: 0,
    precision: 24,
  },
  {
    id: 'shield_aegis',
    name: 'Perisai Cahaya Aegis',
    slot: 'artifact',
    rarity: 'legendary',
    price: 350,
    description: 'Relik suci peninggalan kuno yang memberi perlindungan penuh melawan Boss.',
    bonusXp: 30,
    bonusCoins: 30,
    extraHearts: 1,
    precision: 32,
  },
];

export const GEAR_SLOT_LABELS: Record<GearSlot, string> = {
  weapon: 'Senjata',
  armor: 'Jubah / Zirah',
  helm: 'Mahkota / Helm',
  artifact: 'Artefak',
};

export const GEAR_RARITY_LABELS: Record<
  GearRarity,
  { label: string; badgeClass: string; borderClass: string; bgClass: string }
> = {
  common: {
    label: 'Umum',
    badgeClass: 'text-slate-700',
    borderClass: 'border-slate-300',
    bgClass: 'bg-slate-100',
  },
  rare: {
    label: 'Langka',
    badgeClass: 'text-sky-800',
    borderClass: 'border-sky-400',
    bgClass: 'bg-sky-50',
  },
  epic: {
    label: 'Epik',
    badgeClass: 'text-purple-800',
    borderClass: 'border-purple-400',
    bgClass: 'bg-purple-50',
  },
  legendary: {
    label: 'Legendaris',
    badgeClass: 'text-amber-900',
    borderClass: 'border-amber-500',
    bgClass: 'bg-amber-50',
  },
};

export interface HeroCombatStats {
  bonusXp: number;
  bonusCoins: number;
  extraHearts: number;
  maxHearts: number;
  precision: number;
  powerRating: number;
  stars: number;
}

export function getUpgradeCost(item: GearItem, currentUpgrade: number): number {
  const base = Math.max(40, Math.round(item.price * 0.45));
  return base + currentUpgrade * 55;
}

export function getScaledItemStats(item: GearItem, upgradeLevel: number) {
  const mult = 1 + upgradeLevel * 0.25;
  return {
    bonusXp: Math.round(item.bonusXp * mult),
    bonusCoins: Math.round(item.bonusCoins * mult),
    extraHearts: item.extraHearts,
    precision: Math.round(item.precision * mult) + upgradeLevel * 4,
  };
}

export function computeHeroStats(progress: PlayerProgress): HeroCombatStats {
  let bonusXp = 0;
  let bonusCoins = 0;
  let extraHearts = 0;
  let precision = progress.heroId === 'luna' ? 18 : 12;

  const ownedMap = new Map(progress.ownedGear.map((g) => [g.itemId, g.upgradeLevel]));

  (Object.keys(progress.equippedGear) as GearSlot[]).forEach((slot) => {
    const id = progress.equippedGear[slot];
    if (!id) return;
    const item = GEAR_CATALOG.find((g) => g.id === id);
    if (!item) return;
    const upg = ownedMap.get(id) ?? 0;
    const scaled = getScaledItemStats(item, upg);
    bonusXp += scaled.bonusXp;
    bonusCoins += scaled.bonusCoins;
    extraHearts += scaled.extraHearts;
    precision += scaled.precision;
  });

  const clampedExtraHearts = Math.min(3, extraHearts);
  const maxHearts = 5 + clampedExtraHearts;
  const powerRating = 40 + precision + bonusXp + progress.completedLevels.length * 25;

  const stars = Math.min(
    5,
    1 +
      progress.crystals.length +
      (progress.totalCorrect >= 10 ? 1 : 0)
  );

  return {
    bonusXp,
    bonusCoins,
    extraHearts: clampedExtraHearts,
    maxHearts,
    precision,
    powerRating,
    stars,
  };
}
