import React, { useState } from 'react';
import { SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import { AudioSettings, ScreenView } from '../types/game';
import { audioEngine } from '../utils/audioEngine';

interface TopBarProps {
  currentScreen: ScreenView;
  onNavigate: (screen: ScreenView) => void;
  audioSettings: AudioSettings;
  onUpdateAudio: (next: AudioSettings) => void;
  onToggleMute: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentScreen,
  onNavigate,
  audioSettings,
  onUpdateAudio,
  onToggleMute,
}) => {
  const [audioMenuOpen, setAudioMenuOpen] = useState(false);

  const navItems: { id: ScreenView; label: string }[] = [
    { id: 'menu', label: 'Beranda' },
    { id: 'map', label: 'Peta Kerajaan' },
    { id: 'materi', label: 'Materi' },
    { id: 'evaluasi', label: 'Evaluasi' },
    { id: 'statistik', label: 'Statistik' },
  ];

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 py-3.5">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            audioEngine.playSfx('click');
            onNavigate('menu');
          }}
          className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer hover:text-purple-700 transition-colors"
        >
          PYTHAGORA
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600">
          {navItems.map((item) => {
            const active = currentScreen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  audioEngine.playSfx('click');
                  onNavigate(item.id);
                }}
                className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                  active
                    ? 'text-purple-700 border-b-2 border-purple-700'
                    : 'hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action (Audio Control Popover trigger) */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => {
              audioEngine.unlockAndResume();
              setAudioMenuOpen((v) => !v);
            }}
            aria-label="Pengaturan Cepat Musik & Efek Suara"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {audioSettings.muted || !audioSettings.musicEnabled ? (
              <VolumeX className="h-4 w-4 text-slate-500" />
            ) : (
              <Volume2 className="h-4 w-4 text-emerald-600" />
            )}
            <span>{audioSettings.muted ? 'Suara Mati' : 'Kontrol Audio'}</span>
            <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
          </button>

          {audioMenuOpen && (
            <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl z-50 space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-900">Kontrol Musik & SFX</span>
                <button
                  type="button"
                  onClick={onToggleMute}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                    audioSettings.muted
                      ? 'bg-rose-100 text-rose-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {audioSettings.muted ? 'Nyalakan Semua' : 'Bisukan Semua'}
                </button>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px] font-bold text-slate-700">
                  <label htmlFor="topbar-music-vol">Volume Musik Latar</label>
                  <span className="tabular-nums text-sky-700">
                    {Math.round(audioSettings.musicVolume * 100)}%
                  </span>
                </div>
                <input
                  id="topbar-music-vol"
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(audioSettings.musicVolume * 100)}
                  onChange={(e) => {
                    audioEngine.unlockAndResume();
                    onUpdateAudio({
                      ...audioSettings,
                      muted: false,
                      musicEnabled: true,
                      musicVolume: Number(e.target.value) / 100,
                    });
                  }}
                  className="w-full accent-sky-600 cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px] font-bold text-slate-700">
                  <label htmlFor="topbar-sfx-vol">Volume Efek Suara</label>
                  <span className="tabular-nums text-purple-700">
                    {Math.round(audioSettings.sfxVolume * 100)}%
                  </span>
                </div>
                <input
                  id="topbar-sfx-vol"
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(audioSettings.sfxVolume * 100)}
                  onChange={(e) => {
                    audioEngine.unlockAndResume();
                    onUpdateAudio({
                      ...audioSettings,
                      muted: false,
                      sfxEnabled: true,
                      sfxVolume: Number(e.target.value) / 100,
                    });
                  }}
                  className="w-full accent-purple-600 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('crystal');
                  }}
                  className="text-[11px] font-bold text-purple-700 hover:underline cursor-pointer"
                >
                  Tes Efek Suara
                </button>
                <button
                  type="button"
                  onClick={() => setAudioMenuOpen(false)}
                  className="text-[11px] font-bold text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile compact secondary nav */}
      <div className="flex md:hidden items-center justify-between gap-2 overflow-x-auto border-t border-slate-100 px-4 py-2 text-xs font-semibold text-slate-600">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              audioEngine.playSfx('click');
              onNavigate(item.id);
            }}
            className={`whitespace-nowrap shrink-0 px-2 py-1 rounded-md cursor-pointer ${
              currentScreen === item.id ? 'bg-purple-50 text-purple-700' : ''
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </header>
  );
};
