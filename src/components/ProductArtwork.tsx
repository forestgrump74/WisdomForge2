import { useState } from 'react';
import { Product } from '../types';

interface ProductArtworkProps {
  product: Product;
  className?: string;
  compact?: boolean;
}

const TONE_CLASSES: Record<Product['plateTone'], string> = {
  charcoal: 'from-[#1D1915] via-[#15120F] to-[#0E0B09]',
  walnut: 'from-[#2A1E15] via-[#1C140E] to-[#120D09]',
  oak: 'from-[#2B2218] via-[#1E1710] to-[#130E0A]',
  slate: 'from-[#1E2022] via-[#161718] to-[#0F1011]',
};

function renderMotif(motif: Product['svgMotif']) {
  const stroke = '#C98A3C';
  const metalFill = 'rgba(242, 234, 224, 0.08)';
  const woodAccent = 'rgba(201, 138, 60, 0.24)';

  switch (motif) {
    case 'spatula':
      return (
        <svg viewBox="0 0 180 120" className="w-40 h-28" fill="none" aria-hidden="true">
          <path d="M24 94L92 48" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M36 86l6-8M48 78l6-8M60 70l6-8M72 62l6-8" stroke={stroke} strokeOpacity="0.45" strokeWidth="1.4" />
          <path d="M90 48l18-24 44 26-24 22-38-24z" fill={metalFill} stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="20" cy="96" r="5" stroke={stroke} strokeWidth="2" />
        </svg>
      );
    case 'ladle':
      return (
        <svg viewBox="0 0 180 120" className="w-40 h-28" fill="none" aria-hidden="true">
          <path d="M28 24C56 44 90 66 112 76" stroke={stroke} strokeWidth="4.5" strokeLinecap="round" />
          <ellipse cx="128" cy="80" rx="28" ry="18" fill={woodAccent} stroke={stroke} strokeWidth="2.2" />
          <ellipse cx="128" cy="76" rx="18" ry="9" stroke={stroke} strokeOpacity="0.4" strokeWidth="1.2" />
          <path d="M22 19a5 5 0 1010 0 5 5 0 10-10 0" stroke={stroke} strokeWidth="1.8" />
        </svg>
      );
    case 'fork':
      return (
        <svg viewBox="0 0 180 120" className="w-40 h-28" fill="none" aria-hidden="true">
          <path d="M22 88L94 52" stroke={stroke} strokeWidth="6" strokeLinecap="round" />
          <path d="M24 87L68 65" stroke={woodAccent} strokeWidth="10" strokeLinecap="round" />
          <path d="M94 52l22-10M116 42l34-16M116 42l36 2" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="34" cy="82" r="2.2" fill="#F2EAE0" fillOpacity="0.7" />
          <circle cx="52" cy="73" r="2.2" fill="#F2EAE0" fillOpacity="0.7" />
        </svg>
      );
    case 'spoon':
      return (
        <svg viewBox="0 0 180 120" className="w-40 h-28" fill="none" aria-hidden="true">
          <path d="M24 88L108 50" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="132" cy="40" rx="26" ry="14" transform="rotate(-24 132 40)" fill={metalFill} stroke={stroke} strokeWidth="2.2" />
          <circle cx="20" cy="90" r="4.5" stroke={stroke} strokeWidth="1.8" />
        </svg>
      );
    case 'board':
      return (
        <svg viewBox="0 0 180 120" className="w-40 h-28" fill="none" aria-hidden="true">
          <path d="M22 44c26-8 106-12 132-2l6 40c-28 10-108 12-136 2l-2-40z" fill={woodAccent} stroke={stroke} strokeWidth="2" />
          <path d="M36 58h96M40 70h84" stroke={stroke} strokeOpacity="0.32" strokeWidth="1.2" strokeDasharray="6 4" />
          <path d="M68 26l46 28M76 22l44 26" stroke="#F2EAE0" strokeOpacity="0.7" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'tongs':
      return (
        <svg viewBox="0 0 180 120" className="w-40 h-28" fill="none" aria-hidden="true">
          <path d="M26 60C54 44 106 30 148 28M26 60C54 76 106 90 148 92" stroke={stroke} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M144 22l12 6-8 10M144 98l12-6-8-10" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill={metalFill} />
        </svg>
      );
    case 'skimmer':
      return (
        <svg viewBox="0 0 180 120" className="w-40 h-28" fill="none" aria-hidden="true">
          <path d="M22 92L98 54" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="128" cy="46" r="28" fill={metalFill} stroke={stroke} strokeWidth="2.2" />
          {[-12, 0, 12].map((dx) =>
            [-10, 0, 10].map((dy) => (
              <circle key={`${dx}-${dy}`} cx={128 + dx} cy={46 + dy} r="2.2" fill={stroke} fillOpacity="0.65" />
            ))
          )}
        </svg>
      );
    case 'whisk':
      return (
        <svg viewBox="0 0 180 120" className="w-40 h-28" fill="none" aria-hidden="true">
          <path d="M22 60h62" stroke={stroke} strokeWidth="4.5" strokeLinecap="round" />
          <path d="M84 60C112 24 156 26 156 60C156 94 112 96 84 60z" stroke={stroke} strokeWidth="1.8" fill={metalFill} />
          <path d="M84 60C112 38 156 40 156 60C156 80 112 82 84 60z" stroke={stroke} strokeOpacity="0.7" strokeWidth="1.5" />
          <path d="M84 60h72" stroke={stroke} strokeOpacity="0.5" strokeWidth="1.4" />
        </svg>
      );
    case 'spreader':
      return (
        <svg viewBox="0 0 180 120" className="w-40 h-28" fill="none" aria-hidden="true">
          <path d="M24 72h54" stroke={woodAccent} strokeWidth="11" strokeLinecap="round" />
          <path d="M78 66h62c12 0 18 12 4 16H78V66z" fill={metalFill} stroke={stroke} strokeWidth="2" />
          <circle cx="38" cy="72" r="2.2" fill="#F2EAE0" fillOpacity="0.7" />
          <circle cx="58" cy="72" r="2.2" fill="#F2EAE0" fillOpacity="0.7" />
        </svg>
      );
    case 'scraper':
      return (
        <svg viewBox="0 0 180 120" className="w-40 h-28" fill="none" aria-hidden="true">
          <path d="M26 60h38" stroke={stroke} strokeWidth="6" strokeLinecap="round" />
          <path d="M64 46h68l16-12v52l-16-12H64V46z" fill={metalFill} stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      );
    case 'masher':
      return (
        <svg viewBox="0 0 180 120" className="w-40 h-28" fill="none" aria-hidden="true">
          <path d="M90 16v58" stroke={stroke} strokeWidth="4.2" strokeLinecap="round" />
          <path d="M52 74c0 16 14 26 38 26s38-10 38-26" stroke={stroke} strokeWidth="2.6" />
          <path d="M50 86h80M62 76l8 22M90 74v26M118 76l-8 22" stroke={stroke} strokeOpacity="0.75" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'dipper':
      return (
        <svg viewBox="0 0 180 120" className="w-40 h-28" fill="none" aria-hidden="true">
          <path d="M24 84L108 48" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="128" cy="40" rx="22" ry="16" transform="rotate(-24 128 40)" fill={woodAccent} stroke={stroke} strokeWidth="2" />
          <path d="M112 32l12 24M122 27l12 24M132 22l12 24" stroke={stroke} strokeWidth="1.8" />
        </svg>
      );
    case 'roller':
      return (
        <svg viewBox="0 0 180 120" className="w-40 h-28" fill="none" aria-hidden="true">
          <path d="M18 60C48 44 132 44 162 60C132 76 48 76 18 60z" fill={woodAccent} stroke={stroke} strokeWidth="2.2" />
          <path d="M40 58h100M56 64h68" stroke={stroke} strokeOpacity="0.32" strokeWidth="1.2" />
        </svg>
      );
    case 'cleaver':
      return (
        <svg viewBox="0 0 180 120" className="w-40 h-28" fill="none" aria-hidden="true">
          <path d="M20 72h56" stroke={woodAccent} strokeWidth="12" strokeLinecap="round" />
          <path d="M76 50h78v36c-22 6-52 6-78-2V50z" fill={metalFill} stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="140" cy="60" r="3" stroke={stroke} strokeWidth="1.5" />
        </svg>
      );
    case 'poker':
      return (
        <svg viewBox="0 0 180 120" className="w-40 h-28" fill="none" aria-hidden="true">
          <path d="M18 96L154 24" stroke={stroke} strokeWidth="3.6" strokeLinecap="round" />
          <path d="M126 39l16 14" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
          <circle cx="16" cy="98" r="6" stroke={stroke} strokeWidth="2" />
        </svg>
      );
    case 'saltcellar':
      return (
        <svg viewBox="0 0 180 120" className="w-40 h-28" fill="none" aria-hidden="true">
          <rect x="56" y="48" width="68" height="44" rx="8" fill={woodAccent} stroke={stroke} strokeWidth="2.2" />
          <ellipse cx="90" cy="48" rx="34" ry="11" fill="#18130F" stroke={stroke} strokeWidth="2.2" />
          <path d="M90 38l38-18" stroke="#F2EAE0" strokeOpacity="0.65" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
  }
}

export function ProductArtwork({ product, className = '', compact = false }: ProductArtworkProps) {
  const [imageError, setImageError] = useState(false);
  const showImage = Boolean(product.image) && !imageError;

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${TONE_CLASSES[product.plateTone]} ${className}`}
    >
      {showImage ? (
        <img
          src={product.image}
          alt={product.name}
          referrerPolicy="no-referrer"
          onError={() => setImageError(true)}
          className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
            product.imagePosition || 'object-center'
          }`}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center relative p-6 charred-grain-panel">
          {/* Subtle corner hairline frame echoing workshop stamp plates */}
          <div className="absolute inset-3 border border-[#C98A3C]/20 pointer-events-none" />
          <span
            className={`absolute top-5 left-6 font-display text-[#C98A3C]/65 select-none ${
              compact ? 'text-sm' : 'text-lg'
            }`}
            aria-hidden="true"
          >
            {product.runeMark}
          </span>
          <span className="absolute top-5 right-6 font-mono text-[11px] text-[#B8AA98]/70 uppercase tracking-wider">
            {product.id.toUpperCase()}
          </span>
          <div className="transition-transform duration-300 group-hover:scale-105">
            {renderMotif(product.svgMotif)}
          </div>
          {!compact && (
            <span className="mt-2 text-xs text-[#B8AA98] tracking-wide">
              {product.material}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
