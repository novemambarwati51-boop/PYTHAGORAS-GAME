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
      shortLabel: 'Intro & Pre-Test',
      title: '1. Pengenalan & Pre-Test',
      subtitle: 'Tes Kemampuan Awal Bersama Professor Pythagoras',
      description:
        'Kenali alur cerita Kerajaan Pythagora dan ukur pemahaman awalmu melalui 5 soal Pre-Test singkat.',
      rewardText: 'Pemetaan Materi + Bonus Kesiapan',
      ctaLabel: progress.preTest ? 'Lihat Hasil Pre-Test' : 'Mulai Pre-Test',
      x: 545,
      y: 295,
      kind: 'intro',
    },
    {
      id: 'materi',
      shortLabel: 'Materi',
      title: '2. Laboratorium Materi Pythagoras',
      subtitle: 'Eksplorasi Segitiga Siku-Siku a, b, c',
      description:
        'Pelajari pembuktian rumus c² = a² + b² serta cara mencari sisi miring dan sisi tegak dengan simulator interaktif.',
      rewardText: 'Pemahaman Konsep & Strategi',
      ctaLabel: 'Buka Materi Interaktif',
      x: 150,
      y: 265,
      kind: 'learn',
    },
    {
      id: 'latihan',
      shortLabel: 'Latihan',
      title: '3. Latihan Kuis & Kumpul Koin',
      subtitle: 'Arena Latihan Bebas',
      description:
        'Latih ketepatan menghitung segitiga siku-siku. Setiap jawaban benar memberimu Koin Emas untuk belanja perlengkapan!',
      rewardText: '+60 XP & +40 Koin / soal benar',
      ctaLabel: 'Mulai Latihan Cepat',
      x: 675,
      y: 215,
      kind: 'practice',
    },
    {
      id: 'level1',
      shortLabel: 'Lv 1: Hutan',
      title: '4. Level 1: Forest of Triangles',
      subtitle: 'Misi Memperbaiki Jembatan Hutan',
      description: LEVELS[0].missionSummary,
      rewardText: 'Kristal Hutan Emerald + 200 XP Bonus',
      ctaLabel: progress.completedLevels.includes(1) ? 'Mainkan Ulang Lv 1' : 'Mulai Level 1',
      x: 380,
      y: 195,
      kind: 'level1',
    },
    {
      id: 'level2',
      shortLabel: 'Lv 2: Gunung',
      title: '5. Level 2: Mountain of Numbers',
      subtitle: 'Misi Memperbaiki Menara Pegunungan',
      description: LEVELS[1].missionSummary,
      rewardText: 'Kristal Gunung Langit + 200 XP Bonus',
      ctaLabel: progress.completedLevels.includes(2) ? 'Mainkan Ulang Lv 2' : 'Mulai Level 2',
      x: 165,
      y: 135,
      kind: 'level2',
    },
    {
      id: 'level3',
      shortLabel: 'Boss Kastil',
      title: '6. Level 3: Shadow Math Castle',
      subtitle: 'Pertarungan Boss Melawan Shadow Math',
      description: LEVELS[2].missionSummary,
      rewardText: 'Kristal Kastil Ungu + Gelar Penyelamat',
      ctaLabel: progress.completedLevels.includes(3) ? 'Tantang Ulang Boss' : 'Lawan Shadow Math',
      x: 335,
      y: 68,
      kind: 'boss',
    },
    {
      id: 'posttest',
      shortLabel: 'Post-Test',
      title: '7. Post-Test & Sertifikat Kerajaan',
      subtitle: 'Evaluasi Akhir & Penghargaan Master Pythagora',
      description:
        'Buktikan peningkatan kemampuanmu setelah mengalahkan Shadow Math dan cetak Sertifikat Resmi Master Pythagora.',
      rewardText: 'Rapor Kompetensi & Sertifikat Cetak',
      ctaLabel: progress.postTest ? 'Lihat Evaluasi & Sertifikat' : 'Kerjakan Post-Test',
      x: 695,
      y: 78,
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

  // Edge pairs connecting nodes 1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 7 (plus shortcut Intro -> Latihan -> Quiz)
  const edges: [QuestNodeKey, QuestNodeKey][] = [
    ['intro', 'materi'],
    ['intro', 'latihan'],
    ['materi', 'level1'],
    ['latihan', 'level1'],
    ['level1', 'level2'],
    ['level2', 'level3'],
    ['level3', 'posttest'],
  ];

  const activeNodeObj = questNodes.find((n) => n.id === recommendedNodeId) ?? questNodes[0];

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
        {/* KIRI: PETA DUNIA FANTASI 7 NODE (Gaya Panel Kiri Referensi) */}
        <section
          aria-label="Peta Petualangan 7 Tahap Kerajaan Pythagora"
          className="xl:col-span-8 relative flex flex-col justify-between overflow-hidden rounded-3xl border-2 border-[#C8A66A] bg-[#5C89B5] p-3.5 sm:p-5 shadow-lg"
        >
          <MagicParticles palette="kingdom" className="opacity-70" />

          {/* Bar Judul & Progress X/7 (seperti pojok kanan atas referensi) */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2 rounded-xl bg-white/95 border border-[#C8A66A] px-3.5 py-2 shadow-sm">
              <MapPin className="h-4 w-4 text-emerald-700 shrink-0" />
              <span className="text-xs font-extrabold text-slate-900">
                Peta Petualangan Kerajaan Pythagora · Klik titik misi!
              </span>
            </div>

            <div className="flex items-center gap-2.5 rounded-xl bg-white/95 border border-[#C8A66A] px-3.5 py-2 shadow-sm">
              <span className="font-math text-xs font-extrabold text-slate-800 tabular-nums">
                {completedQuestCount}/7 Misi
              </span>
              <div className="h-2.5 w-24 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-sky-500 transition-all duration-300"
                  style={{ width: `${Math.round((completedQuestCount / 7) * 100)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Kanvas Peta Pulau 2.5D dengan 7 Node & Panah Hijau/Biru */}
          <div className="relative z-10 overflow-hidden rounded-2xl border-2 border-white/80 bg-[#5C8DB8] shadow-inner">
            <svg
              viewBox="0 0 860 360"
              className="w-full h-auto select-none block"
              role="img"
              aria-label="Peta Pulau Petualangan 7 Tahap Kerajaan Pythagora"
            >
              <defs>
                <linearGradient id="oceanGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#6398C7" />
                  <stop offset="60%" stopColor="#4F84B5" />
                  <stop offset="100%" stopColor="#3B6D9C" />
                </linearGradient>
                <linearGradient id="plateauTop" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#B8D485" />
                  <stop offset="100%" stopColor="#7FB865" />
                </linearGradient>
                <linearGradient id="cliffWall" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#C87A5B" />
                  <stop offset="100%" stopColor="#8E4E37" />
                </linearGradient>
                <marker
                  id="arrowDone"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#059669" />
                </marker>
                <marker
                  id="arrowActive"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8" />
                </marker>
              </defs>

              {/* Laut Biru */}
              <rect x="0" y="0" width="860" height="360" fill="url(#oceanGrad)" />
              {/* Riak Pantai Pulau */}
              <ellipse cx="420" cy="215" rx="370" ry="150" fill="#7CC4E0" opacity="0.35" />

              {/* Tebing & Daratan Pulau Utama (kiri ke kanan) */}
              <path
                d="M 65 255 Q 110 105 255 60 Q 415 25 565 82 Q 725 135 765 255 L 730 335 Q 520 350 325 328 Q 145 340 65 280 Z"
                fill="url(#cliffWall)"
              />
              {/* Permukaan Dataran Hijau & Ngarai Terakota */}
              <path
                d="M 80 235 Q 125 95 265 55 Q 410 22 555 75 Q 705 125 745 235 L 705 305 Q 520 322 330 296 Q 160 308 80 245 Z"
                fill="url(#plateauTop)"
              />
              {/* Ngarai Tengah Batu Merah */}
              <path
                d="M 275 110 Q 380 85 480 120 L 455 215 Q 355 240 260 205 Z"
                fill="#D69473"
                opacity="0.72"
              />
              {/* Sungai Biru Mengalir dari Gunung ke Teluk */}
              <path
                d="M 210 95 Q 310 165 445 210 T 520 335"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="16"
                strokeLinecap="round"
                opacity="0.82"
              />
              {/* Jembatan Kayu di Level 1 */}
              <rect x="358" y="182" width="44" height="14" rx="3" fill="#92400E" />

              {/* Pulau Timur Laut (Post-Test Citadel) */}
              <path
                d="M 620 65 Q 695 30 775 68 L 765 135 Q 690 148 630 112 Z"
                fill="#B88367"
              />
              <path
                d="M 628 60 Q 695 32 768 62 L 758 106 Q 695 118 635 88 Z"
                fill="#9BC874"
              />
              {/* Benteng / Kastil Kecil di Pulau Timur Laut */}
              <rect x="678" y="28" width="38" height="32" rx="3" fill="#E6C9A8" stroke="#A67B5B" strokeWidth="2" />
              <rect x="670" y="20" width="12" height="40" rx="2" fill="#D4AF8A" />
              <rect x="712" y="20" width="12" height="40" rx="2" fill="#D4AF8A" />

              {/* Kastil Shadow Math (Utara Tengah) */}
              <g>
                <rect x="312" y="22" width="48" height="38" rx="3" fill="#4338CA" />
                <polygon points="308,24 322,6 336,24" fill="#7C3AED" />
                <polygon points="336,24 350,6 364,24" fill="#7C3AED" />
              </g>

              {/* Pegunungan Bersalju (Barat Laut) */}
              <polygon points="105,135 162,48 220,135" fill="#94A3B8" opacity="0.8" />
              <polygon points="139,83 162,48 185,83 168,77 162,86 155,77" fill="#FFFFFF" />

              {/* Pepohonan Hutan Segitiga */}
              <g fill="#15803D">
                <circle cx="115" cy="242" r="14" />
                <circle cx="195" cy="285" r="13" />
                <circle cx="255" cy="240" r="15" />
                <circle cx="465" cy="255" r="14" />
                <circle cx="620" cy="235" r="14" />
                <circle cx="715" cy="245" r="12" />
              </g>

              {/* Panah Jalur Antar Node (Hijau = selesai, Biru Muda = aktif, Abu = terkunci) */}
              {edges.map(([fromId, toId]) => {
                const fromNode = questNodes.find((n) => n.id === fromId)!;
                const toNode = questNodes.find((n) => n.id === toId)!;
                const fromSt = getNodeState(fromId);
                const toSt = getNodeState(toId);

                const isDonePath = fromSt.completed && toSt.completed;
                const isActivePath = fromSt.completed && toSt.unlocked && !toSt.completed;
                const strokeColor = isDonePath
                  ? '#059669'
                  : isActivePath
                  ? '#38BDF8'
                  : '#CBD5E1';

                // Perpendek garis sedikit agar panah berhenti tepat di tepi lingkaran node
                const dx = toNode.x - fromNode.x;
                const dy = toNode.y - fromNode.y;
                const len = Math.hypot(dx, dy) || 1;
                const padStart = 24;
                const padEnd = 28;
                const x1 = fromNode.x + (dx / len) * padStart;
                const y1 = fromNode.y + (dy / len) * padStart;
                const x2 = toNode.x - (dx / len) * padEnd;
                const y2 = toNode.y - (dy / len) * padEnd;

                return (
                  <line
                    key={`${fromId}-${toId}`}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={strokeColor}
                    strokeWidth={isDonePath || isActivePath ? 6 : 4}
                    strokeLinecap="round"
                    strokeDasharray={isDonePath || isActivePath ? undefined : '7 7'}
                    opacity={isDonePath || isActivePath ? 0.95 : 0.6}
                    markerEnd={
                      isDonePath
                        ? 'url(#arrowDone)'
                        : isActivePath
                        ? 'url(#arrowActive)'
                        : undefined
                    }
                  />
                );
              })}

              {/* 7 Node Misi Interaktif */}
              {questNodes.map((node) => {
                const st = getNodeState(node.id);
                const isSelected = selectedNodeId === node.id;
                const isRecommended = recommendedNodeId === node.id;

                const ringColor = !st.unlocked
                  ? '#94A3B8'
                  : st.completed
                  ? '#10B981'
                  : '#F97316';

                return (
                  <g
                    key={node.id}
                    onClick={() => {
                      audioEngine.playSfx('click');
                      setSelectedNodeId(node.id);
                    }}
                    onDoubleClick={() => launchNode(node.id)}
                    className="cursor-pointer"
                  >
                    {/* Halo Sorotan Node Terpilih / Aktif */}
                    {(isSelected || isRecommended) && (
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={isSelected ? 30 : 26}
                        fill={isRecommended ? '#F59E0B' : '#38BDF8'}
                        opacity={isSelected ? 0.35 : 0.22}
                      />
                    )}

                    {/* Cincin Luar Node */}
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="22"
                      fill="#FFFFFF"
                      stroke={ringColor}
                      strokeWidth={isSelected ? '5' : '4'}
                    />

                    {/* Lingkaran Dalam Node */}
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="14"
                      fill={
                        !st.unlocked
                          ? '#CBD5E1'
                          : st.completed
                          ? '#10B981'
                          : isRecommended
                          ? '#FFF7ED'
                          : '#E0F2FE'
                      }
                    />

                    {/* Simbol Node */}
                    <text
                      x={node.x}
                      y={node.y + 5}
                      textAnchor="middle"
                      fontSize="14"
                      fontWeight="900"
                      fill={
                        !st.unlocked
                          ? '#475569'
                          : st.completed
                          ? '#FFFFFF'
                          : isRecommended
                          ? '#EA580C'
                          : '#0369A1'
                      }
                    >
                      {!st.unlocked ? '🔒' : st.completed ? '✓' : isRecommended ? '?' : '★'}
                    </text>

                    {/* Label Tag Putih di Bawah Node */}
                    <rect
                      x={node.x - 52}
                      y={node.y + 25}
                      width="104"
                      height="18"
                      rx="6"
                      fill={isSelected ? '#2D2418' : '#FFFFFF'}
                      stroke={isSelected ? '#F59E0B' : '#CBD5E1'}
                      strokeWidth="1.2"
                    />
                    <text
                      x={node.x}
                      y={node.y + 37}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="800"
                      fill={isSelected ? '#FEF3C7' : '#0F172A'}
                    >
                      {node.shortLabel}
                    </text>

                    {st.progressLabel && (
                      <text
                        x={node.x + 30}
                        y={node.y - 16}
                        textAnchor="middle"
                        fontSize="9.5"
                        fontWeight="900"
                        fill="#1E293B"
                      >
                        {st.progressLabel}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Token Hero Aktif Mengambang di Node Rekomendasi */}
              <g className="animate-hero-breathe">
                <circle
                  cx={activeNodeObj.x - 28}
                  cy={activeNodeObj.y - 20}
                  r="14"
                  fill="#FBBF24"
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                />
                <text
                  x={activeNodeObj.x - 28}
                  y={activeNodeObj.y - 15}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="900"
                  fill="#0F172A"
                >
                  {hero.name[0]}
                </text>
              </g>
            </svg>
          </div>

          {/* 3 Kristal Kerajaan Strip */}
          <div className="relative z-10 mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/95 border border-[#C8A66A] px-4 py-2.5">
            <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800">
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
