import React from 'react';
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
  const { kind, aLabel, bLabel, cLabel, highlightTarget = 'none', contextCaption } = diagram;

  // Base geometry coordinates inside viewBox="0 0 360 220"
  const x0 = 78;
  const y0 = 172;
  const x1 = 278;
  const y1 = 172;
  const x2 = 78;
  const y2 = 46;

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
          <path d="M0 182 Q90 170 180 182 T360 182 L360 220 L0 220 Z" fill="#BAE6FD" />
          <path d="M0 194 Q90 186 180 194 T360 194 L360 220 L0 220 Z" fill="#38BDF8" opacity="0.45" />
          <rect x="28" y="42" width="46" height="140" rx="6" fill="#D97706" opacity="0.18" />
          <rect x="278" y="168" width="60" height="22" rx="4" fill="#059669" opacity="0.22" />
        </g>
      );
    }
    if (kind === 'ladder' || kind === 'tower') {
      return (
        <g>
          <rect x="34" y="34" width="42" height="140" rx="4" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="34" y1="68" x2="76" y2="68" stroke="#CBD5E1" strokeWidth="1.5" />
          <line x1="34" y1="102" x2="76" y2="102" stroke="#CBD5E1" strokeWidth="1.5" />
          <line x1="34" y1="136" x2="76" y2="136" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="24" y="172" width="312" height="12" rx="6" fill="#CBD5E1" opacity="0.55" />
        </g>
      );
    }
    if (kind === 'compass') {
      return (
        <g>
          <circle cx="312" cy="48" r="24" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          <path d="M312 28 L316 44 L312 40 L308 44 Z" fill="#EF4444" />
          <text x="312" y="21" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">U</text>
          <text x="342" y="52" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">T</text>
          <line x1="294" y1="48" x2="330" y2="48" stroke="#94A3B8" strokeWidth="1.2" />
          <line x1="312" y1="30" x2="312" y2="66" stroke="#94A3B8" strokeWidth="1.2" />
        </g>
      );
    }
    if (kind === 'kite') {
      return (
        <g>
          <polygon points="78,24 94,42 78,66 62,42" fill="#F59E0B" stroke="#B45309" strokeWidth="2" />
          <path d="M78 66 Q88 78 76 92" fill="none" stroke="#F59E0B" strokeWidth="2" />
          <rect x="24" y="172" width="312" height="10" rx="5" fill="#A7F3D0" opacity="0.65" />
        </g>
      );
    }
    if (kind === 'ship') {
      return (
        <g>
          <path d="M0 176 Q60 166 120 176 T240 176 T360 176 L360 220 L0 220 Z" fill="#E0F2FE" />
          <circle cx="78" cy="46" r="8" fill="#F59E0B" />
          <path d="M266 172 L292 172 L286 184 L272 184 Z" fill="#0EA5E9" />
          <polygon points="278,150 278,170 290,166" fill="#F8FAFC" stroke="#0284C7" strokeWidth="1.5" />
        </g>
      );
    }
    if (kind === 'roof') {
      return (
        <g>
          <polygon points="48,172 180,52 312,172" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
          <line x1="180" y1="52" x2="180" y2="172" stroke="#0EA5E9" strokeWidth="2.5" strokeDasharray="5 4" />
          <rect x="180" y="158" width="14" height="14" fill="none" stroke="#0F172A" strokeWidth="1.8" />
          <text x="198" y="120" fontSize="13" fontWeight="700" fill="#0369A1">{bLabel}</text>
          <text x="180" y="194" textAnchor="middle" fontSize="13" fontWeight="700" fill="#047857">{aLabel}</text>
          <text x="266" y="102" fontSize="13" fontWeight="700" fill="#6D28D9">{cLabel}</text>
        </g>
      );
    }
    return null;
  };

  if (kind === 'roof') {
    return (
      <div className="w-full rounded-xl bg-slate-50 border border-slate-200 p-3">
        <svg viewBox="0 0 360 212" className="w-full max-w-[360px] mx-auto h-auto" role="img" aria-label="Diagram atap segitiga sama kaki">
          {renderContextArt()}
        </svg>
        {contextCaption && (
          <p className="mt-1 text-center text-xs text-slate-600">{contextCaption}</p>
        )}
      </div>
    );
  }

  return (
    <div className="w-full rounded-xl bg-slate-50 border border-slate-200 p-3">
      <svg
        viewBox="0 0 360 215"
        className="w-full max-w-[360px] mx-auto h-auto select-none"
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
          points={`${x0},${y0 - 18} ${x0 + 18},${y0 - 18} ${x0 + 18},${y0}`}
          fill="none"
          stroke="#0F172A"
          strokeWidth="2.2"
        />
        <text x={x0 + 24} y={y0 - 7} fontSize="10" fontWeight="700" fill="#475569">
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

        {/* Label Sisi */}
        <g>
          <rect x={(x0 + x1) / 2 - 44} y={y0 + 10} width="88" height="22" rx="6" fill="#ECFDF5" stroke="#10B981" strokeWidth="1" />
          <text x={(x0 + x1) / 2} y={y0 + 25} textAnchor="middle" fontSize="12" fontWeight="700" fill="#065F46">
            {aLabel}
          </text>
        </g>

        <g>
          <rect x={4} y={(y0 + y2) / 2 - 11} width="66" height="22" rx="6" fill="#E0F2FE" stroke="#0EA5E9" strokeWidth="1" />
          <text x={37} y={(y0 + y2) / 2 + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="#075985">
            {bLabel}
          </text>
        </g>

        <g>
          <rect x={(x1 + x2) / 2 + 6} y={(y1 + y2) / 2 - 22} width="102" height="24" rx="6" fill={highlightTarget === 'c' ? '#FEF3C7' : '#F3E8FF'} stroke={highlightTarget === 'c' ? '#D97706' : '#7C3AED'} strokeWidth="1" />
          <text x={(x1 + x2) / 2 + 57} y={(y1 + y2) / 2 - 6} textAnchor="middle" fontSize="12" fontWeight="700" fill={highlightTarget === 'c' ? '#92400E' : '#5B21B6'}>
            {cLabel}
          </text>
        </g>
      </svg>

      {interactiveSideSelect && (
        <p className="mt-1 text-center text-xs font-medium text-purple-700">
          Petunjuk interaksi: Kamu bisa klik langsung garis sisi pada gambar segitiga atau pilih tombol di bawah.
        </p>
      )}
      {contextCaption && !interactiveSideSelect && (
        <p className="mt-1 text-center text-xs text-slate-600">{contextCaption}</p>
      )}
    </div>
  );
};
