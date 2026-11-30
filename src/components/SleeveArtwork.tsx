import React, { useState } from 'react';
import {
  isLightColor,
  PlainMotif,
  StoreProduct,
  VinylRecordItem,
} from '../data/catalog';

interface PlainSleeveProps {
  title: string;
  artist: string;
  year: number;
  color: string;
  motif: PlainMotif;
  className?: string;
}

export const PlainVinylSleeve: React.FC<PlainSleeveProps> = ({
  title,
  artist,
  year,
  color,
  motif,
  className = '',
}) => {
  const light = isLightColor(color);
  const fg = light ? '#17181c' : '#f6f3ec';
  const motifColor = light ? 'rgba(23,24,28,0.14)' : 'rgba(255,255,255,0.16)';
  const motifStrong = light ? 'rgba(23,24,28,0.22)' : 'rgba(255,255,255,0.24)';

  return (
    <svg
      viewBox="0 0 260 260"
      className={`w-full h-full block ${className}`}
      role="img"
      aria-label={`${title} by ${artist}`}
    >
      <rect width="260" height="260" fill={color} />

      {/* Subtle paper grain sheen */}
      <rect
        width="260"
        height="260"
        fill="url(#sleeveSheen)"
        opacity="0.35"
      />
      <defs>
        <linearGradient id="sleeveSheen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.18" />
        </linearGradient>
      </defs>

      {/* 5 simple geometric motifs cycling in order */}
      {motif === 0 && (
        // 0: Concentric rings
        <g fill="none" stroke={motifStrong} strokeWidth="2.2">
          <circle cx="136" cy="134" r="24" />
          <circle cx="136" cy="134" r="44" />
          <circle cx="136" cy="134" r="64" />
          <circle cx="136" cy="134" r="84" />
          <circle cx="136" cy="134" r="102" opacity="0.55" />
        </g>
      )}

      {motif === 1 && (
        // 1: Diagonal stripes
        <g stroke={motifColor} strokeWidth="14">
          {[-40, 0, 40, 80, 120, 160, 200, 240].map((offset) => (
            <line
              key={offset}
              x1={offset}
              y1="260"
              x2={offset + 140}
              y2="0"
            />
          ))}
        </g>
      )}

      {motif === 2 && (
        // 2: Sun disc over a horizon band
        <g>
          <circle cx="130" cy="126" r="46" fill={motifStrong} />
          <rect x="0" y="148" width="260" height="36" fill={motifColor} />
          <line
            x1="18"
            y1="148"
            x2="242"
            y2="148"
            stroke={motifStrong}
            strokeWidth="2"
          />
        </g>
      )}

      {motif === 3 && (
        // 3: Grid of dots of varying size
        <g fill={motifStrong}>
          {[0, 1, 2, 3, 4].map((row) =>
            [0, 1, 2, 3, 4].map((col) => {
              const dist = Math.hypot(row - 2, col - 2);
              const r = Math.max(3, 12 - dist * 3.1);
              return (
                <circle
                  key={`${row}-${col}`}
                  cx={58 + col * 36}
                  cy={68 + row * 29}
                  r={r}
                />
              );
            })
          )}
        </g>
      )}

      {motif === 4 && (
        // 4: Row of rounded waveform bars
        <g fill={motifStrong}>
          {[28, 54, 88, 66, 110, 74, 96, 48, 72, 36].map((h, i) => (
            <rect
              key={i}
              x={34 + i * 19.5}
              y={132 - h / 2}
              width="11"
              height={h}
              rx="5.5"
            />
          ))}
        </g>
      )}

      {/* Artist top-left bold caps */}
      <text
        x="18"
        y="30"
        fill={fg}
        fontSize="11"
        fontWeight="800"
        fontFamily="Manrope, Helvetica Neue, Arial, sans-serif"
        letterSpacing="0.06em"
      >
        {artist.toUpperCase().slice(0, 22)}
      </text>

      {/* Year top-right mono */}
      <text
        x="242"
        y="30"
        textAnchor="end"
        fill={fg}
        opacity="0.72"
        fontSize="10.5"
        fontWeight="500"
        fontFamily="JetBrains Mono, monospace"
      >
        {year}
      </text>

      {/* Title bottom-left bold */}
      <text
        x="18"
        y="238"
        fill={fg}
        fontSize="20"
        fontWeight="800"
        fontFamily="Manrope, Helvetica Neue, Arial, sans-serif"
        letterSpacing="-0.03em"
      >
        {title.length > 18 ? `${title.slice(0, 17)}…` : title}
      </text>
    </svg>
  );
};

