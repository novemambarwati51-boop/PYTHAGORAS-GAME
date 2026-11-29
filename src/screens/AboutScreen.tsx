import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { HERO_PROFILES, NPC_IMAGES, ScreenView } from '../types/game';
import { audioEngine } from '../utils/audioEngine';

interface AboutScreenProps {
  onNavigate: (screen: ScreenView) => void;
}

export const AboutScreen: React.FC<AboutScreenProps> = ({ onNavigate }) => {
  const competencies = [
    'Mengenal ciri-ciri dan sudut pada segitiga siku-siku.',
    'Mengidentifikasi sisi miring (hipotenusa) yang berada di depan sudut 90°.',
    'Memahami konsep dan rumus Teorema Pythagoras (c² = a² + b²).',
    'Menghitung panjang sisi miring segitiga siku-siku.',
    'Menghitung panjang salah satu sisi siku-siku (a atau b).',
    'Menyelesaikan masalah kontekstual kehidupan sehari-hari menggunakan Teorema Pythagoras.',
  ];

  const characters = [
    {
      name: HERO_PROFILES.arka.name,
      role: HERO_PROFILES.arka.role,
      img: HERO_PROFILES.arka.image,
      desc: HERO_PROFILES.arka.description,
    },
    {
      name: HERO_PROFILES.luna.name,
      role: HERO_PROFILES.luna.role,
      img: HERO_PROFILES.luna.image,
      desc: HERO_PROFILES.luna.description,
    },
    {
      name: 'Professor Pythagoras',
      role: 'Pembimbing Akademi Kerajaan',
      img: NPC_IMAGES.professor,
      desc: 'Guru bijaksana yang memberikan materi, petunjuk konsep, serta pembahasan langkah demi langkah di setiap tantangan.',
    },
    {
      name: 'Shadow Math',
      role: 'Penyihir Jahat (Boss Akhir)',
      img: NPC_IMAGES.shadowMath,
      desc: 'Penyihir kegelapan yang mencuri tiga kristal keseimbangan Kerajaan Pythagora. Hanya dapat dikalahkan dengan ketepatan perhitungan Pythagoras.',
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-indigo-700">Profil Media Pembelajaran</p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            Tentang PYTHAGORA: THE LOST KINGDOM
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

      {/* Ringkasan Tujuan & Bank Soal */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900">
          Tujuan & Kompetensi Pembelajaran (SMP Kelas VIII)
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Game RPG edukasi ini dirancang khusus untuk membantu siswa SMP Kelas VIII menguasai materi
          Teorema Pythagoras secara menyenangkan melalui eksplorasi dunia fantasi, simulasi visual,
          bank soal 30+ tantangan berjenjang (Mudah, Sedang, Sulit), serta evaluasi Pre-Test dan Post-Test.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
          {competencies.map((c, idx) => (
            <div key={idx} className="flex items-start gap-2 text-sm text-slate-700">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{c}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Tokoh Dunia Pythagora */}
      <div className="space-y-3">
        <h2 className="text-lg font-extrabold text-slate-900">Tokoh Kerajaan Pythagora</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {characters.map((ch) => (
            <div
              key={ch.name}
              className="rounded-2xl border border-slate-200 bg-white p-4 flex items-center gap-4"
            >
              <img
                src={ch.img}
                alt={ch.name}
                referrerPolicy="no-referrer"
                className="h-20 w-20 rounded-2xl object-cover border border-slate-200 shrink-0"
              />
              <div>
                <p className="text-xs font-bold text-purple-700">{ch.role}</p>
                <h3 className="text-base font-extrabold text-slate-900">{ch.name}</h3>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">{ch.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
