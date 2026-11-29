import React from 'react';
import { CrystalId } from '../types/game';

interface CrystalBadgeProps {
  crystalId: CrystalId;
  collected: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const CRYSTAL_META: Record<
  CrystalId,
  { name: string; region: string; primary: string; light: string; stroke: string; glow: string }
> = {
  forest: {
    name: 'Kristal Emerald',
    region: 'Forest of Triangles',
    primary: '#10B981',
    light: '#6EE7B7',
    stroke: '#047857',
    glow: 'rgba(16, 185, 129, 0.35)',
  },
  mountain: {
    name: 'Kristal Langit',
    region: 'Mountain of Numbers',
    primary: '#0EA5E9',
    light: '#7DD3FC',
    stroke: '#0369A1',
    glow: 'rgba(14, 165, 233, 0.35)',
  },
  castle: {
    name: 'Kristal Magis',
    region: 'Shadow Math Castle',
    primary: '#7C3AED',
    light: '#C4B5FD',
    stroke: '#5B21B6',
    glow: 'rgba(124, 58, 237, 0.38)',
  },
};

export const CrystalBadge: React.FC<CrystalBadgeProps> = ({
  crystalId,
  collected,
  size = 'md',
}) => {
  const meta = CRYSTAL_META[crystalId];
  const dim = size === 'sm' ? 40 : size === 'lg' ? 84 : 58;

  return (
    <div className="flex flex-col items-center text-center gap-1.5">
      <div
        style={collected ? { boxShadow: `0 8px 24px ${meta.glow}` } : undefined}
        className={`relative flex items-center justify-center rounded-2xl border p-2.5 overflow-hidden transition-transform duration-200 ${
          collected
            ? 'bg-white border-amber-300 animate-float-slow'
            : 'bg-slate-100 border-slate-200 opacity-60'
        }`}
      >
        {/* Sinar cahaya berputar saat kristal terkumpul */}
        {collected && (
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            className="animate-ray-spin pointer-events-none absolute inset-0 h-full w-full opacity-35"
          >
            {[0, 45, 90, 135].map((deg) => (
              <rect
                key={deg}
                x="47"
                y="4"
                width="6"
                height="92"
                rx="3"
                fill={meta.light}
                transform={`rotate(${deg} 50 50)`}
              />
            ))}
          </svg>
        )}

        <svg width={dim} height={dim} viewBox="0 0 64 64" className="relative z-10" aria-label={meta.name}>
          <polygon
            points="32,4 52,22 44,58 20,58 12,22"
            fill={collected ? meta.primary : '#CBD5E1'}
            stroke={collected ? meta.stroke : '#94A3B8'}
            strokeWidth="2.5"
          />
          <polygon
            points="32,4 52,22 32,32 12,22"
            fill={collected ? meta.light : '#E2E8F0'}
            opacity="0.82"
          />
          <line
            x1="32"
            y1="4"
            x2="32"
            y2="58"
            stroke={collected ? '#FFFFFF' : '#94A3B8'}
            strokeWidth="1.5"
            opacity="0.65"
          />
          {collected && (
            <>
              <circle cx="15" cy="14" r="2.2" fill="#FDE047" />
              <circle cx="51" cy="16" r="1.8" fill="#FFFFFF" />
              <circle cx="49" cy="48" r="2" fill="#FDE047" />
            </>
          )}
        </svg>
      </div>
      <div>
        <p className="text-xs font-bold text-slate-900">{meta.name}</p>
        <p className="text-[11px] text-slate-500">
          {collected ? 'Terkumpul' : 'Belum Diraih'}
        </p>
      </div>
    </div>
  );
};
