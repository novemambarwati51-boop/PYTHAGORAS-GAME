import React from 'react';
import { CheckCircle2, Coins, Compass, Lock, MapPin, Play, Sparkles, Swords } from 'lucide-react';
import { LEVELS } from '../data/levels';
import { HERO_PROFILES, LevelId, NPC_IMAGES, PlayerProgress, ScreenView } from '../types/game';
import { computePlayerLevel } from '../services/storage';
import { CrystalBadge } from '../components/CrystalBadge';
import { MagicParticles } from '../components/MagicParticles';
import { audioEngine } from '../utils/audioEngine';

interface WorldMapScreenProps {
  progress: PlayerProgress;
  onStartLevel: (levelId: LevelId) => void;
  onNavigate: (screen: ScreenView) => void;
}

export const WorldMapScreen: React.FC<WorldMapScreenProps> = ({
  progress,
  onStartLevel,
  onNavigate,
}) => {
  const hero = HERO_PROFILES[progress.heroId];
  const lvlInfo = computePlayerLevel(progress.xp);
  const highestUnlocked = Math.max(...progress.unlockedLevels) as LevelId;

  const nodeCoords: Record<LevelId, { x: number; y: number }> = {
    1: { x: 165, y: 215 },
    2: { x: 455, y: 155 },
    3: { x: 745, y: 92 },
  };

  const heroPos = nodeCoords[highestUnlocked];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-6">
      {/* Header Status Petualang */}
      <div className="rounded-2xl border border-slate-200 bg-white/95 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-4">
          <img
            src={hero.image}
            alt={hero.name}
            referrerPolicy="no-referrer"
            className="h-16 w-16 rounded-2xl object-cover border-2 border-amber-400 shrink-0 animate-hero-breathe"
          />
          <div>
            <p className="text-xs font-bold text-purple-700">Peta Dunia Fantasi Kerajaan Pythagora</p>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
              {progress.playerName || hero.name} · {lvlInfo.title}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600">
              <span className="tabular-nums text-sky-700">Level {lvlInfo.level}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums text-purple-700">{progress.xp} XP</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums text-amber-700">
                <Coins className="h-3.5 w-3.5" />
                {progress.coins} Koin
              </span>
            </div>
          </div>
        </div>

        {/* Koleksi 3 Kristal */}
        <div className="flex items-center gap-4">
          <CrystalBadge crystalId="forest" collected={progress.crystals.includes('forest')} size="sm" />
          <CrystalBadge crystalId="mountain" collected={progress.crystals.includes('mountain')} size="sm" />
          <CrystalBadge crystalId="castle" collected={progress.crystals.includes('castle')} size="sm" />
        </div>
      </div>

      {/* Peta Dunia Fantasi Interaktif */}
      <section
        aria-label="Peta Dunia Kerajaan Pythagora"
        className="relative overflow-hidden rounded-3xl border border-sky-200 bg-gradient-to-b from-sky-200 via-emerald-100 to-indigo-100 p-4 sm:p-6 shadow-md"
      >
        <MagicParticles palette="kingdom" />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800">
            <MapPin className="h-4 w-4 text-purple-700" />
            <span>Klik wilayah yang sudah terbuka pada peta untuk langsung memulai misi!</span>
          </div>
          <span className="text-xs font-bold text-purple-800">
            Progres Kerajaan: {progress.completedLevels.length}/3 Wilayah Diselamatkan
          </span>
        </div>

        <div className="relative z-10 overflow-hidden rounded-2xl border border-white/80 bg-gradient-to-b from-sky-100 via-emerald-50 to-sky-50 shadow-inner">
          <svg
            viewBox="0 0 900 300"
            className="w-full h-auto select-none"
            role="img"
            aria-label="Peta interaktif tiga wilayah Kerajaan Pythagora"
          >
            {/* Langit & Awan Parallax */}
            <defs>
              <linearGradient id="skyMapGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#BAE6FD" />
                <stop offset="65%" stopColor="#E0F2FE" />
                <stop offset="100%" stopColor="#DDD6FE" />
              </linearGradient>
            </defs>
            <rect x="0" y="0" width="900" height="300" fill="url(#skyMapGrad)" />

            <g className="animate-cloud-drift">
              <ellipse cx="140" cy="48" rx="48" ry="15" fill="#FFFFFF" opacity="0.88" />
              <ellipse cx="420" cy="36" rx="56" ry="16" fill="#FFFFFF" opacity="0.85" />
            </g>

            {/* Zona 1: Hutan Segitiga (Kiri Bawah) */}
            <path d="M0 175 Q170 140 340 190 L340 300 L0 300 Z" fill="#6EE7B7" opacity="0.6" />
            <path d="M0 225 Q180 195 360 235 L360 300 L0 300 Z" fill="#10B981" opacity="0.55" />
            {/* Sungai biru hutan */}
            <path d="M90 295 Q160 245 235 295" fill="none" stroke="#38BDF8" strokeWidth="18" strokeLinecap="round" opacity="0.7" />
            {/* Pohon Hutan */}
            <polygon points="70,215 92,162 114,215" fill="#047857" />
            <polygon points="242,212 262,168 282,212" fill="#059669" />

            {/* Zona 2: Pegunungan Angka (Tengah) */}
            <polygon points="300,260 445,82 595,260" fill="#94A3B8" opacity="0.45" />
            <polygon points="405,132 445,82 485,132 460,124 445,136 430,124" fill="#FFFFFF" opacity="0.9" />
            <rect x="442" y="102" width="26" height="44" rx="3" fill="#0284C7" opacity="0.85" />
            <polygon points="438,102 455,82 472,102" fill="#F59E0B" />

            {/* Zona 3: Kastil Shadow Math (Kanan Atas) */}
            <path d="M560 260 Q720 110 900 130 L900 300 L560 300 Z" fill="#4C1D95" opacity="0.32" />
            <g opacity="0.9">
              <rect x="712" y="44" width="66" height="58" rx="4" fill="#312E81" />
              <rect x="702" y="32" width="18" height="70" rx="2" fill="#4338CA" />
              <rect x="770" y="32" width="18" height="70" rx="2" fill="#4338CA" />
              <polygon points="700,32 711,12 722,32" fill="#7C3AED" />
              <polygon points="768,32 779,12 790,32" fill="#7C3AED" />
              <polygon points="732,44 745,18 758,44" fill="#A855F7" />
            </g>

            {/* Jalur Petualangan Berkelok */}
            <path
              d="M 165 215 Q 305 225 455 155"
              fill="none"
              stroke={progress.unlockedLevels.includes(2) ? '#F59E0B' : '#94A3B8'}
              strokeWidth="6"
              strokeDasharray="10 8"
              strokeLinecap="round"
            />
            <path
              d="M 455 155 Q 600 140 745 92"
              fill="none"
              stroke={progress.unlockedLevels.includes(3) ? '#A855F7' : '#94A3B8'}
              strokeWidth="6"
              strokeDasharray="10 8"
              strokeLinecap="round"
            />

            {/* 3 Node Wilayah Interaktif */}
            {LEVELS.map((lvl) => {
              const pos = nodeCoords[lvl.id];
              const isUnlocked = progress.unlockedLevels.includes(lvl.id);
              const isDone = progress.completedLevels.includes(lvl.id);
              const fillNode = !isUnlocked
                ? '#94A3B8'
                : lvl.id === 1
                ? '#10B981'
                : lvl.id === 2
                ? '#0EA5E9'
                : '#7C3AED';

              return (
                <g
                  key={lvl.id}
                  onClick={() => {
                    if (!isUnlocked) return;
                    audioEngine.playSfx('click');
                    onStartLevel(lvl.id);
                  }}
                  className={isUnlocked ? 'cursor-pointer' : 'cursor-not-allowed'}
                >
                  {isUnlocked && (
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r="26"
                      fill={fillNode}
                      opacity="0.22"
                    />
                  )}
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r="18"
                    fill={fillNode}
                    stroke="#FFFFFF"
                    strokeWidth="3.5"
                  />
                  <text
                    x={pos.x}
                    y={pos.y + 5}
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="800"
                    fill="#FFFFFF"
                  >
                    {isDone ? '✓' : lvl.id}
                  </text>

                  {/* Label Wilayah */}
                  <rect
                    x={pos.x - 74}
                    y={pos.y + 24}
                    width="148"
                    height="24"
                    rx="8"
                    fill="#FFFFFF"
                    stroke={isUnlocked ? fillNode : '#CBD5E1'}
                    strokeWidth="1.5"
                  />
                  <text
                    x={pos.x}
                    y={pos.y + 40}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="800"
                    fill="#0F172A"
                  >
                    {lvl.id === 1
                      ? 'Forest of Triangles'
                      : lvl.id === 2
                      ? 'Mountain of Numbers'
                      : 'Shadow Math Castle'}
                  </text>
                </g>
              );
            })}

            {/* Token Hero Aktif pada Node Terakhir yang Terbuka */}
            <g className="animate-hero-breathe">
              <circle
                cx={heroPos.x - 32}
                cy={heroPos.y - 16}
                r="16"
                fill="#FBBF24"
                stroke="#FFFFFF"
                strokeWidth="2.5"
              />
              <text
                x={heroPos.x - 32}
                y={heroPos.y - 11}
                textAnchor="middle"
                fontSize="12"
                fontWeight="800"
                fill="#0F172A"
              >
                {hero.name[0]}
              </text>
            </g>
          </svg>
        </div>
      </section>

      {/* Rekomendasi Pre-Test jika belum diambil */}
      {!progress.preTest && (
        <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src={NPC_IMAGES.professor}
              alt="Professor Pythagoras"
              referrerPolicy="no-referrer"
              className="h-12 w-12 rounded-xl object-cover border border-sky-300 shrink-0 animate-hero-breathe"
            />
            <div className="text-sm text-sky-950">
              <p className="font-bold">Saran Professor Pythagoras: Kerjakan Pre-Test dulu!</p>
              <p className="text-xs text-sky-800">
                Hanya 5 soal singkat untuk mengetahui pemahaman awalmu sebelum bertualang.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('click');
              onNavigate('evaluasi');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-sky-700 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Compass className="h-4 w-4" />
            <span>Kerjakan Pre-Test</span>
          </button>
        </div>
      )}

      {/* Detail Kartu 3 Level */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {LEVELS.map((level) => {
          const isUnlocked = progress.unlockedLevels.includes(level.id);
          const isCompleted = progress.completedLevels.includes(level.id);

          const accentBorder =
            level.id === 1
              ? 'border-emerald-200'
              : level.id === 2
              ? 'border-sky-200'
              : 'border-purple-300';

          const headerGradient =
            level.id === 1
              ? 'from-emerald-600 to-teal-700'
              : level.id === 2
              ? 'from-sky-600 to-indigo-700'
              : 'from-purple-800 to-slate-900';

          return (
            <div
              key={level.id}
              className={`flex flex-col justify-between overflow-hidden rounded-2xl border bg-white shadow-sm ${accentBorder} ${
                !isUnlocked ? 'opacity-80' : ''
              }`}
            >
              <div>
                <div className={`bg-gradient-to-r ${headerGradient} p-5 text-white`}>
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-white/90">
                    <span>{level.difficultyLabel}</span>
                    <span>+{level.bonusXp} XP Bonus</span>
                  </div>
                  <h2 className="mt-1 font-display text-xl font-extrabold">{level.title}</h2>
                  <p className="text-xs text-white/85 mt-0.5">{level.subtitle}</p>
                </div>

                <div className="p-5 space-y-4">
                  <p className="text-sm text-slate-600 leading-relaxed">{level.missionSummary}</p>

                  <div>
                    <p className="text-xs font-bold text-slate-500 mb-1.5">Materi Utama:</p>
                    <ul className="space-y-1 text-xs text-slate-700">
                      {level.topicsFocus.map((topic, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-emerald-600 font-bold">•</span>
                          <span>{topic}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="p-5 pt-0 flex items-center justify-between gap-3">
                {isCompleted ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Selesai · {level.crystalName}</span>
                  </span>
                ) : isUnlocked ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700">
                    <Sparkles className="h-4 w-4" />
                    <span>Siap Dimainkan</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500">
                    <Lock className="h-4 w-4" />
                    <span>Selesaikan Level {level.id - 1} dulu</span>
                  </span>
                )}

                <button
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => {
                    audioEngine.playSfx('click');
                    onStartLevel(level.id);
                  }}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 ${
                    !isUnlocked
                      ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                      : level.id === 3
                      ? 'bg-purple-700 text-white hover:bg-purple-800 cursor-pointer'
                      : 'bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer'
                  }`}
                >
                  {level.id === 3 ? <Swords className="h-4 w-4" /> : <Play className="h-4 w-4" />}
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
