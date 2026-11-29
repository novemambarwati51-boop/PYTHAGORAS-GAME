import React, { useEffect, useRef } from 'react';

interface MagicParticlesProps {
  /** Increment this counter to trigger a celebratory magic burst */
  burstTrigger?: number;
  /** Color theme for ambient/burst particles */
  palette?: 'kingdom' | 'forest' | 'mountain' | 'boss' | 'victory';
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  color: string;
  isBurst: boolean;
  shape: 'circle' | 'diamond' | 'triangle';
}

const PALETTE_COLORS: Record<NonNullable<MagicParticlesProps['palette']>, string[]> = {
  kingdom: ['#38BDF8', '#10B981', '#A855F7', '#FBBF24'],
  forest: ['#10B981', '#34D399', '#FDE047', '#38BDF8'],
  mountain: ['#0EA5E9', '#38BDF8', '#FBBF24', '#E0F2FE'],
  boss: ['#A855F7', '#F43F5E', '#FBBF24', '#818CF8'],
  victory: ['#FBBF24', '#10B981', '#38BDF8', '#A855F7'],
};

export const MagicParticles: React.FC<MagicParticlesProps> = ({
  burstTrigger = 0,
  palette = 'kingdom',
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const lastBurstRef = useRef<number>(burstTrigger);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const colors = PALETTE_COLORS[palette];

    // Seed gentle ambient motes
    if (particlesRef.current.length === 0) {
      for (let i = 0; i < 24; i++) {
        particlesRef.current.push({
          x: Math.random() * (canvas.width || 800),
          y: Math.random() * (canvas.height || 500),
          vx: (Math.random() - 0.5) * 0.35,
          vy: -0.2 - Math.random() * 0.35,
          size: 2.5 + Math.random() * 3.5,
          alpha: 0.3 + Math.random() * 0.45,
          decay: 0,
          color: colors[i % colors.length],
          isBurst: false,
          shape: i % 3 === 0 ? 'triangle' : i % 2 === 0 ? 'diamond' : 'circle',
        });
      }
    }

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Spawn burst if burstTrigger incremented
      if (burstTrigger > lastBurstRef.current) {
        lastBurstRef.current = burstTrigger;
        const cx = canvas.width * 0.5;
        const cy = canvas.height * 0.42;
        for (let i = 0; i < 42; i++) {
          const angle = (Math.PI * 2 * i) / 42 + (Math.random() - 0.5) * 0.3;
          const speed = 2.2 + Math.random() * 4.8;
          particlesRef.current.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1.2,
            size: 3.5 + Math.random() * 4.5,
            alpha: 1,
            decay: 0.016 + Math.random() * 0.012,
            color: colors[i % colors.length],
            isBurst: true,
            shape: i % 3 === 0 ? 'triangle' : 'diamond',
          });
        }
      }

      const nextList: Particle[] = [];
      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;

        if (p.isBurst) {
          p.vy += 0.08; // gentle gravity
          p.alpha -= p.decay;
          if (p.alpha <= 0.02) continue;
        } else {
          if (p.y < -12) p.y = canvas.height + 10;
          if (p.x < -12) p.x = canvas.width + 10;
          if (p.x > canvas.width + 12) p.x = -10;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
        ctx.fillStyle = p.color;
        ctx.translate(p.x, p.y);

        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.6, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'diamond') {
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.lineTo(p.size * 0.75, 0);
          ctx.lineTo(0, p.size);
          ctx.lineTo(-p.size * 0.75, 0);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.lineTo(p.size * 0.85, p.size * 0.75);
          ctx.lineTo(-p.size * 0.85, p.size * 0.75);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
        nextList.push(p);
      }

      particlesRef.current = nextList;
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [burstTrigger, palette]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
};
