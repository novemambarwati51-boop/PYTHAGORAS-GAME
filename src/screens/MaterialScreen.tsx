import React, { useState } from 'react';
import { ArrowRight, BookOpen, Calculator, CheckCircle2, Compass, Lightbulb, Play } from 'lucide-react';
import { NPC_IMAGES, ScreenView } from '../types/game';
import { audioEngine } from '../utils/audioEngine';

interface MaterialScreenProps {
  onNavigate: (screen: ScreenView) => void;
}

export const MaterialScreen: React.FC<MaterialScreenProps> = ({ onNavigate }) => {
  const [simMode, setSimMode] = useState<'find_c' | 'find_b'>('find_c');
  const [sideA, setSideA] = useState<number>(3);
  const [sideB, setSideB] = useState<number>(4);
  const [targetC, setTargetC] = useState<number>(13);
  const [activeStep, setActiveStep] = useState<1 | 2 | 3>(3);
  const [showSquares, setShowSquares] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'konsep' | 'rumus' | 'contoh' | 'penerapan'>('konsep');

  // Hitungan dinamis tergantung mode belajar (cari c vs cari b)
  const effectiveC = simMode === 'find_c' ? Math.sqrt(sideA * sideA + sideB * sideB) : Math.max(sideA + 1, targetC);
  const effectiveB =
    simMode === 'find_c'
      ? sideB
      : Math.sqrt(Math.max(1, effectiveC * effectiveC - sideA * sideA));

  const cSquared = Math.round(effectiveC * effectiveC);
  const aSquared = sideA * sideA;
  const bSquared = Math.round(effectiveB * effectiveB);

  const fmt = (n: number) => (Number.isInteger(n) ? n.toString() : n.toFixed(2));

  // Skala SVG untuk simulator segitiga interaktif
  const scale = 10;
  const maxDraw = 148;
  const factor = Math.min(scale, maxDraw / Math.max(sideA, effectiveB, 1));
  const pxA = Math.max(40, Math.round(sideA * factor));
  const pxB = Math.max(40, Math.round(effectiveB * factor));

  const x0 = 132;
  const y0 = 205;
  const x1 = x0 + pxA;
  const y1 = y0;
  const x2 = x0;
  const y2 = y0 - pxB;

  const presets =
    simMode === 'find_c'
      ? [
          { a: 3, b: 4, c: 5, label: 'Tripel 3 - 4 - 5' },
          { a: 5, b: 12, c: 13, label: 'Tripel 5 - 12 - 13' },
          { a: 6, b: 8, c: 10, label: 'Tripel 6 - 8 - 10' },
          { a: 8, b: 15, c: 17, label: 'Tripel 8 - 15 - 17' },
        ]
      : [
          { a: 5, b: 12, c: 13, label: 'c=13, a=5 → b=12' },
          { a: 6, b: 8, c: 10, label: 'c=10, a=6 → b=8' },
          { a: 9, b: 12, c: 15, label: 'c=15, a=9 → b=12' },
          { a: 7, b: 24, c: 25, label: 'c=25, a=7 → b=24' },
        ];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-emerald-700">Akademi Professor Pythagoras · SMP Kelas VIII</p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            Materi Lengkap & Lab Interaktif Teorema Pythagoras
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            audioEngine.playSfx('click');
            onNavigate('map');
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-purple-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-purple-800 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Play className="h-4 w-4" />
          <span>Latihan di Petualangan</span>
        </button>
      </div>

      {/* Interactive Triangle & Step-by-Step Reasoning Lab */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Lab Segitiga Siku-Siku & Penjelasan Bertahap
            </h2>
            <p className="text-xs text-slate-600">
              Pilih tujuan perhitungan, ubah panjang sisi, dan ikuti langkah 1 sampai 3 untuk memahami alasan setiap rumus.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('click');
                  setSimMode('find_c');
                }}
                className={`px-3 py-1.5 text-xs font-bold rounded-md cursor-pointer ${
                  simMode === 'find_c' ? 'bg-white text-purple-800 shadow-sm' : 'text-slate-600'
                }`}
              >
                Cari Sisi Miring (c)
              </button>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('click');
                  setSimMode('find_b');
                }}
                className={`px-3 py-1.5 text-xs font-bold rounded-md cursor-pointer ${
                  simMode === 'find_b' ? 'bg-white text-sky-800 shadow-sm' : 'text-slate-600'
                }`}
              >
                Cari Sisi Tegak (b)
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('click');
                setShowSquares((s) => !s);
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                showSquares
                  ? 'border-purple-300 bg-purple-50 text-purple-800'
                  : 'border-slate-200 bg-slate-50 text-slate-700'
              }`}
            >
              {showSquares ? 'Sembunyikan Persegi Luas' : 'Tampilkan Persegi Luas'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Zone: Live Interactive SVG Stage */}
          <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <svg
              viewBox="0 0 380 280"
              className="w-full max-w-[430px] mx-auto h-auto"
              role="img"
              aria-label="Simulator interaktif Teorema Pythagoras"
            >
              {showSquares && (
                <g opacity="0.9">
                  <rect
                    x={x0}
                    y={y0}
                    width={pxA}
                    height={Math.min(66, pxA)}
                    fill="#D1FAE5"
                    stroke="#10B981"
                    strokeWidth="1.5"
                  />
                  <text
                    x={x0 + pxA / 2}
                    y={y0 + Math.min(66, pxA) / 2 + 4}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill="#065F46"
                  >
                    a² = {aSquared}
                  </text>

                  <rect
                    x={x0 - Math.min(66, pxB)}
                    y={y2}
                    width={Math.min(66, pxB)}
                    height={pxB}
                    fill="#E0F2FE"
                    stroke="#0EA5E9"
                    strokeWidth="1.5"
                  />
                  <text
                    x={x0 - Math.min(66, pxB) / 2}
                    y={y2 + pxB / 2 + 4}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill="#075985"
                  >
                    b² = {bSquared}
                  </text>
                </g>
              )}

              <polygon
                points={`${x0},${y0} ${x1},${y1} ${x2},${y2}`}
                fill="#F3E8FF"
                fillOpacity="0.82"
              />
              <polyline
                points={`${x0},${y0 - 15} ${x0 + 15},${y0 - 15} ${x0 + 15},${y0}`}
                fill="none"
                stroke="#0F172A"
                strokeWidth="2.2"
              />
              <text x={x0 + 21} y={y0 - 5} fontSize="10" fontWeight="700" fill="#475569">
                90°
              </text>

              {/* Sisi a */}
              <line x1={x0} y1={y0} x2={x1} y2={y1} stroke="#059669" strokeWidth="4.5" strokeLinecap="round" />
              {/* Sisi b */}
              <line
                x1={x0}
                y1={y0}
                x2={x2}
                y2={y2}
                stroke={simMode === 'find_b' ? '#F59E0B' : '#0284C7'}
                strokeWidth={simMode === 'find_b' ? '5.5' : '4.5'}
                strokeDasharray={simMode === 'find_b' && activeStep < 3 ? '6 4' : undefined}
                strokeLinecap="round"
              />
              {/* Sisi c (Hipotenusa) */}
              <line
                x1={x2}
                y1={y2}
                x2={x1}
                y2={y1}
                stroke={simMode === 'find_c' ? '#F59E0B' : '#7C3AED'}
                strokeWidth={simMode === 'find_c' ? '5.5' : '5'}
                strokeDasharray={simMode === 'find_c' && activeStep < 3 ? '6 4' : undefined}
                strokeLinecap="round"
              />

              <text x={(x0 + x1) / 2} y={y0 - 8} textAnchor="middle" fontSize="12" fontWeight="800" fill="#065F46">
                a = {sideA}
              </text>
              <text x={x0 + 20} y={(y0 + y2) / 2} fontSize="12" fontWeight="800" fill={simMode === 'find_b' ? '#B45309' : '#0369A1'}>
                b = {simMode === 'find_b' && activeStep < 3 ? '?' : fmt(effectiveB)}
              </text>
              <text
                x={(x1 + x2) / 2 + 16}
                y={(y1 + y2) / 2 - 8}
                fontSize="13"
                fontWeight="800"
                fill={simMode === 'find_c' ? '#B45309' : '#5B21B6'}
              >
                c = {simMode === 'find_c' && activeStep < 3 ? '?' : fmt(effectiveC)}
              </text>
            </svg>

            <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] font-semibold text-slate-600">
              <span className="text-emerald-700">a = Alas</span>
              <span>·</span>
              <span className="text-sky-700">b = Tegak</span>
              <span>·</span>
              <span className="text-purple-700">c = Hipotenusa (di depan 90°)</span>
            </div>
          </div>

          {/* Right Zone: Sliders + Step-by-Step Interactive Explanation */}
          <div className="lg:col-span-6 space-y-4">
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div>
                <div className="flex items-center justify-between text-sm font-bold text-slate-800 mb-1">
                  <label htmlFor="slider-a">Sisi Alas (a)</label>
                  <span className="font-math text-emerald-700 tabular-nums">{sideA} satuan</span>
                </div>
                <input
                  id="slider-a"
                  type="range"
                  min={2}
                  max={14}
                  value={sideA}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setSideA(val);
                    if (targetC <= val) setTargetC(val + 2);
                  }}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>

              {simMode === 'find_c' ? (
                <div>
                  <div className="flex items-center justify-between text-sm font-bold text-slate-800 mb-1">
                    <label htmlFor="slider-b">Sisi Tegak (b)</label>
                    <span className="font-math text-sky-700 tabular-nums">{sideB} satuan</span>
                  </div>
                  <input
                    id="slider-b"
                    type="range"
                    min={2}
                    max={15}
                    value={sideB}
                    onChange={(e) => setSideB(Number(e.target.value))}
                    className="w-full accent-sky-600 cursor-pointer"
                  />
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between text-sm font-bold text-slate-800 mb-1">
                    <label htmlFor="slider-c">Sisi Miring / Hipotenusa (c)</label>
                    <span className="font-math text-purple-700 tabular-nums">{effectiveC} satuan</span>
                  </div>
                  <input
                    id="slider-c"
                    type="range"
                    min={sideA + 1}
                    max={25}
                    value={effectiveC}
                    onChange={(e) => setTargetC(Number(e.target.value))}
                    className="w-full accent-purple-600 cursor-pointer"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 pt-1">
                {presets.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => {
                      audioEngine.playSfx('click');
                      setSideA(p.a);
                      setSideB(p.b);
                      setTargetC(p.c);
                    }}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-purple-50 hover:border-purple-300 hover:text-purple-800 transition-colors cursor-pointer"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive Stepper: Langkah 1 -> 2 -> 3 */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-slate-700">Penjelasan Bertahap (Klik tiap langkah):</p>
                <div className="flex gap-1">
                  {[1, 2, 3].map((step) => (
                    <button
                      key={step}
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('click');
                        setActiveStep(step as 1 | 2 | 3);
                      }}
                      className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                        activeStep === step
                          ? 'bg-purple-700 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      Langkah {step}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-purple-200 bg-purple-50/75 p-4 space-y-2.5 text-sm text-slate-800">
                <div className="rounded-lg bg-white border border-purple-100 p-3">
                  <p className="text-xs font-extrabold text-emerald-700">
                    Langkah 1 · Kenali Sudut 90° & Posisi Sisi
                  </p>
                  <p className="text-xs sm:text-sm mt-1">
                    {simMode === 'find_c'
                      ? `Diketahui sisi alas a = ${sideA} dan sisi tegak b = ${sideB} mengapit sudut 90°. Yang dicari adalah sisi miring (c) tepat di depan sudut 90°.`
                      : `Diketahui hipotenusa c = ${fmt(effectiveC)} (sisi terpanjang di depan sudut 90°) dan alas a = ${sideA}. Yang dicari adalah sisi tegak b.`}
                  </p>
                </div>

                {activeStep >= 2 && (
                  <div className="rounded-lg bg-white border border-purple-100 p-3">
                    <p className="text-xs font-extrabold text-purple-700">
                      Langkah 2 · Alasan Pemilihan Rumus
                    </p>
                    <p className="text-xs sm:text-sm mt-1">
                      {simMode === 'find_c'
                        ? `Karena c adalah sisi terpanjang, luas persegi pada c sama dengan jumlah luas persegi a dan b: c² = a² + b² = ${sideA}² + ${sideB}² = ${aSquared} + ${bSquared} = ${cSquared}.`
                        : `Karena b adalah sisi siku-siku (lebih pendek dari c), kita kurangkan luas persegi c² dengan a²: b² = c² - a² = ${fmt(effectiveC)}² - ${sideA}² = ${cSquared} - ${aSquared} = ${bSquared}.`}
                    </p>
                  </div>
                )}

                {activeStep >= 3 && (
                  <div className="rounded-lg bg-white border border-emerald-200 p-3">
                    <p className="text-xs font-extrabold text-sky-700">
                      Langkah 3 · Tarik Akar Kuadrat & Cek Kebenaran
                    </p>
                    <p className="font-math text-sm font-bold text-purple-900 mt-1">
                      {simMode === 'find_c'
                        ? `c = √${cSquared} = ${fmt(effectiveC)} satuan`
                        : `b = √${bSquared} = ${fmt(effectiveB)} satuan`}
                    </p>
                    <p className="text-xs text-slate-600 mt-1">
                      Masuk akal! Terbukti sisi miring c ({fmt(effectiveC)}) selalu lebih panjang dari sisi a ({sideA}) dan b ({fmt(effectiveB)}).
                    </p>
                  </div>
                )}

                {activeStep < 3 && (
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playSfx('click');
                      setActiveStep((s) => Math.min(3, s + 1) as 1 | 2 | 3);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-700 hover:underline cursor-pointer"
                  >
                    <span>Lanjut ke Langkah {activeStep + 1}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs Materi Terstruktur */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-200/70 rounded-xl w-fit">
        {[
          { id: 'konsep', label: '1. Konsep & Hipotenusa' },
          { id: 'rumus', label: '2. Rumus Pythagoras' },
          { id: 'contoh', label: '3. Contoh Soal' },
          { id: 'penerapan', label: '4. Penerapan Nyata' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              audioEngine.playSfx('click');
              setActiveTab(tab.id as typeof activeTab);
            }}
            className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-white text-purple-800 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Konten Tab Aktif */}
      {activeTab === 'konsep' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-emerald-600" />
              <span>Pengertian Teorema Pythagoras</span>
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">
              Teorema Pythagoras adalah aturan geometri pada <strong>segitiga siku-siku</strong> yang
              menyatakan bahwa <em>kuadrat panjang sisi miring sama dengan jumlah kuadrat panjang
              kedua sisi siku-sikunya</em>.
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">
              Segitiga siku-siku memiliki tepat satu sudut sebesar <strong>90°</strong> (tegak lurus),
              yang dibentuk oleh sisi alas (<strong>a</strong>) dan sisi tegak (<strong>b</strong>).
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Compass className="h-5 w-5 text-purple-600" />
              <span>Mengidentifikasi Sisi Miring (Hipotenusa)</span>
            </h3>
            <ul className="space-y-2 text-sm text-slate-700">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-purple-600 shrink-0 mt-0.5" />
                <span>
                  <strong>c merupakan sisi miring (hipotenusa)</strong> yang selalu terletak tepat di
                  depan/seberang sudut siku-siku (90°).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-purple-600 shrink-0 mt-0.5" />
                <span>
                  Hipotenusa <strong>c</strong> selalu menjadi sisi yang paling panjang pada segitiga siku-siku.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-purple-600 shrink-0 mt-0.5" />
                <span>
                  Dua sisi lain yang mengapit sudut 90° disebut sisi siku-siku (<strong>a</strong> dan <strong>b</strong>).
                </span>
              </li>
            </ul>
          </div>
        </div>
      )}

      {activeTab === 'rumus' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="flex items-center gap-3">
            <Calculator className="h-6 w-6 text-purple-700" />
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">Empat Rumus Utama Pythagoras</h3>
              <p className="text-xs text-slate-600">
                Ingat: c adalah sisi miring (hipotenusa), sedangkan a dan b adalah sisi siku-siku.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-purple-200 bg-purple-50 p-4 space-y-1">
              <p className="text-xs font-bold text-purple-700">Persamaan Dasar</p>
              <p className="font-math text-xl font-bold text-slate-900">c² = a² + b²</p>
              <p className="text-xs text-slate-600">Hubungan kuadrat ketiga sisi segitiga siku-siku.</p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-1">
              <p className="text-xs font-bold text-emerald-700">Mencari Sisi Miring (c)</p>
              <p className="font-math text-xl font-bold text-slate-900">c = √(a² + b²)</p>
              <p className="text-xs text-slate-600">Dijumlahkan karena c adalah sisi terpanjang.</p>
            </div>
            <div className="rounded-xl border border-sky-200 bg-sky-50 p-4 space-y-1">
              <p className="text-xs font-bold text-sky-700">Mencari Sisi Alas (a)</p>
              <p className="font-math text-xl font-bold text-slate-900">a = √(c² - b²)</p>
              <p className="text-xs text-slate-600">Kuadrat sisi miring dikurangi kuadrat sisi tegak.</p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-1">
              <p className="text-xs font-bold text-amber-800">Mencari Sisi Tegak (b)</p>
              <p className="font-math text-xl font-bold text-slate-900">b = √(c² - a²)</p>
              <p className="text-xs text-slate-600">Kuadrat sisi miring dikurangi kuadrat sisi alas.</p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'contoh' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <p className="text-xs font-bold text-emerald-700">Contoh 1 · Menghitung Sisi Miring</p>
            <h3 className="text-base font-extrabold text-slate-900">
              Sebuah segitiga siku-siku memiliki alas 6 cm dan tinggi 8 cm. Berapa panjang sisi miringnya?
            </h3>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 font-math text-sm space-y-1 text-slate-800">
              <p>Diketahui: a = 6 cm, b = 8 cm</p>
              <p>c = √(a² + b²)</p>
              <p>c = √(6² + 8²) = √(36 + 64) = √100</p>
              <p className="text-emerald-700 font-bold">c = 10 cm</p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <p className="text-xs font-bold text-sky-700">Contoh 2 · Menghitung Sisi Siku-Siku</p>
            <h3 className="text-base font-extrabold text-slate-900">
              Tangga sepanjang 13 m bersandar pada tembok. Jarak kaki tangga ke tembok 5 m. Berapa tinggi tembok yang dicapai?
            </h3>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 font-math text-sm space-y-1 text-slate-800">
              <p>Diketahui: c = 13 m (tangga), a = 5 m</p>
              <p>b = √(c² - a²)</p>
              <p>b = √(13² - 5²) = √(169 - 25) = √144</p>
              <p className="text-sky-700 font-bold">b = 12 meter</p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'penerapan' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              title: 'Tangga & Konstruksi Bangunan',
              desc: 'Menentukan panjang tangga atau kemiringan atap rumah serta memastikan sudut dinding bangunan tepat 90°.',
            },
            {
              title: 'Navigasi Kapal & Kompas',
              desc: 'Menghitung jarak terpendek antara titik keberangkatan dan tujuan saat bergerak ke arah Timur-Utara atau Selatan-Barat.',
            },
            {
              title: 'Menara, Jembatan & Layang-layang',
              desc: 'Menghitung panjang kawat penopang menara, kabel jembatan gantung, hingga ketinggian layang-layang dari panjang benang.',
            },
          ].map((item, idx) => (
            <div key={idx} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2">
              <Lightbulb className="h-5 w-5 text-amber-500" />
              <h3 className="text-base font-extrabold text-slate-900">{item.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      )}

      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 flex items-center gap-4">
        <img
          src={NPC_IMAGES.professor}
          alt="Professor Pythagoras"
          referrerPolicy="no-referrer"
          className="h-14 w-14 rounded-xl object-cover border border-amber-300 shrink-0 animate-hero-breathe"
        />
        <p className="text-sm text-amber-950">
          <strong>Catatan Professor Pythagoras:</strong> Hafalkan Tripel Pythagoras dasar seperti{' '}
          <span className="font-math font-bold">(3, 4, 5)</span>,{' '}
          <span className="font-math font-bold">(5, 12, 13)</span>,{' '}
          <span className="font-math font-bold">(8, 15, 17)</span>, dan{' '}
          <span className="font-math font-bold">(7, 24, 25)</span> beserta kelipatannya agar berhitung semakin cepat!
        </p>
      </div>
    </div>
  );
};
