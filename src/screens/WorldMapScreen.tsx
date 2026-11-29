import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Coins,
  Compass,
  Gem,
  Heart,
  HelpCircle,
  Lock,
  MapPin,
  Play,
  Shield,
  ShoppingBag,
  Sparkles,
  Star,
  Swords,
  Trophy,
  Users,
} from 'lucide-react';
import { LEVELS } from '../data/levels';
import { GEAR_CATALOG, computeHeroStats } from '../data/gear';
import {
  DashboardTab,
  HERO_PROFILES,
  LevelId,
  NPC_IMAGES,
  PlayerProgress,
} from '../types/game';
import { computePlayerLevel } from '../services/storage';
import { CrystalBadge } from '../components/CrystalBadge';
import { GearIcon } from '../components/GearIcon';
import { MagicParticles } from '../components/MagicParticles';
import { audioEngine } from '../utils/audioEngine';

export type QuestNodeKey =
  | 'intro'
  | 'materi'
  | 'latihan'
  | 'level1'
  | 'level2'
  | 'level3'
  | 'posttest';

interface QuestNodeDef {
  id: QuestNodeKey;
  shortLabel: string;
  title: string;
  subtitle: string;
  description: string;
  rewardText: string;
  ctaLabel: string;
  x: number;
  y: number;
  kind: 'intro' | 'learn' | 'practice' | 'level1' | 'level2' | 'boss' | 'posttest';
}

interface WorldMapScreenProps {
  progress: PlayerProgress;
  onStartLevel: (levelId: LevelId) => void;
  onStartPractice: () => void;
  onNavigateTab: (tab: DashboardTab) => void;
  onMarkIntroSeen: () => void;
}

