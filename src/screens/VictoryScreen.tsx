import React, { useEffect } from 'react';
import { Award, Coins, Home, Printer, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { HERO_PROFILES, NPC_IMAGES, PlayerProgress } from '../types/game';
import { CrystalBadge } from '../components/CrystalBadge';
import { MagicParticles } from '../components/MagicParticles';
import { audioEngine } from '../utils/audioEngine';

interface VictoryScreenProps {
  progress: PlayerProgress;
  onPlayAgain: () => void;
  onBackToMenu: () => void;
  onRestartFromBeginning?: () => void;
}

export const VictoryScreen: React.FC<VictoryScreenProps> = ({
  progress,
  onPlayAgain,
  onBackToMenu,
  onRestartFromBeginning,
}) => {
  const hero = HERO_PROFILES[progress.heroId];
  const finalScore =
    progress.postTest?.score ??
    (progress.totalAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
      : 100);

  const today = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  useEffect(() => {
    audioEngine.playMusic('victory');
    audioEngine.playSfx('victory');
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 space-y-8">
      {/* Banner Kemenangan */}
      <section className="no-print relative overflow-hidden rounded-3xl border border-amber-300 bg-white shadow-lg">
        <div className="relative h-64 sm:h-80 w-full overflow-hidden">
          <MagicParticles palette="victory" burstTrigger={1} className="z-10" />
          <img
            src={NPC_IMAGES.victoryKingdom}
            alt="Kerajaan Pythagora Kembali Damai"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 z-20 text-white space-y-1.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-300">
              <Sparkles className="h-4 w-4" />
              <span>SHADOW MATH BERHASIL DIKALAHKAN!</span>
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold">
              Kerajaan Pythagora Kembali Damai!
            </h1>
            <p className="text-sm text-slate-200">
              Ketiga kristal ajaib telah bersatu kembali di menara istana berkat kepintaranmu.
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* 3 Kristal + Statistik Akhir */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-5 flex items-center justify-center gap-4">
              <CrystalBadge crystalId="forest" collected size="md" />
              <CrystalBadge crystalId="mountain" collected size="md" />
              <CrystalBadge crystalId="castle" collected size="md" />
            </div>

            <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs text-slate-500">Petualang</p>
                <p className="text-sm font-extrabold text-slate-900 truncate mt-0.5">
                  {progress.playerName || hero.name}
                </p>
              </div>
              <div className="rounded-xl border border-purple-200 bg-purple-50 p-3.5">
                <p className="text-xs text-purple-700">Total XP</p>
                <p className="text-lg font-extrabold text-purple-900 tabular-nums mt-0.5">
                  {progress.xp}
                </p>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5">
                <p className="text-xs text-amber-800">Total Koin</p>
                <p className="text-lg font-extrabold text-amber-900 tabular-nums flex items-center gap-1 mt-0.5">
                  <Coins className="h-4 w-4 text-amber-600" />
                  {progress.coins}
                </p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5">
                <p className="text-xs text-emerald-800">Nilai Akhir</p>
                <p className="text-lg font-extrabold text-emerald-900 tabular-nums mt-0.5">
                  {finalScore}/100
                </p>
              </div>
            </div>
          </div>

          {/* Achievement MASTER PYTHAGORA */}
          <div className="rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-50 via-yellow-50 to-amber-50 p-4 flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-slate-950">
              <Trophy className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-amber-800">Pencapaian Tertinggi Terbuka</p>
              <h2 className="text-lg font-extrabold text-slate-900">MASTER PYTHAGORA</h2>
              <p className="text-xs text-slate-700">
                Menaklukkan seluruh level dan menguasai Teorema Pythagoras SMP Kelas VIII.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl bg-purple-700 px-6 py-3 text-sm font-extrabold text-white hover:bg-purple-800 cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              <span>Cetak Sertifikat Digital</span>
            </button>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('click');
                  onPlayAgain();
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-700 cursor-pointer"
              >
                <Home className="h-4 w-4" />
                <span>KEMBALI KE PETA</span>
              </button>
              {onRestartFromBeginning ? (
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('click');
                    onRestartFromBeginning();
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-5 py-3 text-sm font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>MAIN ULANG DARI AWAL</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('click');
                    onBackToMenu();
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Home className="h-4 w-4" />
                  <span>KEMBALI KE MENU</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Sertifikat Digital yang Dapat Dicetak */}
      <section
        id="printable-certificate"
        className="rounded-3xl border-8 border-double border-amber-400 bg-white p-8 sm:p-12 text-center shadow-md space-y-6"
      >
        <div className="flex items-center justify-center gap-3 text-purple-800">
          <Award className="h-8 w-8 text-amber-500" />
          <span className="font-display text-sm font-extrabold tracking-widest uppercase">
            Kerajaan Pythagora · Akademi Geometri
          </span>
          <Award className="h-8 w-8 text-amber-500" />
        </div>

        <div className="space-y-2">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            SERTIFIKAT KELULUSAN PETUALANG
          </h2>
          <p className="text-sm text-slate-600">Diberikan dengan bangga kepada:</p>
        </div>

        <div className="py-3 border-b-2 border-amber-300 max-w-md mx-auto">
          <p className="font-display text-2xl sm:text-3xl font-extrabold text-purple-800">
            {progress.playerName || hero.name}
          </p>
          <p className="text-xs font-semibold text-slate-500 mt-1">
            Karakter: {hero.name} ({hero.role}) · Gelar: MASTER PYTHAGORA
          </p>
        </div>

        <p className="max-w-2xl mx-auto text-sm sm:text-base text-slate-700 leading-relaxed">
          Telah berhasil menyelamatkan Kerajaan Pythagora dengan mengumpulkan tiga kristal ajaib,
          mengalahkan Shadow Math, serta menguasai kompetensi <strong>Teorema Pythagoras</strong>{' '}
          (SMP Kelas VIII) dengan perolehan <strong className="tabular-nums">{progress.xp} XP</strong>{' '}
          dan nilai akhir <strong className="tabular-nums">{finalScore}/100</strong>.
        </p>

        <div className="pt-6 grid grid-cols-1 sm:grid-cols-3 gap-6 items-end text-xs text-slate-600">
          <div>
            <p className="font-semibold text-slate-800">{today}</p>
            <p>Tanggal Penyelesaian</p>
          </div>
          <div className="flex justify-center">
            <div className="h-16 w-16 rounded-full border-2 border-amber-400 bg-amber-50 flex items-center justify-center font-display font-extrabold text-amber-700 text-xs">
              3 KRISTAL
            </div>
          </div>
          <div>
            <p className="font-display text-sm font-extrabold text-purple-800">
              Professor Pythagoras
            </p>
            <p>Kepala Akademi Kerajaan Pythagora</p>
          </div>
        </div>
      </section>
    </div>
  );
};
