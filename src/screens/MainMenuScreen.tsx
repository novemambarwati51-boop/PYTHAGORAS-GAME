import React from 'react';
import {
  BookOpen,
  Compass,
  HelpCircle,
  Info,
  Play,
  Settings,
  Swords,
  Trophy,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AudioSettings, HERO_PROFILES, NPC_IMAGES, PlayerProgress, ScreenView } from '../types/game';
import { computePlayerLevel } from '../services/storage';
import { audioEngine } from '../utils/audioEngine';
import { MagicParticles } from '../components/MagicParticles';

interface MainMenuScreenProps {
  progress: PlayerProgress;
  audioSettings: AudioSettings;
  onNavigate: (screen: ScreenView) => void;
  onToggleMusic: () => void;
}

export const MainMenuScreen: React.FC<MainMenuScreenProps> = ({
  progress,
  audioSettings,
  onNavigate,
  onToggleMusic,
}) => {
  const hero = HERO_PROFILES[progress.heroId];
  const levelInfo = computePlayerLevel(progress.xp);
  const hasProfile = progress.playerName.trim().length > 0;

  const go = (screen: ScreenView) => {
    audioEngine.unlockAndResume('menu');
    audioEngine.playSfx('click');
    onNavigate(screen);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-10 space-y-8">
      {/* Hero Banner Kerajaan Pythagora */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-slate-900 shadow-lg">
        <MagicParticles palette="kingdom" className="z-10 opacity-85" />
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Kolom Kiri: Judul, Cerita Singkat & Tombol Utama */}
          <div className="lg:col-span-7 relative z-10 flex flex-col justify-between bg-gradient-to-br from-indigo-950 via-purple-950 to-sky-950 p-6 sm:p-10 text-white">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-amber-300">
                <span>Media Pembelajaran Matematika SMP Kelas VIII</span>
                <span aria-hidden="true">·</span>
                <span>Teorema Pythagoras</span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight text-white">
                PYTHAGORA: THE LOST KINGDOM
              </h1>

              <p className="text-base sm:text-lg font-semibold text-sky-200">
                Petualangan Menyelamatkan Kerajaan Pythagora
              </p>

              <p className="max-w-xl text-sm sm:text-base text-slate-200 leading-relaxed">
                Tiga kristal penjaga keseimbangan dunia telah dicuri oleh penyihir jahat{' '}
                <strong className="text-amber-300">Shadow Math</strong>. Bersama{' '}
                <strong className="text-sky-300">Professor Pythagoras</strong>, kuasai rumus
                segitiga siku-siku dan rebut kembali ketiga kristal ajaib!
              </p>
            </div>

            {/* Aksi Utama & Kontrol Musik */}
            <div className="mt-8 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => go(hasProfile ? 'map' : 'character')}
                  className="inline-flex items-center justify-center gap-2.5 rounded-2xl bg-amber-400 px-7 py-4 text-sm sm:text-base font-extrabold text-slate-950 shadow-md hover:bg-amber-300 transition-transform active:scale-[0.99] cursor-pointer whitespace-nowrap"
                >
                  <Play className="h-5 w-5 fill-slate-950" />
                  <span>MULAI PETUALANGAN</span>
                </button>

                <button
                  type="button"
                  onClick={() => go('multiplayer')}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-sky-400/50 bg-sky-500/20 px-5 py-4 text-sm font-bold text-white hover:bg-sky-500/30 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Users className="h-4 w-4 text-sky-300" />
                  <span>MULTIPLAYER</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    audioEngine.unlockAndResume('menu');
                    onToggleMusic();
                  }}
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-4 py-4 text-xs font-bold text-white hover:bg-white/20 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {audioSettings.musicEnabled && !audioSettings.muted ? (
                    <>
                      <Volume2 className="h-4 w-4 text-emerald-300" />
                      <span>Musik Aktif</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="h-4 w-4 text-slate-300" />
                      <span>Aktifkan Musik</span>
                    </>
                  )}
                </button>
              </div>

              {/* Status Petualang jika sudah membuat karakter */}
              <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-slate-300">
                <span>
                  Karakter aktif:{' '}
                  <strong className="text-white">
                    {hasProfile ? `${progress.playerName} (${hero.name})` : `${hero.name} (${hero.role})`}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  Level {levelInfo.level} ({progress.xp} XP)
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  Kristal: {progress.crystals.length}/3
                </span>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Ilustrasi Kerajaan & Karakter Utama */}
          <div className="lg:col-span-5 relative min-h-[290px] lg:min-h-full overflow-hidden">
            <img
              src={NPC_IMAGES.kingdomHero}
              alt="Kerajaan Pythagora"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />

            {/* Kartu Karakter Utama Mengambang Rapi */}
            <div className="absolute bottom-4 left-4 right-4 z-20 flex items-center gap-3.5 rounded-2xl border border-white/20 bg-slate-950/80 backdrop-blur-sm p-3 text-white">
              <img
                src={hero.image}
                alt={hero.name}
                referrerPolicy="no-referrer"
                className="h-14 w-14 rounded-xl object-cover border-2 border-amber-400 shrink-0 animate-hero-breathe"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-amber-300">{hero.role}</p>
                <p className="text-sm font-bold truncate">
                  {hasProfile ? progress.playerName : hero.name}
                </p>
                <p className="text-xs text-slate-300 truncate">{hero.specialty}</p>
              </div>
              <button
                type="button"
                onClick={() => go('character')}
                className="rounded-xl bg-white/15 px-3 py-2 text-xs font-bold text-white hover:bg-white/25 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Ganti Hero
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Grid Menu Utama Lengkap (6 Tombol Wajib + Evaluasi & Statistik) */}
      <section aria-label="Menu Utama">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => go('materi')}
            className="group flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left hover:border-emerald-400 hover:shadow-md transition-all cursor-pointer"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">MATERI</h2>
              <p className="mt-1 text-sm text-slate-600">
                Pelajari konsep segitiga siku-siku, hipotenusa, dan simulator interaktif rumus Pythagoras.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => go('petunjuk')}
            className="group flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left hover:border-sky-400 hover:shadow-md transition-all cursor-pointer"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700 group-hover:bg-sky-600 group-hover:text-white transition-colors">
              <HelpCircle className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">PETUNJUK</h2>
              <p className="mt-1 text-sm text-slate-600">
                Panduan cara bermain RPG, sistem XP, koin, nyawa, dan misi menyelamatkan tiga kristal.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => go('evaluasi')}
            className="group flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left hover:border-purple-400 hover:shadow-md transition-all cursor-pointer"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-purple-700 group-hover:bg-purple-600 group-hover:text-white transition-colors">
              <Compass className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">EVALUASI (PRE & POST)</h2>
              <p className="mt-1 text-sm text-slate-600">
                Ukur kemampuan awal (Pre-Test) dan akhir (Post-Test) lengkap dengan rekomendasi belajar.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => go('statistik')}
            className="group flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left hover:border-amber-400 hover:shadow-md transition-all cursor-pointer"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 group-hover:bg-amber-500 group-hover:text-white transition-colors">
              <Trophy className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">STATISTIK PEMAIN</h2>
              <p className="mt-1 text-sm text-slate-600">
                Lihat XP, koin emas, koleksi 3 kristal, pencapaian, serta akurasi per kompetensi.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => go('pengaturan')}
            className="group flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left hover:border-slate-400 hover:shadow-md transition-all cursor-pointer"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 group-hover:bg-slate-800 group-hover:text-white transition-colors">
              <Settings className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">PENGATURAN</h2>
              <p className="mt-1 text-sm text-slate-600">
                Atur volume musik instrumental, efek suara, atau reset progres permainan lokal.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => go('tentang')}
            className="group flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left hover:border-indigo-400 hover:shadow-md transition-all cursor-pointer"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
              <Info className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">TENTANG GAME</h2>
              <p className="mt-1 text-sm text-slate-600">
                Informasi kompetensi pembelajaran SMP Kelas VIII, alur cerita, dan profil tokoh.
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Kartu Pengantar Professor Pythagoras */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-5">
        <img
          src={NPC_IMAGES.professor}
          alt="Professor Pythagoras"
          referrerPolicy="no-referrer"
          className="h-20 w-20 rounded-2xl object-cover border-2 border-amber-300 shrink-0"
        />
        <div className="flex-1 text-center sm:text-left">
          <h3 className="text-base font-extrabold text-slate-900">
            Pesan dari Professor Pythagoras
          </h3>
          <p className="mt-1 text-sm text-slate-600 leading-relaxed">
            “Sebelum menjelajahi Hutan Segitiga, kamu bisa mengerjakan <strong>Pre-Test</strong>{' '}
            atau membaca halaman <strong>Materi</strong> agar siap mengalahkan Shadow Math!”
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => go('map')}
            className="inline-flex items-center gap-2 rounded-xl bg-purple-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-purple-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Swords className="h-4 w-4" />
            <span>Buka Peta Level</span>
          </button>
        </div>
      </section>
    </div>
  );
};
