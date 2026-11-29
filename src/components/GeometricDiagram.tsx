import React, { useState } from 'react';
import { QuestionDiagram } from '../types/game';

interface GeometricDiagramProps {
  diagram: QuestionDiagram;
  interactiveSideSelect?: boolean;
  selectedSide?: string | null;
  onSelectSide?: (sideId: 'a' | 'b' | 'c') => void;
  disabled?: boolean;
}

export const GeometricDiagram: React.FC<GeometricDiagramProps> = ({
  diagram,
  interactiveSideSelect = false,
  selectedSide = null,
  onSelectSide,
  disabled = false,
}) => {
  const [showVariableGuide, setShowVariableGuide] = useState(true);
  const {
    kind,
    aLabel,
    bLabel,
    cLabel,
    aVal,
    bVal,
    cVal,
    highlightTarget = 'none',
    contextCaption,
  } = diagram;

  // Hitung proporsi segitiga siku-siku yang dinamis sesuai ukuran soal (aVal, bVal, cVal)
  const inferredA = aVal ?? (cVal && bVal ? Math.sqrt(Math.max(4, cVal * cVal - bVal * bVal)) : 8);
  const inferredB = bVal ?? (cVal && aVal ? Math.sqrt(Math.max(4, cVal * cVal - aVal * aVal)) : 6);

  const maxSide = Math.max(inferredA, inferredB, 1);
  const scaleFactor = 128 / maxSide;
  const drawW = Math.max(82, Math.min(198, Math.round(inferredA * scaleFactor * 1.15)));
  const drawH = Math.max(72, Math.min(132, Math.round(inferredB * scaleFactor)));

  const x0 = 92;
  const y0 = 176;
  const x1 = x0 + drawW;
  const y1 = y0;
  const x2 = x0;
  const y2 = y0 - drawH;

  const formatSideText = (varName: 'a' | 'b' | 'c', raw: string) => {
    if (!showVariableGuide) return raw;
    if (raw.toLowerCase().startsWith(`${varName} ` ) || raw.toLowerCase().startsWith(`${varName}=`) || raw.toLowerCase().includes(`sisi ${varName}`)) {
      return raw;
    }
    return `${varName}: ${raw}`;
  };

  const sideColor = (side: 'a' | 'b' | 'c') => {
    if (interactiveSideSelect && selectedSide === side) return '#7C3AED';
    if (highlightTarget === side) return '#F59E0B';
    if (side === 'c') return '#7C3AED';
    if (side === 'b') return '#0EA5E9';
    return '#10B981';
  };

  const renderContextArt = () => {
    if (kind === 'bridge') {
      return (
        <g opacity="0.9">
          <path d="M0 184 Q90 172 180 184 T380 184 L380 230 L0 230 Z" fill="#BAE6FD" />
          <path d="M0 198 Q90 190 180 198 T380 198 L380 230 L0 230 Z" fill="#38BDF8" opacity="0.45" />
          <rect x="44" y={y2} width="46" height={y0 - y2 + 10} rx="6" fill="#D97706" opacity="0.18" />
          <rect x={x1 - 10} y="172" width="60" height="22" rx="4" fill="#059669" opacity="0.22" />
        </g>
      );
    }
    if (kind === 'ladder' || kind === 'tower') {
      return (
        <g>
          <rect x="48" y={Math.max(24, y2 - 10)} width="42" height={y0 - Math.max(24, y2 - 10)} rx="4" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="48" y1={y2 + 25} x2="90" y2={y2 + 25} stroke="#CBD5E1" strokeWidth="1.5" />
          <line x1="48" y1={y2 + 55} x2="90" y2={y2 + 55} stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="34" y={y0} width="312" height="12" rx="6" fill="#CBD5E1" opacity="0.55" />
        </g>
      );
    }
    if (kind === 'compass') {
      return (
        <g>
          <circle cx="332" cy="44" r="24" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          <path d="M332 24 L336 40 L332 36 L328 40 Z" fill="#EF4444" />
          <text x="332" y="17" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">U</text>
          <text x="362" y="48" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">T</text>
          <line x1="314" y1="44" x2="350" y2="44" stroke="#94A3B8" strokeWidth="1.2" />
          <line x1="332" y1="26" x2="332" y2="62" stroke="#94A3B8" strokeWidth="1.2" />
        </g>
      );
    }
    if (kind === 'kite') {
      return (
        <g>
          <polygon points={`${x2},${y2 - 18} ${x2 + 16},${y2} ${x2},${y2 + 22} ${x2 - 16},${y2}`} fill="#F59E0B" stroke="#B45309" strokeWidth="2" />
          <rect x="34" y={y0} width="312" height="10" rx="5" fill="#A7F3D0" opacity="0.65" />
        </g>
      );
    }
    if (kind === 'ship') {
      return (
        <g>
          <path d="M0 180 Q60 170 120 180 T240 180 T380 180 L380 230 L0 230 Z" fill="#E0F2FE" />
          <circle cx={x2} cy={y2} r="7" fill="#F59E0B" />
          <path d={`M${x1 - 12} ${y1} L${x1 + 14} ${y1} L${x1 + 8} ${y1 + 12} L${x1 - 6} ${y1 + 12} Z`} fill="#0EA5E9" />
          <polygon points={`${x1},${y1 - 22} ${x1},${y1 - 2} ${x1 + 12},${y1 - 6}`} fill="#F8FAFC" stroke="#0284C7" strokeWidth="1.5" />
        </g>
      );
    }
    if (kind === 'roof') {
      return (
        <g>
          <polygon points="58,176 190,52 322,176" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
          <line x1="190" y1="52" x2="190" y2="176" stroke="#0EA5E9" strokeWidth="2.5" strokeDasharray="5 4" />
          <rect x="190" y="162" width="14" height="14" fill="none" stroke="#0F172A" strokeWidth="1.8" />
          <text x="208" y="120" fontSize="12.5" fontWeight="700" fill="#0369A1">{formatSideText('b', bLabel)}</text>
          <text x="190" y="198" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#047857">{formatSideText('a', aLabel)}</text>
          <text x="276" y="102" fontSize="12.5" fontWeight="700" fill="#6D28D9">{formatSideText('c', cLabel)}</text>
        </g>
      );
    }
    return null;
  };

  return (
    <div className="w-full rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
      <div className="flex items-center justify-between gap-2 px-1">
        <span className="text-[11px] font-bold text-slate-500">Visualisasi Segitiga Siku-Siku</span>
        <button
          type="button"
          onClick={() => setShowVariableGuide((v) => !v)}
          className="text-[11px] font-bold text-purple-700 hover:underline cursor-pointer"
        >
          {showVariableGuide ? 'Sembunyikan Huruf a, b, c' : 'Tampilkan Huruf a, b, c'}
        </button>
      </div>

      {kind === 'roof' ? (
        <svg viewBox="0 0 380 218" className="w-full max-w-[380px] mx-auto h-auto" role="img" aria-label="Diagram atap segitiga sama kaki">
          {renderContextArt()}
        </svg>
      ) : (
        <svg
          viewBox="0 0 380 224"
          className="w-full max-w-[380px] mx-auto h-auto select-none"
          role="img"
          aria-label={`Diagram segitiga siku-siku dengan alas ${aLabel}, sisi tegak ${bLabel}, dan sisi miring ${cLabel}`}
        >
          {renderContextArt()}

          {/* Area Segitiga lembut */}
          <polygon
            points={`${x0},${y0} ${x1},${y1} ${x2},${y2}`}
            fill="#EDE9FE"
            fillOpacity="0.48"
          />

          {/* Tanda sudut siku-siku 90 derajat */}
          <polyline
            points={`${x0},${y0 - 17} ${x0 + 17},${y0 - 17} ${x0 + 17},${y0}`}
            fill="none"
            stroke="#0F172A"
            strokeWidth="2.2"
          />
          <text x={x0 + 23} y={y0 - 6} fontSize="10" fontWeight="700" fill="#475569">
            90°
          </text>

          {/* Sisi a (alas) */}
          <g
            onClick={() => interactiveSideSelect && !disabled && onSelectSide?.('a')}
            className={interactiveSideSelect && !disabled ? 'cursor-pointer' : ''}
          >
            <line
              x1={x0}
              y1={y0}
              x2={x1}
              y2={y1}
              stroke={sideColor('a')}
              strokeWidth={interactiveSideSelect && selectedSide === 'a' ? 6 : 4.5}
              strokeDasharray={highlightTarget === 'a' ? '7 4' : undefined}
              strokeLinecap="round"
            />
            {interactiveSideSelect && (
              <line x1={x0} y1={y0} x2={x1} y2={y1} stroke="transparent" strokeWidth="22" />
            )}
          </g>

          {/* Sisi b (tegak) */}
          <g
            onClick={() => interactiveSideSelect && !disabled && onSelectSide?.('b')}
            className={interactiveSideSelect && !disabled ? 'cursor-pointer' : ''}
          >
            <line
              x1={x0}
              y1={y0}
              x2={x2}
              y2={y2}
              stroke={sideColor('b')}
              strokeWidth={interactiveSideSelect && selectedSide === 'b' ? 6 : 4.5}
              strokeDasharray={highlightTarget === 'b' ? '7 4' : undefined}
              strokeLinecap="round"
            />
            {interactiveSideSelect && (
              <line x1={x0} y1={y0} x2={x2} y2={y2} stroke="transparent" strokeWidth="22" />
            )}
          </g>

          {/* Sisi c (miring / hipotenusa) */}
          <g
            onClick={() => interactiveSideSelect && !disabled && onSelectSide?.('c')}
            className={interactiveSideSelect && !disabled ? 'cursor-pointer' : ''}
          >
            <line
              x1={x2}
              y1={y2}
              x2={x1}
              y2={y1}
              stroke={sideColor('c')}
              strokeWidth={interactiveSideSelect && selectedSide === 'c' ? 6 : 4.5}
              strokeDasharray={highlightTarget === 'c' ? '7 4' : undefined}
              strokeLinecap="round"
            />
            {interactiveSideSelect && (
              <line x1={x2} y1={y2} x2={x1} y2={y1} stroke="transparent" strokeWidth="24" />
            )}
          </g>

          {/* Titik sudut */}
          <circle cx={x0} cy={y0} r="4.5" fill="#0F172A" />
          <circle cx={x1} cy={y1} r="4.5" fill="#0F172A" />
          <circle cx={x2} cy={y2} r="4.5" fill="#0F172A" />

          {/* Label Sisi a (bawah) */}
          <g>
            <rect
              x={(x0 + x1) / 2 - 54}
              y={y0 + 10}
              width="108"
              height="22"
              rx="6"
              fill={highlightTarget === 'a' ? '#FEF3C7' : '#ECFDF5'}
              stroke={highlightTarget === 'a' ? '#D97706' : '#10B981'}
              strokeWidth="1"
            />
            <text
              x={(x0 + x1) / 2}
              y={y0 + 25}
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="700"
              fill={highlightTarget === 'a' ? '#92400E' : '#065F46'}
            >
              {formatSideText('a', aLabel)}
            </text>
          </g>

          {/* Label Sisi b (kiri) */}
          <g>
            <rect
              x={4}
              y={(y0 + y2) / 2 - 11}
              width="82"
              height="22"
              rx="6"
              fill={highlightTarget === 'b' ? '#FEF3C7' : '#E0F2FE'}
              stroke={highlightTarget === 'b' ? '#D97706' : '#0EA5E9'}
              strokeWidth="1"
            />
            <text
              x={45}
              y={(y0 + y2) / 2 + 4}
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill={highlightTarget === 'b' ? '#92400E' : '#075985'}
            >
              {formatSideText('b', bLabel)}
            </text>
          </g>

          {/* Label Sisi c (miring) */}
          <g>
            <rect
              x={(x1 + x2) / 2 + 6}
              y={(y1 + y2) / 2 - 22}
              width="112"
              height="24"
              rx="6"
              fill={highlightTarget === 'c' ? '#FEF3C7' : '#F3E8FF'}
              stroke={highlightTarget === 'c' ? '#D97706' : '#7C3AED'}
              strokeWidth="1"
            />
            <text
              x={(x1 + x2) / 2 + 62}
              y={(y1 + y2) / 2 - 6}
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="700"
              fill={highlightTarget === 'c' ? '#92400E' : '#5B21B6'}
            >
              {formatSideText('c', cLabel)}
            </text>
          </g>
        </svg>
      )}

      {/* Keterangan Legenda a, b, c */}
      <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] font-semibold text-slate-600 pt-1 border-t border-slate-200/80">
        <span className="text-emerald-700">a = Alas</span>
        <span aria-hidden="true">·</span>
        <span className="text-sky-700">b = Tegak</span>
        <span aria-hidden="true">·</span>
        <span className="text-purple-700">c = Sisi Miring (Hipotenusa)</span>
      </div>

      {interactiveSideSelect && (
        <p className="text-center text-xs font-medium text-purple-700">
          Klik langsung garis sisi pada segitiga atau pilih tombol jawaban.
        </p>
      )}
      {contextCaption && !interactiveSideSelect && (
        <p className="text-center text-xs text-slate-600">{contextCaption}</p>
      )}
    </div>
  );
};
