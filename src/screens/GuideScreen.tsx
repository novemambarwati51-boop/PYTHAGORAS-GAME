import React from 'react';
import { BookOpen, Compass, Heart, Play, Sparkles, Swords, Users } from 'lucide-react';
import { NPC_IMAGES, ScreenView } from '../types/game';
import { audioEngine } from '../utils/audioEngine';

interface GuideScreenProps {
  onNavigate: (screen: ScreenView) => void;
}

export const GuideScreen: React.FC<GuideScreenProps> = ({ onNavigate }) => {
  const steps = [
    {
      icon: Play,
      title: '1. Pilih Karakter & Mulai Petualangan',
      desc: 'Pilih Arka (Penyihir Muda) atau Luna (Ksatria Geometri), masukkan namamu, lalu buka Peta Kerajaan.',
    },
    {
      icon: BookOpen,
      title: '2. Pelajari Materi & Ikuti Pre-Test',
      desc: 'Buka halaman Materi untuk mencoba simulator segitiga interaktif, lalu uji pemahaman awalmu di halaman Evaluasi.',
    },
    {
      icon: Swords,
      title: '3. Taklukkan 3 Level & Rebut Kristal',
      desc: 'Selesaikan Level 1 (Forest of Triangles), Level 2 (Mountain of Numbers), dan kalahkan Shadow Math di Level 3 untuk mengumpulkan 3 kristal ajaib.',
    },
    {
      icon: Heart,
      title: '4. Sistem Nyawa, Petunjuk & XP',
      desc: 'Setiap jawaban benar memberi +100 XP dan +50 Koin. Jika jawaban kurang tepat, kamu bisa meminta petunjuk Professor Pythagoras dan mencoba lagi.',
    },
    {
      icon: Users,
      title: '5. Mode Multiplayer Lokal (2–4 Pemain)',
      desc: 'Buat room dengan kode unik dan bermain bergantian bersama teman di satu perangkat atau tantang Bot AI dengan soal yang sama.',
    },
    {
      icon: Compass,
      title: '6. Post-Test & Sertifikat Kelulusan',
      desc: 'Setelah menang melawan Shadow Math, kerjakan Post-Test dan cetak Sertifikat Kelulusan Petualang bertitel MASTER PYTHAGORA!',
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-sky-700">Panduan Bermain</p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            Petunjuk Petualangan Kerajaan Pythagora
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            audioEngine.playSfx('click');
            onNavigate('menu');
          }}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          Kembali ke Beranda
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {steps.map((s, idx) => {
          const Icon = s.icon;
          return (
            <div key={idx} className="rounded-2xl border border-slate-200 bg-white p-5 flex gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-slate-900">{s.title}</h2>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">{s.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-purple-200 bg-purple-50 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img
            src={NPC_IMAGES.professor}
            alt="Professor Pythagoras"
            referrerPolicy="no-referrer"
            className="h-16 w-16 rounded-2xl object-cover border border-purple-300 shrink-0"
          />
          <p className="text-sm text-purple-950">
            <strong>Siap berpetualang?</strong> Semua progres dan nilai evaluasimu otomatis tersimpan
            di perangkat ini.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            audioEngine.playSfx('click');
            onNavigate('character');
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-purple-700 px-5 py-3 text-xs font-extrabold text-white hover:bg-purple-800 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Sparkles className="h-4 w-4" />
          <span>Mulai Pilih Karakter</span>
        </button>
      </div>
    </div>
  );
};
