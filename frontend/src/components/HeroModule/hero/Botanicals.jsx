import { useId, useMemo } from 'react';

const LEAF = 'M0 0C14-20 46-24 78-4 90 4 100 6 108 4 90 16 62 24 36 18 18 14 6 8 0 0Z';

export function Leaf({ fill }) {
  return (
    <g>
      <path d={LEAF} fill={fill} />
      <path d="M2 1C30 2 64 2 104 4" stroke="#eef3d8" strokeOpacity=".55" strokeWidth=".9" fill="none" />
      <path d="M22 2l18-12M38 2l20-13M56 3l17-9M26 3l14 11M46 3l16 12" stroke="#eef3d8" strokeOpacity=".22" strokeWidth=".7" fill="none" />
    </g>
  );
}

/** A curved stem with alternating leaves, swaying from its base. */
export function Branch({ className, flip }) {
  const id = useId().replace(/:/g, '');
  const leaves = useMemo(() => Array.from({ length: 9 }, (_, i) => {
    const t = (i + 1) / 9.6;
    const x = 2 * (1 - t) * t * 130 + t * t * 310;
    const y = (1 - t) * (1 - t) * 300 + 2 * (1 - t) * t * 120 + t * t * 70;
    return { x, y, r: i % 2 ? 12 - t * 22 : -92 + t * 26, s: 1.05 - t * 0.45, f: i % 3 };
  }), []);
  return (
    <div className={`ah-branch ${className}`} aria-hidden="true">
      <svg viewBox="0 0 400 320" style={flip ? { transform: 'scaleX(-1)' } : undefined}>
        <defs>
          {[['#1d3a17', '#6d8b3a'], ['#35521f', '#a9bd74'], ['#16301a', '#4c6c33']].map(([a, b], i) => (
            <linearGradient key={i} id={`${id}${i}`} x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} />
            </linearGradient>
          ))}
        </defs>
        <path d="M0 300Q130 120 310 70" stroke="#4a6128" strokeWidth="3" fill="none" />
        {leaves.map((l, i) => (
          <g key={i} transform={`translate(${l.x} ${l.y}) rotate(${l.r}) scale(${l.s})`}><Leaf fill={`url(#${id}${l.f})`} /></g>
        ))}
        <g transform="translate(310 70) rotate(-22) scale(.7)"><Leaf fill={`url(#${id}1)`} /></g>
      </svg>
    </div>
  );
}

// Deterministic positions so scenes look composed, not random on each visit.
const spot = (i, m) => ((i * 61.8 + m) % 100);

export function Drift({ kind }) {
  return (
    <div className="ah-drift" aria-hidden="true">
      {Array.from({ length: 7 }, (_, i) => (
        <span key={i} className={`ah-fall ah-fall--${kind}`} style={{ left: `${spot(i, 7)}%`, animationDuration: `${13 + (i % 4) * 3}s`, animationDelay: `${-spot(i, 31) / 5}s`, '--s': 0.55 + (i % 3) * 0.3 }}>
          {kind === 'leaf' && <svg viewBox="-2 -24 114 50"><Leaf fill="#7f9b49" /></svg>}
        </span>
      ))}
      {Array.from({ length: 16 }, (_, i) => (
        <i key={i} className="ah-mote" style={{ left: `${spot(i, 3)}%`, top: `${spot(i * 3, 17)}%`, animationDelay: `${-i * 0.7}s` }} />
      ))}
    </div>
  );
}
