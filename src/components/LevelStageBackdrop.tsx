import React from 'react';
import { HERO_PROFILES, HeroId, LevelId, NPC_IMAGES } from '../types/game';
import { MagicParticles } from './MagicParticles';

interface LevelStageBackdropProps {
  levelId: LevelId;
  heroId: HeroId;
  playerName: string;
  completedCount: number; // 0 to 5
  totalCount: number;
  bossAttackFlash?: boolean;
  celebrateTrigger?: number;
}

export const LevelStageBackdrop: React.FC<LevelStageBackdropProps> = ({
  levelId,
  heroId,
  playerName,
  completedCount,
  totalCount,
  bossAttackFlash = false,
  celebrateTrigger = 0,
}) => {
  const hero = HERO_PROFILES[heroId];
  const ratio = Math.min(1, completedCount / Math.max(1, totalCount));

  if (levelId === 1) {
    return (
      <div className="relative overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-100 p-4 shadow-sm">
        <MagicParticles palette="forest" burstTrigger={celebrateTrigger} />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <img
              src={hero.image}
              alt={hero.name}
              referrerPolicy="no-referrer"
              className="h-12 w-12 rounded-xl object-cover border-2 border-emerald-500 animate-hero-breathe bg-white"
            />
            <div>
              <p className="text-xs font-bold text-emerald-800">Misi Jembatan Hutan · {playerName || hero.name}</p>
              <h3 className="text-base font-extrabold text-slate-900">
                Papan Jembatan Terpasang: <span className="tabular-nums">{completedCount}/{totalCount}</span>
              </h3>
            </div>
          </div>
          <span className="text-xs font-semibold text-emerald-800">Kristal Emerald menanti di seberang</span>
        </div>

        <svg viewBox="0 0 640 132" className="relative z-10 w-full h-auto rounded-xl bg-gradient-to-b from-sky-100 to-emerald-50 border border-emerald-200/70">
          <circle cx="565" cy="28" r="16" fill="#FDE047" />
          <g className="animate-cloud-drift">
            <ellipse cx="145" cy="24" rx="34" ry="12" fill="#FFFFFF" opacity="0.9" />
            <ellipse cx="420" cy="28" rx="28" ry="10" fill="#FFFFFF" opacity="0.85" />
          </g>

          {/* Pohon pinus kiri dan kanan */}
          <polygon points="35,95 55,42 75,95" fill="#059669" />
          <polygon points="62,95 82,52 102,95" fill="#10B981" />
          <polygon points="555,95 578,40 601,95" fill="#059669" />
          <polygon points="532,95 550,55 568,95" fill="#10B981" />

          {/* Sungai */}
          <path d="M120 105 Q220 96 320 105 T520 105 L520 132 L120 132 Z" fill="#38BDF8" opacity="0.7" />
          <rect x="0" y="92" width="145" height="40" fill="#10B981" />
          <rect x="495" y="92" width="145" height="40" fill="#10B981" />

          {/* Kabel penopang segitiga */}
          <line x1="145" y1="54" x2="145" y2="92" stroke="#78350F" strokeWidth="4" />
          <line x1="495" y1="54" x2="495" y2="92" stroke="#78350F" strokeWidth="4" />
          <line x1="145" y1="54" x2="320" y2="92" stroke="#F59E0B" strokeWidth="2.5" strokeDasharray="5 3" opacity={ratio >= 0.4 ? 1 : 0.35} />
          <line x1="495" y1="54" x2="320" y2="92" stroke="#F59E0B" strokeWidth="2.5" strokeDasharray="5 3" opacity={ratio >= 0.8 ? 1 : 0.35} />

          {/* 5 Segmen Papan Jembatan */}
          {[0, 1, 2, 3, 4].map((idx) => {
            const built = idx < completedCount;
            const x = 148 + idx * 69;
            return (
              <g key={idx}>
                <rect
                  x={x}
                  y={87}
                  width="64"
                  height="11"
                  rx="3"
                  fill={built ? '#B45309' : '#CBD5E1'}
                  stroke={built ? '#78350F' : '#94A3B8'}
                  strokeDasharray={built ? undefined : '4 3'}
                  strokeWidth="1.5"
                />
                {built && <circle cx={x + 32} cy={92.5} r="2" fill="#FDE68A" />}
              </g>
            );
          })}

          {/* Kristal Emerald melayang */}
          <g className="animate-float-slow">
            <polygon
              points="612,50 624,68 612,86 600,68"
              fill={completedCount >= totalCount ? '#10B981' : '#94A3B8'}
              stroke="#065F46"
              strokeWidth="1.8"
            />
          </g>
        </svg>
      </div>
    );
  }

  if (levelId === 2) {
    return (
      <div className="relative overflow-hidden rounded-2xl border border-sky-200 bg-gradient-to-b from-sky-200 via-sky-50 to-slate-100 p-4 shadow-sm">
        <MagicParticles palette="mountain" burstTrigger={celebrateTrigger} />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <img
              src={hero.image}
              alt={hero.name}
              referrerPolicy="no-referrer"
              className="h-12 w-12 rounded-xl object-cover border-2 border-sky-500 animate-hero-breathe bg-white"
            />
            <div>
              <p className="text-xs font-bold text-sky-800">Misi Menara Pegunungan · {playerName || hero.name}</p>
              <h3 className="text-base font-extrabold text-slate-900">
                Tingkat Menara Selesai: <span className="tabular-nums">{completedCount}/{totalCount}</span>
              </h3>
            </div>
          </div>
          <span className="text-xs font-semibold text-sky-800">Kawat baja menguatkan puncak menara</span>
        </div>

        <svg viewBox="0 0 640 132" className="relative z-10 w-full h-auto rounded-xl bg-gradient-to-b from-sky-100 to-indigo-50 border border-sky-200/80">
          <g className="animate-cloud-drift">
            <ellipse cx="110" cy="24" rx="34" ry="11" fill="#FFFFFF" opacity="0.85" />
            <ellipse cx="520" cy="28" rx="38" ry="12" fill="#FFFFFF" opacity="0.85" />
          </g>

          <polygon points="40,125 145,26 250,125" fill="#94A3B8" opacity="0.35" />
          <polygon points="118,52 145,26 172,52 155,48 145,56 135,48" fill="#FFFFFF" opacity="0.85" />
          <polygon points="390,125 510,22 625,125" fill="#94A3B8" opacity="0.35" />
          <polygon points="478,52 510,22 542,52 522,48 510,56 498,48" fill="#FFFFFF" opacity="0.85" />

          <rect x="0" y="112" width="640" height="20" fill="#CBD5E1" />

          {[0, 1, 2, 3, 4].map((idx) => {
            const built = idx < completedCount;
            const y = 96 - idx * 16;
            const w = 110 - idx * 8;
            const x = 320 - w / 2;
            return (
              <rect
                key={idx}
                x={x}
                y={y}
                width={w}
                height="14"
                rx="3"
                fill={built ? '#0EA5E9' : '#E2E8F0'}
                stroke={built ? '#0369A1' : '#94A3B8'}
                strokeDasharray={built ? undefined : '4 3'}
                strokeWidth="1.5"
              />
            );
          })}

          <line x1="210" y1="112" x2="290" y2="38" stroke="#F59E0B" strokeWidth="2.5" opacity={completedCount >= 3 ? 1 : 0.3} />
          <line x1="430" y1="112" x2="350" y2="38" stroke="#F59E0B" strokeWidth="2.5" opacity={completedCount >= 4 ? 1 : 0.3} />

          <g className="animate-float-slow">
            <polygon
              points="320,6 332,21 320,34 308,21"
              fill={completedCount >= totalCount ? '#0EA5E9' : '#CBD5E1'}
              stroke="#0369A1"
              strokeWidth="1.8"
            />
          </g>
        </svg>
      </div>
    );
  }

  // Level 3: Shadow Math Castle Duel Arena
  const bossMaxHp = totalCount * 100;
  const bossCurrentHp = Math.max(0, bossMaxHp - completedCount * 100);
  const hpPercent = Math.round((bossCurrentHp / bossMaxHp) * 100);

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-purple-500/50 bg-gradient-to-r from-indigo-950 via-purple-950 to-slate-900 p-5 text-white shadow-md transition-transform duration-200 ${
        bossAttackFlash ? 'scale-[1.01] ring-4 ring-amber-400/80' : ''
      }`}
    >
      <MagicParticles palette="boss" burstTrigger={celebrateTrigger} />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
        {/* Arena Duel: Hero vs Shadow Math */}
        <div className="flex items-center gap-4">
          <div className="text-center">
            <img
              src={hero.image}
              alt={hero.name}
              referrerPolicy="no-referrer"
              className="h-16 w-16 rounded-2xl object-cover border-2 border-sky-400 animate-hero-breathe bg-slate-900"
            />
            <p className="mt-1 text-[11px] font-bold text-sky-300">{playerName || hero.name}</p>
          </div>

          <div className="relative flex flex-col items-center px-2">
            <span className="font-display text-xs font-extrabold text-amber-300">VS</span>
            {bossAttackFlash && (
              <span className="animate-spell-strike absolute top-1/2 -translate-y-1/2 text-amber-300 font-extrabold text-lg">
                ✦△✦
              </span>
            )}
          </div>

          <div className="text-center">
            <img
              src={NPC_IMAGES.shadowMath}
              alt="Boss Shadow Math"
              referrerPolicy="no-referrer"
              className={`h-16 w-16 rounded-2xl object-cover border-2 border-purple-400 bg-slate-900 ${
                bossAttackFlash ? 'animate-shake-gentle opacity-70' : 'animate-boss-hover'
              }`}
            />
            <p className="mt-1 text-[11px] font-bold text-purple-300">Shadow Math</p>
          </div>

          <div className="hidden sm:block pl-2">
            <p className="text-xs font-bold text-purple-300">Boss Pertarungan Akhir</p>
            <h3 className="text-lg font-extrabold text-white">Kastil Shadow Math</h3>
            <p className="text-xs text-purple-200">
              Setiap jawaban benar meluncurkan serangan geometri 100 HP!
            </p>
          </div>
        </div>

        {/* Boss Health Bar */}
        <div className="min-w-[230px] flex-1 max-w-xs">
          <div className="flex items-center justify-between text-xs font-bold mb-1.5">
            <span className="text-purple-200">Energi Boss</span>
            <span className="tabular-nums text-amber-300">
              {bossCurrentHp} / {bossMaxHp} HP ({hpPercent}%)
            </span>
          </div>
          <div className="h-4 w-full overflow-hidden rounded-full bg-slate-800 border border-purple-500/40 p-0.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-purple-500 via-fuchsia-500 to-amber-400 transition-all duration-500"
              style={{ width: `${hpPercent}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
