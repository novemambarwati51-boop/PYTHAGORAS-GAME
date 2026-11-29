import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { AudioSettings, ScreenView } from '../types/game';
import { audioEngine } from '../utils/audioEngine';

interface TopBarProps {
  currentScreen: ScreenView;
  onNavigate: (screen: ScreenView) => void;
  audioSettings: AudioSettings;
  onToggleMute: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentScreen,
  onNavigate,
  audioSettings,
  onToggleMute,
}) => {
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

        {/* Zone 3: 1 primary action (Mute/Unmute music & sound) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={audioSettings.muted ? 'Aktifkan Suara' : 'Bisukan Suara'}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {audioSettings.muted || !audioSettings.musicEnabled ? (
              <VolumeX className="h-4 w-4 text-slate-500" />
            ) : (
              <Volume2 className="h-4 w-4 text-emerald-600" />
            )}
            <span>{audioSettings.muted ? 'Suara Mati' : 'Musik & Suara'}</span>
          </button>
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
