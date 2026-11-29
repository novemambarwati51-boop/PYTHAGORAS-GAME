import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Swords } from 'lucide-react';
import { LevelConfig } from '../data/levels';
import { CrystalBadge } from './CrystalBadge';

interface LevelPortalTransitionProps {
  level: LevelConfig;
  onFinish: () => void;
}

export const LevelPortalTransition: React.FC<LevelPortalTransitionProps> = ({
  level,
  onFinish,
}) => {
  useEffect(() => {
    const timer = window.setTimeout(onFinish, 1150);
    return () => window.clearTimeout(timer);
  }, [onFinish]);

  const bgGradient =
    level.id === 1
      ? 'from-emerald-900 via-teal-900 to-sky-950'
      : level.id === 2
      ? 'from-sky-900 via-indigo-900 to-slate-950'
      : 'from-purple-950 via-indigo-950 to-slate-950';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br ${bgGradient} px-6 text-white`}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 14 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-lg w-full text-center space-y-5"
      >
        <div className="flex justify-center">
          <CrystalBadge crystalId={level.crystalId} collected size="lg" />
        </div>

        <div className="space-y-1.5">
          <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-300">
            {level.id === 3 ? <Swords className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
            <span>MEMASUKI WILAYAH PETUALANGAN</span>
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
            {level.title}
          </h2>
          <p className="text-sm text-sky-200">{level.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={onFinish}
          className="rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20 cursor-pointer"
        >
          Lewati Transisi
        </button>
      </motion.div>
    </motion.div>
  );
};
