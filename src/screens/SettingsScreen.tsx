import React, { useState } from 'react';
import { Music, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { AudioSettings } from '../types/game';
import { audioEngine, MusicTheme } from '../utils/audioEngine';

interface SettingsScreenProps {
  audioSettings: AudioSettings;
  onUpdateAudio: (next: AudioSettings) => void;
  onResetProgress: () => void;
  onBackMenu: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  audioSettings,
  onUpdateAudio,
  onResetProgress,
  onBackMenu,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  const previewThemes: { id: MusicTheme; label: string }[] = [
    { id: 'menu', label: 'Menu Utama (Fantasy Adventure)' },
    { id: 'forest', label: 'Forest (Cheerful Magical)' },
    { id: 'mountain', label: 'Mountain (Adventure Orchestral)' },
    { id: 'boss', label: 'Boss Battle (Epic Fantasy)' },
    { id: 'victory', label: 'Victory (Triumphant Orchestral)' },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-purple-700">Preferensi Permainan</p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            Pengaturan Audio & Data
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            audioEngine.playSfx('click');
            onBackMenu();
          }}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          Kembali ke Beranda
        </button>
      </div>

      {/* Kontrol Audio */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <Volume2 className="h-6 w-6 text-sky-600" />
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Musik & Efek Suara</h2>
              <p className="text-xs text-slate-500">
                Atur volume musik instrumental fantasi dan efek suara interaktif.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.unlockAndResume();
              onUpdateAudio({ ...audioSettings, muted: !audioSettings.muted });
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold cursor-pointer ${
              audioSettings.muted
                ? 'bg-rose-100 text-rose-800'
                : 'bg-emerald-100 text-emerald-800'
            }`}
          >
            {audioSettings.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            <span>{audioSettings.muted ? 'Mode Bisu Aktif' : 'Audio Aktif'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label htmlFor="music-vol" className="text-sm font-bold text-slate-800">
                Volume Musik Latar
              </label>
              <span className="font-math text-xs font-bold text-sky-700 tabular-nums">
                {Math.round(audioSettings.musicVolume * 100)}%
              </span>
            </div>
            <input
              id="music-vol"
              type="range"
              min={0}
              max={100}
              value={Math.round(audioSettings.musicVolume * 100)}
              onChange={(e) => {
                audioEngine.unlockAndResume();
                onUpdateAudio({
                  ...audioSettings,
                  musicVolume: Number(e.target.value) / 100,
                });
              }}
              className="w-full accent-sky-600 cursor-pointer"
            />
            <button
              type="button"
              onClick={() => {
                audioEngine.unlockAndResume();
                onUpdateAudio({
                  ...audioSettings,
                  musicEnabled: !audioSettings.musicEnabled,
                });
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer ${
                audioSettings.musicEnabled
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                  : 'border-slate-200 bg-slate-50 text-slate-600'
              }`}
            >
              {audioSettings.musicEnabled ? 'Musik: Nyala' : 'Musik: Mati'}
            </button>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label htmlFor="sfx-vol" className="text-sm font-bold text-slate-800">
                Volume Efek Suara (SFX)
              </label>
              <span className="font-math text-xs font-bold text-purple-700 tabular-nums">
                {Math.round(audioSettings.sfxVolume * 100)}%
              </span>
            </div>
            <input
              id="sfx-vol"
              type="range"
              min={0}
              max={100}
              value={Math.round(audioSettings.sfxVolume * 100)}
              onChange={(e) => {
                onUpdateAudio({
                  ...audioSettings,
                  sfxVolume: Number(e.target.value) / 100,
                });
              }}
              className="w-full accent-purple-600 cursor-pointer"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onUpdateAudio({
                    ...audioSettings,
                    sfxEnabled: !audioSettings.sfxEnabled,
                  })
                }
                className={`rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer ${
                  audioSettings.sfxEnabled
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-slate-50 text-slate-600'
                }`}
              >
                {audioSettings.sfxEnabled ? 'SFX: Nyala' : 'SFX: Mati'}
              </button>
              <button
                type="button"
                onClick={() => audioEngine.playSfx('correct')}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Tes Efek Suara
              </button>
            </div>
          </div>
        </div>

        {/* Uji Tema Musik Dunia Pythagora */}
        <div className="pt-4 border-t border-slate-100 space-y-2.5">
          <p className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
            <Music className="h-4 w-4 text-purple-600" />
            <span>Putar Pratinjau Musik Tema Kerajaan:</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {previewThemes.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  audioEngine.unlockAndResume(t.id);
                  audioEngine.playMusic(t.id);
                }}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-purple-50 hover:border-purple-300 hover:text-purple-800 cursor-pointer"
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Reset Progres Lokal */}
      <section className="rounded-2xl border border-rose-200 bg-white p-6 space-y-3">
        <h2 className="text-base font-extrabold text-slate-900">Reset Progres Permainan</h2>
        <p className="text-sm text-slate-600">
          Menghapus XP, koin, kristal, dan hasil evaluasi yang tersimpan di browser perangkat ini.
        </p>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('click');
              setConfirmReset(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset Progres Lokal</span>
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
                setResetDone(true);
                audioEngine.playSfx('click');
              }}
              className="rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-rose-700 cursor-pointer"
            >
              Ya, Hapus Semua Progres
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 cursor-pointer"
            >
              Batal
            </button>
          </div>
        )}

        {resetDone && (
          <p className="text-xs font-bold text-emerald-700">
            Progres permainan berhasil diatur ulang ke awal.
          </p>
        )}
      </section>
    </div>
  );
};
