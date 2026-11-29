import React, { useEffect, useState } from 'react';
import { ScreenView } from '../types/game';

interface ParallaxBackdropProps {
  screen: ScreenView;
  activeLevelId?: 1 | 2 | 3;
}

export const ParallaxBackdrop: React.FC<ParallaxBackdropProps> = ({
  screen,
  activeLevelId,
}) => {
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const handleMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 18;
      const ny = (e.clientY / window.innerHeight - 0.5) * 12;
      setOffset({ x: nx, y: ny });
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  const isBossTheme = screen === 'play' && activeLevelId === 3;
  const isForestTheme = screen === 'play' && activeLevelId === 1;

  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Lapisan Langit Dasar */}
      <div
        className={`absolute inset-0 transition-colors duration-700 ${
          isBossTheme
            ? 'bg-gradient-to-b from-indigo-950 via-purple-950/90 to-slate-900'
            : isForestTheme
            ? 'bg-gradient-to-b from-sky-100 via-emerald-50/70 to-[#eef7f4]'
            : 'bg-gradient-to-b from-sky-100/90 via-[#f2f8fd] to-[#f6f4ff]'
        }`}
      />

      {/* Lapisan 1 (Jauh): Awan & Cahaya Magis Parallax */}
      <div
        className="absolute inset-0 transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${offset.x * -0.45}px, ${offset.y * -0.45}px, 0)`,
        }}
      >
        <svg viewBox="0 0 1440 420" className="w-full h-auto opacity-75">
          {!isBossTheme ? (
            <>
              <g className="animate-cloud-drift">
                <ellipse cx="220" cy="95" rx="95" ry="26" fill="#FFFFFF" opacity="0.85" />
                <ellipse cx="265" cy="84" rx="65" ry="24" fill="#FFFFFF" opacity="0.9" />
              </g>
              <g className="animate-cloud-drift" style={{ animationDelay: '-4s' }}>
                <ellipse cx="1090" cy="115" rx="115" ry="28" fill="#FFFFFF" opacity="0.8" />
                <ellipse cx="1145" cy="102" rx="70" ry="24" fill="#FFFFFF" opacity="0.85" />
              </g>
            </>
          ) : (
            <>
              <circle cx="240" cy="90" r="140" fill="#7C3AED" opacity="0.16" />
              <circle cx="1180" cy="130" r="180" fill="#4F46E5" opacity="0.18" />
            </>
          )}
        </svg>
      </div>

      {/* Lapisan 2 (Menengah): Pegunungan & Kastil Siluet Parallax */}
      <div
        className="absolute bottom-0 left-0 right-0 transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${offset.x * -0.9}px, ${offset.y * -0.6}px, 0)`,
        }}
      >
        <svg viewBox="0 0 1440 260" preserveAspectRatio="none" className="w-full h-44 sm:h-60">
          <path
            d="M0 260 L0 165 L190 95 L380 175 L590 75 L810 165 L1030 85 L1250 155 L1440 95 L1440 260 Z"
            fill={isBossTheme ? '#1E1B4B' : '#CBD5E1'}
            opacity={isBossTheme ? '0.65' : '0.32'}
          />
          <path
            d="M0 260 L0 205 Q240 165 480 205 T960 198 T1440 190 L1440 260 Z"
            fill={isBossTheme ? '#312E81' : isForestTheme ? '#A7F3D0' : '#BAE6FD'}
            opacity={isBossTheme ? '0.45' : '0.35'}
          />
        </svg>
      </div>

      {/* Lapisan 3 (Dekat): Simbol Geometri Halus */}
      <div
        className="absolute inset-0 transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${offset.x * 0.7}px, ${offset.y * 0.7}px, 0)`,
        }}
      >
        <svg viewBox="0 0 1440 800" className="w-full h-full opacity-20">
          <polygon
            points="120,210 148,258 92,258"
            fill="none"
            stroke={isBossTheme ? '#C4B5FD' : '#0EA5E9'}
            strokeWidth="2"
          />
          <polygon
            points="1320,180 1352,232 1288,232"
            fill="none"
            stroke={isBossTheme ? '#FBBF24' : '#10B981'}
            strokeWidth="2"
          />
          <rect
            x="1280"
            y="520"
            width="28"
            height="28"
            rx="4"
            fill="none"
            stroke={isBossTheme ? '#A855F7' : '#7C3AED'}
            strokeWidth="2"
          />
        </svg>
      </div>
    </div>
  );
};