interface VinylSleeveProps {
  record: VinylRecordItem;
  className?: string;
}

export const VinylSleeve: React.FC<VinylSleeveProps> = ({
  record,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (record.kind === 'illustrated' && record.coverUrl && !imgFailed) {
    return (
      <img
        src={record.coverUrl}
        alt={`${record.title} — ${record.artist}`}
        referrerPolicy="no-referrer"
        draggable={false}
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-cover block ${className}`}
      />
    );
  }

  return (
    <PlainVinylSleeve
      title={record.title}
      artist={record.artist}
      year={record.year}
      color={record.color}
      motif={record.motif ?? ((record.shelfIndex % 5) as PlainMotif)}
      className={className}
    />
  );
};

interface ProductVisualProps {
  product: StoreProduct;
  className?: string;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  product,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (product.visualType === 'vinyl-illustrated' && product.coverUrl && !imgFailed) {
    return (
      <img
        src={product.coverUrl}
        alt={product.nameAr}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-cover block ${className}`}
      />
    );
  }

  if (product.visualType === 'vinyl-plain' || (product.visualType === 'vinyl-illustrated' && imgFailed)) {
    const titleEn = product.nameAr.split('—')[1]?.trim() || product.nameAr;
    const artistEn = product.subtitleEn.split('·')[0]?.trim() || product.brandAr;
    return (
      <PlainVinylSleeve
        title={titleEn}
        artist={artistEn}
        year={product.year || 2020}
        color={product.color}
        motif={product.motif ?? 0}
        className={className}
      />
    );
  }

  // Bespoke studio architectural SVG visuals for turntables, speakers, care accessories & Arabic collector pressings
  if (product.visualType === 'turntable-white' || product.visualType === 'turntable-walnut' || product.visualType === 'turntable-portable') {
    const isWalnut = product.visualType === 'turntable-walnut';
    const isPortable = product.visualType === 'turntable-portable';
    const baseFill = isWalnut ? '#7a5438' : isPortable ? '#242730' : '#f8f8fa';
    const edgeFill = isWalnut ? '#593b26' : isPortable ? '#16181f' : '#d5d6dc';
    const armStroke = isWalnut ? '#d4d6dc' : isPortable ? '#c7a461' : '#17181c';

    return (
      <svg viewBox="0 0 320 320" className={`w-full h-full block ${className}`} role="img" aria-label={product.nameAr}>
        <rect width="320" height="320" fill="#f1f1f4" />
        {/* Soft gallery shadow */}
        <ellipse cx="160" cy="242" rx="116" ry="20" fill="#17181c" opacity="0.1" />
        {/* Plinth */}
        <rect x="44" y="88" width="232" height="148" rx="10" fill={edgeFill} />
        <rect x="44" y="82" width="232" height="144" rx="10" fill={baseFill} stroke="rgba(23,24,28,0.1)" />
        {isWalnut && (
          <g opacity="0.16" stroke="#2c190c" strokeWidth="1.5">
            <line x1="48" y1="104" x2="272" y2="104" />
            <line x1="48" y1="196" x2="272" y2="196" />
            <line x1="48" y1="212" x2="272" y2="212" />
          </g>
        )}
        {/* Platter + Vinyl */}
        <circle cx="142" cy="154" r="60" fill="#1b1c21" />
        <circle cx="142" cy="154" r="54" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
        <circle cx="142" cy="154" r="44" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
        <circle cx="142" cy="154" r="34" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
        <circle cx="142" cy="154" r="19" fill={isWalnut ? '#c49a5c' : isPortable ? '#d95d4c' : '#e6e4ec'} />
        <circle cx="142" cy="154" r="3.5" fill="#17181c" />
        {/* Tonearm pivot and arm */}
        <circle cx="242" cy="112" r="13" fill="#2c2d34" stroke="rgba(255,255,255,0.15)" />
        <circle cx="242" cy="112" r="6" fill={armStroke} />
        <path d="M 242 112 L 224 186 L 204 196" fill="none" stroke={armStroke} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="196" y="191" width="12" height="6" rx="2" fill={armStroke} transform="rotate(-24 202 194)" />
        {/* Controls */}
        <circle cx="70" cy="204" r="7" fill={isPortable ? '#3d414e' : '#17181c'} />
        <circle cx="90" cy="204" r="4.5" fill={isPortable ? '#5c6070' : '#7a7d87'} />
      </svg>
    );
  }

  if (product.visualType === 'speakers-studio') {
    return (
      <svg viewBox="0 0 320 320" className={`w-full h-full block ${className}`} role="img" aria-label={product.nameAr}>
        <rect width="320" height="320" fill="#f1f1f4" />
        <ellipse cx="110" cy="248" rx="48" ry="10" fill="#17181c" opacity="0.1" />
        <ellipse cx="212" cy="248" rx="48" ry="10" fill="#17181c" opacity="0.1" />
        {[66, 168].map((x, idx) => (
          <g key={x}>
            <rect x={x} y="82" width="86" height="162" rx="10" fill={idx === 0 ? '#ffffff' : '#e9eaee'} stroke="rgba(23,24,28,0.1)" />
            <rect x={x + 9} y="92" width="68" height="142" rx="6" fill="#dcdde2" />
            {/* Acoustic fabric weave dots */}
            <circle cx={x + 43} cy="130" r="14" fill="#c7c9d1" opacity="0.7" />
            <circle cx={x + 43} cy="186" r="24" fill="#c2c4cd" opacity="0.7" />
            <rect x={x + 31} y="220" width="24" height="4" rx="2" fill="#17181c" opacity="0.25" />
          </g>
        ))}
      </svg>
    );
  }

  if (product.visualType === 'amp-tube') {
    return (
      <svg viewBox="0 0 320 320" className={`w-full h-full block ${className}`} role="img" aria-label={product.nameAr}>
        <rect width="320" height="320" fill="#f1f1f4" />
        <ellipse cx="160" cy="242" rx="100" ry="14" fill="#17181c" opacity="0.12" />
        {/* Vacuum tubes */}
        {[114, 206].map((cx) => (
          <g key={cx}>
            <rect x={cx - 18} y="94" width="36" height="62" rx="18" fill="rgba(255,255,255,0.68)" stroke="rgba(23,24,28,0.16)" />
            <rect x={cx - 7} y="112" width="14" height="34" rx="4" fill="#2d2f38" />
            <circle cx={cx} cy="126" r="6" fill="#f2a14b" opacity="0.85" />
            <rect x={cx - 21} y="150" width="42" height="10" rx="2" fill="#3a3c46" />
          </g>
        ))}
        {/* Brushed chassis */}
        <rect x="64" y="160" width="192" height="74" rx="8" fill="#1b1c22" />
        <circle cx="110" cy="197" r="14" fill="#2f313b" stroke="#525566" />
        <circle cx="160" cy="197" r="18" fill="#2f313b" stroke="#c89e5a" strokeWidth="1.5" />
        <circle cx="210" cy="197" r="14" fill="#2f313b" stroke="#525566" />
      </svg>
    );
  }

  if (product.visualType === 'care-kit') {
    return (
      <svg viewBox="0 0 320 320" className={`w-full h-full block ${className}`} role="img" aria-label={product.nameAr}>
        <rect width="320" height="320" fill="#f1f1f4" />
        {/* Carbon brush */}
        <rect x="52" y="76" width="130" height="32" rx="6" fill="#d7d9e0" stroke="rgba(23,24,28,0.12)" />
        <rect x="68" y="84" width="98" height="16" rx="3" fill="#25272e" />
        <rect x="58" y="108" width="118" height="24" rx="2" fill="#17181c" />
        {/* Amber bottle */}
        <rect x="210" y="72" width="54" height="104" rx="10" fill="#7c471b" />
        <rect x="226" y="54" width="22" height="20" rx="3" fill="#17181c" />
        <rect x="216" y="104" width="42" height="44" rx="2" fill="#f7f5f0" />
        <line x1="224" y1="120" x2="250" y2="120" stroke="#17181c" strokeWidth="2" />
        <line x1="224" y1="130" x2="244" y2="130" stroke="#17181c" strokeWidth="1.5" opacity="0.5" />
        {/* Vinyl disc peek */}
        <rect x="52" y="168" width="212" height="96" rx="6" fill="#ffffff" stroke="rgba(23,24,28,0.08)" />
        <path d="M 80 264 A 78 78 0 0 1 236 264 Z" fill="#17181c" />
        <path d="M 128 264 A 30 30 0 0 1 188 264 Z" fill="#d9c6a3" />
      </svg>
    );
  }

  if (product.visualType === 'vinyl-rack') {
    const colors = ['#f2d312', '#2c8c84', '#ee4f4d', '#222a6c', '#d8ccb0', '#d65f2a', '#18181a'];
    return (
      <svg viewBox="0 0 320 320" className={`w-full h-full block ${className}`} role="img" aria-label={product.nameAr}>
        <rect width="320" height="320" fill="#f1f1f4" />
        <ellipse cx="160" cy="244" rx="112" ry="12" fill="#17181c" opacity="0.1" />
        {/* Sleeves standing in rack */}
        {colors.map((c, idx) => (
          <rect
            key={c}
            x={72 + idx * 24}
            y={94 + (idx % 2) * 4}
            width="21"
            height="132"
            rx="2"
            fill={c}
            stroke="rgba(255,255,255,0.22)"
          />
        ))}
        {/* Oak wood base */}
        <rect x="54" y="218" width="212" height="22" rx="4" fill="#d3b48c" stroke="rgba(23,24,28,0.12)" />
        {/* White steel wire frame */}
        <path d="M 56 226 L 44 134 L 72 226" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M 264 226 L 276 134 L 248 226" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (product.visualType === 'sleeves-pack' || product.visualType === 'stylus-diamond') {
    const isStylus = product.visualType === 'stylus-diamond';
    return (
      <svg viewBox="0 0 320 320" className={`w-full h-full block ${className}`} role="img" aria-label={product.nameAr}>
        <rect width="320" height="320" fill="#f1f1f4" />
        {isStylus ? (
          <g>
            <ellipse cx="160" cy="240" rx="68" ry="12" fill="#17181c" opacity="0.1" />
            <rect x="112" y="88" width="96" height="84" rx="12" fill="#1b1c22" />
            <rect x="128" y="102" width="64" height="38" rx="6" fill="#2f323d" />
            <path d="M 142 172 L 178 172 L 166 214 L 154 214 Z" fill="#c7a461" />
            <polygon points="160,228 153,214 167,214" fill="#ffffff" stroke="#17181c" strokeWidth="1.5" />
          </g>
        ) : (
          <g>
            <rect x="78" y="68" width="164" height="164" rx="6" fill="#ffffff" stroke="rgba(23,24,28,0.1)" />
            <rect x="90" y="80" width="164" height="164" rx="6" fill="#fafafd" stroke="rgba(23,24,28,0.14)" />
            <circle cx="172" cy="162" r="42" fill="none" stroke="rgba(23,24,28,0.12)" strokeWidth="2" strokeDasharray="4 4" />
            <text x="172" y="168" textAnchor="middle" fill="#17181c" fontSize="18" fontWeight="700" fontFamily="JetBrains Mono, monospace">
              50×
            </text>
          </g>
        )}
      </svg>
    );
  }

  // Exclusive Arabic collector editions with Ruq'ah calligraphy aesthetic
  const isOud = product.visualType === 'arabic-edition-oud';
  const isNile = product.visualType === 'arabic-edition-nile';
  const bg = isOud ? '#8f5d32' : isNile ? '#1d4c5c' : '#6f2328';
  const accent = isOud ? '#f3dfc1' : isNile ? '#e6d7b9' : '#f0d4a4';
  const mainTitle = isOud ? 'ليالي العود' : isNile ? 'نسيم النيل' : 'صدى المعز';
  const sub = isOud ? 'جلسات القاهرة' : isNile ? 'جاز شرقي معاصر' : 'كلاسيكيات ذهبية';

  return (
    <svg viewBox="0 0 260 260" className={`w-full h-full block ${className}`} role="img" aria-label={product.nameAr}>
      <rect width="260" height="260" fill={bg} />
      <rect x="14" y="14" width="232" height="232" fill="none" stroke={accent} strokeOpacity="0.4" strokeWidth="1.2" />
      <circle cx="130" cy="126" r="76" fill="none" stroke={accent} strokeOpacity="0.22" strokeWidth="1.5" />
      <circle cx="130" cy="126" r="52" fill="none" stroke={accent} strokeOpacity="0.32" strokeWidth="1" />
      {isNile && (
        <path d="M 36 168 Q 84 148 130 168 T 224 168" fill="none" stroke={accent} strokeOpacity="0.45" strokeWidth="2" />
      )}
      <text
        x="130"
        y="124"
        textAnchor="middle"
        fill={accent}
        fontSize="30"
        fontWeight="700"
        fontFamily="Aref Ruqaa, serif"
      >
        {mainTitle}
      </text>
      <text
        x="130"
        y="162"
        textAnchor="middle"
        fill={accent}
        opacity="0.82"
        fontSize="13"
        fontFamily="Tajawal, sans-serif"
      >
        {sub}
      </text>
      <text
        x="130"
        y="228"
        textAnchor="middle"
        fill={accent}
        opacity="0.65"
        fontSize="9.5"
        fontFamily="JetBrains Mono, monospace"
      >
        CAIRO · 180G LP · {product.year || 2025}
      </text>
    </svg>
  );
};
