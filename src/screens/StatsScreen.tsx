import React from 'react';
import { Award, CheckCircle2, Coins, Lock, Sparkles, Trophy } from 'lucide-react';
import { ACHIEVEMENTS_LIST } from '../data/levels';
import { HERO_PROFILES, PlayerProgress, ScreenView, TOPIC_LABELS, TopicTag } from '../types/game';
import { computePlayerLevel } from '../services/storage';
import { CrystalBadge } from '../components/CrystalBadge';

interface StatsScreenProps {
  progress: PlayerProgress;
  onNavigate: (screen: ScreenView) => void;
}

export const StatsScreen: React.FC<StatsScreenProps> = ({ progress, onNavigate }) => {
  const hero = HERO_PROFILES[progress.heroId];
  const lvl = computePlayerLevel(progress.xp);
  const overallAcc =
    progress.totalAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
      : 0;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-amber-700">Profil & Pencapaian</p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            Statistik Petualang
          </h1>
        </div>
        {progress.crystals.length === 3 && (
          <button
            type="button"
            onClick={() => onNavigate('victory')}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-amber-300 cursor-pointer"
          >
            <Trophy className="h-4 w-4" />
            <span>Lihat Sertifikat Kemenangan</span>
          </button>
        )}
      </div>

      {/* Ringkasan Atas */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        <div className="md:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 flex items-center gap-4">
          <img
            src={hero.image}
            alt={hero.name}
            referrerPolicy="no-referrer"
            className="h-20 w-20 rounded-2xl object-cover border-2 border-amber-400 shrink-0"
          />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-purple-700">
              Level {lvl.level} · {lvl.title}
            </p>
            <h2 className="font-display text-xl font-extrabold text-slate-900 truncate">
              {progress.playerName || hero.name}
            </h2>
            <div className="mt-2 space-y-1">
              <div className="flex justify-between text-[11px] font-bold text-slate-500 tabular-nums">
                <span>Progres Level</span>
                <span>
                  {lvl.currentXpInLevel}/{lvl.xpForNextLevel} XP
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full bg-purple-600 rounded-full"
                  style={{ width: `${Math.round((lvl.currentXpInLevel / lvl.xpForNextLevel) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">Total XP</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-purple-700 tabular-nums">
              {progress.xp}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">Koin Emas</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-amber-600 tabular-nums flex items-center gap-1">
              <Coins className="h-5 w-5" />
              {progress.coins}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">Akurasi Total</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-emerald-700 tabular-nums">
              {overallAcc}%
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">Rekor Kombo</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-sky-700 tabular-nums">
              {progress.bestStreak}x
            </p>
          </div>
        </div>
      </div>

      {/* Koleksi 3 Kristal */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <h3 className="text-base font-extrabold text-slate-900">Koleksi Kristal Kerajaan</h3>
        <div className="grid grid-cols-3 gap-4 max-w-lg">
          <CrystalBadge crystalId="forest" collected={progress.crystals.includes('forest')} size="md" />
          <CrystalBadge crystalId="mountain" collected={progress.crystals.includes('mountain')} size="md" />
          <CrystalBadge crystalId="castle" collected={progress.crystals.includes('castle')} size="md" />
        </div>
      </section>

      {/* Akurasi per Kompetensi */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <h3 className="text-base font-extrabold text-slate-900">Penguasaan Materi per Kompetensi</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(Object.keys(TOPIC_LABELS) as TopicTag[]).map((topic) => {
            const st = progress.topicStats[topic];
            const pct = st.attempted > 0 ? Math.round((st.correct / st.attempted) * 100) : 0;
            return (
              <div key={topic} className="rounded-xl border border-slate-100 bg-slate-50 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                  <span className="text-slate-800">{TOPIC_LABELS[topic]}</span>
                  <span className="tabular-nums text-sky-700">
                    {st.correct}/{st.attempted} ({pct}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Daftar Pencapaian / Achievements */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
          <Award className="h-5 w-5 text-amber-500" />
          <span>Pencapaian (Achievements)</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ACHIEVEMENTS_LIST.map((ach) => {
            const unlocked = progress.achievements.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`rounded-xl border p-4 flex items-start gap-3 ${
                  unlocked
                    ? 'border-amber-300 bg-amber-50/70'
                    : 'border-slate-200 bg-slate-50 opacity-70'
                }`}
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                    unlocked ? 'bg-amber-400 text-slate-950' : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {unlocked ? <CheckCircle2 className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
                </div>
                <div>
                  <p className="text-sm font-extrabold text-slate-900 flex items-center gap-1">
                    <span>{ach.title}</span>
                    {unlocked && <Sparkles className="h-3.5 w-3.5 text-amber-600" />}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">{ach.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
