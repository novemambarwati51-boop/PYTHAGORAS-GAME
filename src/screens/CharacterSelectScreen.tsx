import React, { useState } from 'react';
import { ArrowRight, Check, Sparkles, User } from 'lucide-react';
import { HERO_PROFILES, HeroId } from '../types/game';
import { audioEngine } from '../utils/audioEngine';

interface CharacterSelectScreenProps {
  initialName: string;
  initialHeroId: HeroId;
  onConfirm: (name: string, heroId: HeroId) => void;
  onBack: () => void;
}

export const CharacterSelectScreen: React.FC<CharacterSelectScreenProps> = ({
  initialName,
  initialHeroId,
  onConfirm,
  onBack,
}) => {
  const [selectedHero, setSelectedHero] = useState<HeroId>(initialHeroId);
  const [name, setName] = useState<string>(initialName);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const hero = HERO_PROFILES[selectedHero];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = name.trim();
    if (clean.length < 2) {
      audioEngine.playSfx('wrong');
      setErrorMsg('Masukkan nama petualang minimal 2 huruf terlebih dahulu.');
      return;
    }
    audioEngine.playSfx('unlock');
    onConfirm(clean, selectedHero);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-purple-700">Persiapan Petualang</p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            Pilih Karakter & Masukkan Namamu
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            audioEngine.playSfx('click');
            onBack();
          }}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
        >
          Kembali ke Beranda
        </button>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Pilihan 2 Karakter */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {(['arka', 'luna'] as HeroId[]).map((id) => {
            const item = HERO_PROFILES[id];
            const active = selectedHero === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  audioEngine.playSfx('click');
                  setSelectedHero(id);
                }}
                className={`relative flex flex-col overflow-hidden rounded-2xl border-2 text-left transition-all cursor-pointer ${
                  active
                    ? 'border-purple-600 bg-white shadow-md ring-2 ring-purple-200'
                    : 'border-slate-200 bg-white/80 hover:border-sky-300'
                }`}
              >
                <div className="aspect-square w-full overflow-hidden bg-slate-100">
                  <img
                    src={item.image}
                    alt={`${item.name} - ${item.role}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-lg font-extrabold text-slate-900">{item.name}</h2>
                    {active && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-purple-700">
                        <Check className="h-4 w-4" />
                        <span>Dipilih</span>
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-bold text-sky-700">{item.role}</p>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Panel Preview & Input Nama */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
            <img
              src={hero.image}
              alt={hero.name}
              referrerPolicy="no-referrer"
              className="h-20 w-20 rounded-2xl object-cover border-2 border-amber-400 shrink-0"
            />
            <div>
              <p className="text-xs font-bold text-slate-500">Karakter Terpilih</p>
              <h3 className="text-xl font-extrabold text-slate-900">
                {hero.name} · {hero.role}
              </h3>
              <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1 mt-1">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{hero.specialty}</span>
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="hero-player-name" className="block text-sm font-bold text-slate-800">
              Nama Petualang (akan tampil di Statistik & Sertifikat)
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                id="hero-player-name"
                type="text"
                maxLength={28}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setErrorMsg('');
                }}
                placeholder="Tulis nama kamu di sini..."
                className="w-full rounded-xl border-2 border-slate-300 bg-slate-50 pl-10 pr-4 py-3 text-sm font-semibold text-slate-900 focus:border-purple-600 focus:bg-white focus:outline-none"
              />
            </div>
            {errorMsg && <p className="text-xs font-semibold text-rose-600">{errorMsg}</p>}
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-extrabold text-white hover:bg-emerald-700 transition-colors cursor-pointer"
          >
            <span>Lanjutkan Permainan</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
};