export const WorldMapScreen: React.FC<WorldMapScreenProps> = ({
  progress,
  onStartLevel,
  onStartPractice,
  onNavigateTab,
  onMarkIntroSeen,
}) => {
  const hero = HERO_PROFILES[progress.heroId];
  const lvlInfo = computePlayerLevel(progress.xp);
  const heroStats = useMemo(() => computeHeroStats(progress), [progress]);

  const questNodes: QuestNodeDef[] = [
    {
      id: 'intro',
      shortLabel: '1. Intro & Pre',
      title: '1. Pengenalan & Pre-Test',
      subtitle: 'Tes Kemampuan Awal Bersama Professor Pythagoras',
      description:
        'Kenali alur cerita Kerajaan Pythagora dan ukur pemahaman awalmu melalui 5 soal Pre-Test singkat.',
      rewardText: 'Pemetaan Materi + Bonus Kesiapan',
      ctaLabel: progress.preTest ? 'Lihat Hasil Pre-Test' : 'Mulai Pre-Test',
      x: 66.8,
      y: 70.6,
      kind: 'intro',
    },
    {
      id: 'materi',
      shortLabel: '2. Materi',
      title: '2. Laboratorium Materi Pythagoras',
      subtitle: 'Eksplorasi Segitiga Siku-Siku a, b, c',
      description:
        'Pelajari pembuktian rumus c² = a² + b² serta cara mencari sisi miring dan sisi tegak dengan simulator interaktif.',
      rewardText: 'Pemahaman Konsep & Strategi',
      ctaLabel: 'Buka Materi Interaktif',
      x: 29.3,
      y: 69.0,
      kind: 'learn',
    },
    {
      id: 'latihan',
      shortLabel: '3. Latihan',
      title: '3. Latihan Kuis & Kumpul Koin',
      subtitle: 'Arena Latihan Bebas',
      description:
        'Latih ketepatan menghitung segitiga siku-siku. Setiap jawaban benar memberimu Koin Emas untuk belanja perlengkapan!',
      rewardText: '+60 XP & +40 Koin / soal benar',
      ctaLabel: 'Mulai Latihan Cepat',
      x: 76.6,
      y: 53.6,
      kind: 'practice',
    },
    {
      id: 'level1',
      shortLabel: '4. Lv 1 Hutan',
      title: '4. Level 1: Forest of Triangles',
      subtitle: 'Misi Memperbaiki Jembatan Hutan',
      description: LEVELS[0].missionSummary,
      rewardText: 'Kristal Hutan Emerald + 200 XP Bonus',
      ctaLabel: progress.completedLevels.includes(1) ? 'Mainkan Ulang Lv 1' : 'Mulai Level 1',
      x: 50.4,
      y: 41.2,
      kind: 'level1',
    },
    {
      id: 'level2',
      shortLabel: '5. Lv 2 Gunung',
      title: '5. Level 2: Mountain of Numbers',
      subtitle: 'Misi Memperbaiki Menara Pegunungan',
      description: LEVELS[1].missionSummary,
      rewardText: 'Kristal Gunung Langit + 200 XP Bonus',
      ctaLabel: progress.completedLevels.includes(2) ? 'Mainkan Ulang Lv 2' : 'Mulai Level 2',
      x: 27.6,
      y: 26.1,
      kind: 'level2',
    },
    {
      id: 'level3',
      shortLabel: '6. Boss Kastil',
      title: '6. Level 3: Shadow Math Castle',
      subtitle: 'Pertarungan Boss Melawan Shadow Math',
      description: LEVELS[2].missionSummary,
      rewardText: 'Kristal Kastil Ungu + Gelar Penyelamat',
      ctaLabel: progress.completedLevels.includes(3) ? 'Tantang Ulang Boss' : 'Lawan Shadow Math',
      x: 44.3,
      y: 11.1,
      kind: 'boss',
    },
    {
      id: 'posttest',
      shortLabel: '7. Post-Test',
      title: '7. Post-Test & Sertifikat Kerajaan',
      subtitle: 'Evaluasi Akhir & Penghargaan Master Pythagora',
      description:
        'Buktikan peningkatan kemampuanmu setelah mengalahkan Shadow Math dan cetak Sertifikat Resmi Master Pythagora.',
      rewardText: 'Rapor Kompetensi & Sertifikat Cetak',
      ctaLabel: progress.postTest ? 'Lihat Evaluasi & Sertifikat' : 'Kerjakan Post-Test',
      x: 82.2,
      y: 11.8,
      kind: 'posttest',
    },
  ];

  const getNodeState = (id: QuestNodeKey) => {
    switch (id) {
      case 'intro':
        return {
          unlocked: true,
          completed: Boolean(progress.preTest) || progress.hasSeenIntro,
          progressLabel: progress.preTest ? `${progress.preTest.score}%` : undefined,
        };
      case 'materi':
        return {
          unlocked: true,
          completed: progress.hasStudiedMaterial,
          progressLabel: undefined,
        };
      case 'latihan':
        return {
          unlocked: true,
          completed: progress.practiceCompleted >= 1 || progress.totalCorrect >= 5,
          progressLabel: `${Math.min(100, Math.round((progress.totalCorrect / 5) * 100))}%`,
        };
      case 'level1':
        return {
          unlocked: progress.unlockedLevels.includes(1),
          completed: progress.completedLevels.includes(1),
          progressLabel: undefined,
        };
      case 'level2':
        return {
          unlocked: progress.unlockedLevels.includes(2),
          completed: progress.completedLevels.includes(2),
          progressLabel: undefined,
        };
      case 'level3':
        return {
          unlocked: progress.unlockedLevels.includes(3),
          completed: progress.completedLevels.includes(3),
          progressLabel: undefined,
        };
      case 'posttest':
        return {
          unlocked:
            progress.completedLevels.includes(3) || Boolean(progress.postTest),
          completed: Boolean(progress.postTest),
          progressLabel: progress.postTest ? `${progress.postTest.score}%` : undefined,
        };
    }
  };

  const completedQuestCount = questNodes.filter((n) => getNodeState(n.id).completed).length;

  const recommendedNodeId = useMemo<QuestNodeKey>(() => {
    const firstTodo = questNodes.find((n) => {
      const st = getNodeState(n.id);
      return st.unlocked && !st.completed;
    });
    return firstTodo?.id ?? 'level3';
  }, [progress]);

  const [selectedNodeId, setSelectedNodeId] = useState<QuestNodeKey>(recommendedNodeId);
  const selectedNode = questNodes.find((n) => n.id === selectedNodeId) ?? questNodes[0];
  const selectedState = getNodeState(selectedNode.id);

  const launchNode = (nodeId: QuestNodeKey) => {
    const st = getNodeState(nodeId);
    if (!st.unlocked) {
      audioEngine.playSfx('wrong');
      return;
    }
    audioEngine.playSfx('click');
    if (nodeId === 'intro') {
      onMarkIntroSeen();
      onNavigateTab('evaluasi');
    } else if (nodeId === 'materi') {
      onNavigateTab('materi');
    } else if (nodeId === 'latihan') {
      onStartPractice();
    } else if (nodeId === 'level1') {
      onStartLevel(1);
    } else if (nodeId === 'level2') {
      onStartLevel(2);
    } else if (nodeId === 'level3') {
      onStartLevel(3);
    } else if (nodeId === 'posttest') {
      onNavigateTab('evaluasi');
    }
  };

  const equippedWeapon = progress.equippedGear.weapon
    ? GEAR_CATALOG.find((g) => g.id === progress.equippedGear.weapon)
    : undefined;
  const equippedArmor = progress.equippedGear.armor
    ? GEAR_CATALOG.find((g) => g.id === progress.equippedGear.armor)
    : undefined;

  return (
    <div className="space-y-5">
      {/* Grid Dashboard Utama: Kiri Peta Misi 7 Node (65%) + Kanan Briefing Misi & Hero Gear (35%) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* KIRI: PETA DUNIA FANTASI 3D 7 NODE */}
        <section
          aria-label="Peta Petualangan 7 Tahap Kerajaan Pythagora"
          className="xl:col-span-8 relative flex flex-col justify-between overflow-hidden rounded-3xl border-2 border-[#C8A66A] bg-[#2D4F73] p-3 sm:p-4 shadow-lg"
        >
          {/* Bar Judul & Progress X/7 */}
          <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2 rounded-xl bg-[#282016]/95 border border-[#C8A66A] px-3.5 py-2 shadow-sm">
              <MapPin className="h-4 w-4 text-amber-400 shrink-0" />
              <span className="text-xs font-extrabold text-amber-100">
                Peta Misi Kerajaan Pythagora · Klik titik misi atau klik dua kali untuk langsung mulai!
              </span>
            </div>

            <div className="flex items-center gap-2.5 rounded-xl bg-white/95 border border-[#C8A66A] px-3.5 py-2 shadow-sm">
              <span className="font-math text-xs font-extrabold text-slate-900 tabular-nums">
                {completedQuestCount}/7
              </span>
              <div className="h-2.5 w-24 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-sky-500 transition-all duration-300"
                  style={{ width: `${Math.round((completedQuestCount / 7) * 100)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Kanvas Gambar Pulau 3D + 7 Node Misi Interaktif */}
          <div className="relative z-10 w-full aspect-[949/655] overflow-hidden rounded-2xl border-2 border-[#E7CFA0]/80 bg-gradient-to-b from-[#6A84AE] via-[#4D7EA8] to-[#275A7B] shadow-inner">
            <img
              src="/assets/aistudio/image_f06e5c12.png"
              alt="Peta Pulau Petualangan Kerajaan Pythagora"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover block select-none"
            />

            <MagicParticles palette="kingdom" className="opacity-45 pointer-events-none" />

            {/* 7 Node Misi Interaktif Tepat di Lokasi Landmark */}
            {questNodes.map((node) => {
              const st = getNodeState(node.id);
              const isSelected = selectedNodeId === node.id;
              const isRecommended = recommendedNodeId === node.id;

              const outerRingClass = !st.unlocked
                ? 'border-slate-400/90 bg-slate-200/90 text-slate-600'
                : st.completed
                ? 'border-emerald-600 bg-white text-emerald-600'
                : isRecommended
                ? 'border-amber-500 bg-white text-orange-600'
                : 'border-sky-600 bg-white text-sky-700';

              const innerBgClass = !st.unlocked
                ? 'bg-slate-400/80 text-white'
                : st.completed
                ? 'bg-emerald-500 text-white'
                : isRecommended
                ? 'bg-amber-50 text-orange-600'
                : 'bg-sky-50 text-sky-700';

              return (
                <div
                  key={node.id}
                  style={{ left: `${node.x}%`, top: `${node.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center"
                >
                  {/* Token Hero pada Node Rekomendasi */}
                  {isRecommended && (
                    <div
                      title={`Posisi ${progress.playerName || hero.name}`}
                      className="absolute -top-6 -left-6 z-30 flex items-center gap-1 rounded-full border-2 border-amber-300 bg-[#282016] p-0.5 shadow-lg animate-hero-breathe pointer-events-none"
                    >
                      <img
                        src={hero.image}
                        alt={hero.name}
                        referrerPolicy="no-referrer"
                        className="h-7 w-7 sm:h-8 sm:w-8 rounded-full object-cover"
                      />
                    </div>
                  )}

                  {/* Lingkaran Node Interaktif */}
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playSfx('click');
                      setSelectedNodeId(node.id);
                    }}
                    onDoubleClick={() => launchNode(node.id)}
                    aria-label={`${node.title} (${
                      st.completed ? 'Selesai' : st.unlocked ? 'Siap dimainkan' : 'Terkunci'
                    })`}
                    className={`relative flex h-9 w-9 sm:h-12 sm:w-12 items-center justify-center rounded-full border-[3px] sm:border-4 shadow-lg transition-transform duration-150 cursor-pointer ${outerRingClass} ${
                      isSelected
                        ? 'scale-115 ring-4 ring-amber-300/90'
                        : 'hover:scale-110'
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 sm:h-8 sm:w-8 items-center justify-center rounded-full font-extrabold ${innerBgClass}`}
                    >
                      {!st.unlocked ? (
                        <Lock className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      ) : st.completed ? (
                        <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5" />
                      ) : isRecommended ? (
                        <span className="text-sm sm:text-base font-black">?</span>
                      ) : node.kind === 'practice' ? (
                        <ClipboardCheck className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      ) : (
                        <Play className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-current" />
                      )}
                    </span>
                  </button>

                  {/* Plakat Label Bahasa Indonesia di Bawah Node */}
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playSfx('click');
                      setSelectedNodeId(node.id);
                    }}
                    onDoubleClick={() => launchNode(node.id)}
                    className={`mt-1 rounded-md border px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[11px] font-extrabold shadow-md whitespace-nowrap cursor-pointer transition-colors ${
                      isSelected
                        ? 'border-amber-300 bg-amber-400 text-slate-950'
                        : 'border-[#C8A66A] bg-[#282016]/95 text-amber-100 hover:bg-[#3A2D1E]'
                    }`}
                  >
                    {node.shortLabel}
                    {st.progressLabel ? ` · ${st.progressLabel}` : ''}
                  </button>
                </div>
              );
            })}
          </div>

          {/* 3 Kristal Kerajaan Strip */}
          <div className="relative z-10 mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FBF4E4] border border-[#C8A66A] px-4 py-2.5">
            <div className="flex items-center gap-2 text-xs font-extrabold text-[#2B1F12]">
              <Gem className="h-4 w-4 text-purple-700" />
              <span>Koleksi Kristal Kerajaan ({progress.crystals.length}/3):</span>
            </div>
            <div className="flex items-center gap-4">
              <CrystalBadge
                crystalId="forest"
                collected={progress.crystals.includes('forest')}
                size="sm"
              />
              <CrystalBadge
                crystalId="mountain"
                collected={progress.crystals.includes('mountain')}
                size="sm"
              />
              <CrystalBadge
                crystalId="castle"
                collected={progress.crystals.includes('castle')}
                size="sm"
              />
            </div>
          </div>
        </section>

        {/* KANAN: PANEL BRIEFING MISI TERPILIH + SNAPSHOT HERO & TOKO (35%) */}
        <aside className="xl:col-span-4 flex flex-col gap-5">
          {/* Kartu Misi Terpilih */}
          <div className="rounded-3xl border-2 border-[#C8A66A] bg-[#FBF4E4] p-5 shadow-md space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold text-[#7B5620]">
                  {selectedState.completed
                    ? 'Misi Telah Diselamatkan'
                    : selectedState.unlocked
                    ? 'Misi Siap Dijalankan'
                    : 'Misi Masih Terkunci'}
                </p>
                <h2 className="font-display text-xl font-extrabold text-[#241A0F] mt-0.5">
                  {selectedNode.title}
                </h2>
                <p className="text-xs font-bold text-[#6E532D]">{selectedNode.subtitle}</p>
              </div>
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  selectedState.completed
                    ? 'bg-emerald-600 text-white'
                    : selectedState.unlocked
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-200 text-slate-500'
                }`}
              >
                {selectedState.completed ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : !selectedState.unlocked ? (
                  <Lock className="h-5 w-5" />
                ) : selectedNode.kind === 'boss' ? (
                  <Swords className="h-5 w-5" />
                ) : selectedNode.kind === 'learn' ? (
                  <BookOpen className="h-5 w-5" />
                ) : selectedNode.kind === 'posttest' ? (
                  <Trophy className="h-5 w-5" />
                ) : (
                  <HelpCircle className="h-5 w-5" />
                )}
              </div>
            </div>

            <p className="text-sm text-[#4A3822] leading-relaxed">{selectedNode.description}</p>

            <div className="rounded-xl border border-[#D8BC88] bg-white/85 px-3.5 py-2.5 text-xs">
              <span className="font-extrabold text-purple-800">Hadiah: </span>
              <span className="font-semibold text-slate-700">{selectedNode.rewardText}</span>
            </div>

            <button
              type="button"
              disabled={!selectedState.unlocked}
              onClick={() => launchNode(selectedNode.id)}
              className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-extrabold transition-colors whitespace-nowrap ${
                !selectedState.unlocked
                  ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                  : selectedNode.kind === 'boss'
                  ? 'bg-purple-700 text-white hover:bg-purple-800 cursor-pointer'
                  : 'bg-emerald-700 text-white hover:bg-emerald-600 cursor-pointer'
              }`}
            >
              <Play className="h-4 w-4 fill-current" />
              <span>
                {selectedState.unlocked
                  ? selectedNode.ctaLabel
                  : 'Selesaikan Misi Sebelumnya Dulu'}
              </span>
            </button>
          </div>

          {/* Kartu Ringkasan Hero, Perlengkapan & Pintasan Cepat */}
          <div className="flex-1 rounded-3xl border-2 border-[#C8A66A] bg-[#2C2217] p-5 text-amber-50 shadow-md flex flex-col justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <img
                src={hero.image}
                alt={hero.name}
                referrerPolicy="no-referrer"
                className="h-16 w-16 rounded-2xl object-cover border-2 border-amber-400 shrink-0 animate-hero-breathe"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3.5 w-3.5 ${
                        i < heroStats.stars ? 'fill-amber-400 text-amber-400' : 'text-stone-600'
                      }`}
                    />
                  ))}
                </div>
                <h3 className="font-display text-lg font-extrabold text-amber-100 truncate">
                  {progress.playerName || hero.name}
                </h3>
                <p className="text-xs font-bold text-amber-200/80">
                  {hero.role} · Lv {lvlInfo.level} · {heroStats.powerRating} PWR
                </p>
              </div>
            </div>

            {/* Perlengkapan Aktif Singkat */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-2 rounded-xl bg-[#3A2D1F] border border-[#6E5432] p-2">
                {equippedWeapon ? (
                  <GearIcon item={equippedWeapon} size="sm" />
                ) : (
                  <Shield className="h-8 w-8 text-amber-300" />
                )}
                <div className="min-w-0">
                  <p className="text-[10px] text-amber-200/70">Senjata</p>
                  <p className="font-bold text-amber-100 truncate">
                    {equippedWeapon?.name ?? 'Belum ada'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-[#3A2D1F] border border-[#6E5432] p-2">
                {equippedArmor ? (
                  <GearIcon item={equippedArmor} size="sm" />
                ) : (
                  <Shield className="h-8 w-8 text-amber-300" />
                )}
                <div className="min-w-0">
                  <p className="text-[10px] text-amber-200/70">Jubah / Zirah</p>
                  <p className="font-bold text-amber-100 truncate">
                    {equippedArmor?.name ?? 'Belum ada'}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs font-bold text-amber-200 border-t border-amber-500/20 pt-3">
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Heart className="h-3.5 w-3.5 fill-rose-400 text-rose-400" />
                {heroStats.maxHearts} Hati Maks
              </span>
              <span className="inline-flex items-center gap-1 tabular-nums text-amber-300">
                <Coins className="h-3.5 w-3.5 text-amber-400" />
                {progress.coins} Koin
              </span>
              <span className="inline-flex items-center gap-1 tabular-nums text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" />+{heroStats.bonusXp} XP/soal
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('click');
                  onNavigateTab('gear');
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-3 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-amber-300 cursor-pointer whitespace-nowrap"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Toko & Tas</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('click');
                  onNavigateTab('multiplayer');
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-sky-400/60 bg-sky-500/20 px-3 py-2.5 text-xs font-extrabold text-sky-100 hover:bg-sky-500/30 cursor-pointer whitespace-nowrap"
              >
                <Users className="h-3.5 w-3.5" />
                <span>Multiplayer</span>
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Ringkasan Cepat 3 Wilayah Petualangan di Bawah Peta */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {LEVELS.map((level) => {
          const isUnlocked = progress.unlockedLevels.includes(level.id);
          const isCompleted = progress.completedLevels.includes(level.id);

          return (
            <div
              key={level.id}
              className={`flex flex-col justify-between rounded-2xl border-2 bg-[#FBF4E4] p-4 shadow-sm ${
                level.id === 1
                  ? 'border-emerald-400/70'
                  : level.id === 2
                  ? 'border-sky-400/70'
                  : 'border-purple-400/70'
              } ${!isUnlocked ? 'opacity-80' : ''}`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-extrabold text-[#6E532D]">
                  <span>{level.difficultyLabel}</span>
                  <span>+{level.bonusXp} XP Bonus</span>
                </div>
                <h3 className="font-display text-lg font-extrabold text-[#241A0F]">
                  {level.title}
                </h3>
                <p className="text-xs text-[#4A3822] leading-relaxed">{level.missionSummary}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#DFC99B] flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-slate-700">
                  {isCompleted ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      <span className="text-emerald-800">Selesai</span>
                    </>
                  ) : isUnlocked ? (
                    <>
                      <Compass className="h-4 w-4 text-sky-600" />
                      <span className="text-sky-800">Terbuka</span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4 text-slate-400" />
                      <span className="text-slate-500">Terkunci</span>
                    </>
                  )}
                </span>

                <button
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => {
                    audioEngine.playSfx('click');
                    onStartLevel(level.id);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold whitespace-nowrap ${
                    !isUnlocked
                      ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                      : level.id === 3
                      ? 'bg-purple-700 text-white hover:bg-purple-800 cursor-pointer'
                      : 'bg-emerald-700 text-white hover:bg-emerald-600 cursor-pointer'
                  }`}
                >
                  {level.id === 3 ? (
                    <Swords className="h-3.5 w-3.5" />
                  ) : (
                    <ClipboardCheck className="h-3.5 w-3.5" />
                  )}
                  <span>{isCompleted ? 'Main Lagi' : 'Mulai Level'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
