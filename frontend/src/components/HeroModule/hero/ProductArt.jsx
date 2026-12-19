import { useId } from 'react';
import logo from './assets/logo.webp';

// Illustrated stand-ins, shown only while a product has no photograph.
const TINTS = {
  dropper: ['#22370f', '#6f9136', '#35501a'],
  jar: ['#6e4308', '#d29a33', '#8a5a12'],
  tin: ['#4d1f10', '#a85a38', '#662c18'],
  pump: ['#4f1f3a', '#a75f82', '#6a2c4c'],
  tube: ['#6f8a66', '#dcebd2', '#9db592'],
  perfume: ['#a93e62', '#f49ab4', '#c85578'],
  box: ['#27401f', '#5d7a3c', '#35532a'],
};

function rotate(hex, deg) {
  if (!deg) return hex;
  const [r, g, bl] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, bl);
  const min = Math.min(r, g, bl);
  const d = max - min;
  const l = (max + min) / 2;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  let h = 0;
  if (d) h = max === r ? ((g - bl) / d) % 6 : max === g ? (bl - r) / d + 2 : (r - g) / d + 4;
  return `hsl(${(h * 60 + deg + 360) % 360} ${s * 100}% ${l * 100}%)`;
}

export default function ProductArt({ type, hue = 0 }) {
  const id = useId().replace(/:/g, '');
  // Recolour the packaging only; the logo on the label and the gold stay untouched.
  const [a, b, c] = TINTS[type].map((hex) => rotate(hex, hue));
  const body = `url(#b${id})`;
  const gold = `url(#g${id})`;
  const label = (y, h = 92, w = 104) => (
    <g>
      <rect x={100 - w / 2} y={y} width={w} height={h} rx="7" fill="#fdfcf6" />
      <image href={logo} x={100 - w / 2 + 10} y={y + 7} width={w - 20} height={h - 14} />
    </g>
  );
  return (
    <svg className="ah-art" viewBox="0 0 200 320" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <defs>
        <linearGradient id={`b${id}`}>
          <stop offset="0" stopColor={a} /><stop offset=".28" stopColor={b} />
          <stop offset=".62" stopColor={c} /><stop offset="1" stopColor={a} />
        </linearGradient>
        <linearGradient id={`g${id}`}>
          <stop offset="0" stopColor="#7d5f23" /><stop offset=".3" stopColor="#f6e3a4" />
          <stop offset=".65" stopColor="#b8923f" /><stop offset="1" stopColor="#6d5120" />
        </linearGradient>
      </defs>
      {type === 'dropper' && (<>
        <path d="M84 8h32a6 6 0 0 1 6 6v46H78V14a6 6 0 0 1 6-6Z" fill="#1d1d18" />
        <rect x="70" y="56" width="60" height="30" rx="4" fill={gold} />
        <path d="M78 86h44v12c0 16 30 14 30 46v154q0 18-18 18H66q-18 0-18-18V144c0-32 30-30 30-46Z" fill={body} />
        {label(166, 100, 88)}
        <rect x="60" y="138" width="7" height="160" rx="3.5" fill="#fff" opacity=".2" />
      </>)}
      {type === 'jar' && (<>
        <rect x="34" y="78" width="132" height="44" rx="8" fill={gold} />
        <path d="M46 122h108q22 8 22 34v138q0 22-24 22H48q-24 0-24-22V156q0-26 22-34Z" fill={body} />
        {label(172, 104, 112)}
        <rect x="38" y="142" width="9" height="152" rx="4.5" fill="#fff" opacity=".2" />
      </>)}
      {type === 'tin' && (<>
        <rect x="44" y="62" width="112" height="24" rx="6" fill="#cfd2cc" />
        <rect x="48" y="84" width="104" height="232" rx="12" fill={body} />
        <rect x="48" y="96" width="104" height="5" fill="#000" opacity=".18" />
        {label(150, 100, 88)}
        <rect x="60" y="92" width="8" height="212" rx="4" fill="#fff" opacity=".17" />
      </>)}
      {type === 'tube' && (<>
        <path d="M46 64h108l-16 208H62Z" fill={body} />
        <rect x="46" y="54" width="108" height="14" rx="3" fill={b} />
        <rect x="66" y="270" width="68" height="44" rx="6" fill={gold} />
        {label(130, 100, 80)}
      </>)}
      {type === 'perfume' && (<>
        <path d="M100 40l28 30-28 30-28-30Z" fill={gold} />
        <rect x="86" y="92" width="28" height="34" fill={gold} />
        <path d="M62 122h76l38 46v110l-34 38H58l-34-38V168Z" fill={body} />
        <path d="M62 122l-4 194M138 122l4 194" stroke="#fff" strokeOpacity=".28" strokeWidth="2" />
        {label(178, 96, 90)}
      </>)}
      {type === 'box' && (<>
        <path d="M36 96l22-20h106v220l-22 20Z" fill={a} />
        <rect x="36" y="96" width="106" height="220" fill={body} />
        <path d="M36 96l22-20h106l-22 20Z" fill={b} />
        <rect x="36" y="272" width="106" height="12" fill={gold} />
        {label(140, 108, 86)}
      </>)}
      {type === 'pump' && (<>
        <path d="M92 26h50v12h-34v20H92Z" fill={gold} />
        <rect x="94" y="54" width="12" height="34" fill={gold} />
        <rect x="76" y="84" width="48" height="26" rx="4" fill={gold} />
        <path d="M82 108h36c26 8 36 22 36 46v140q0 22-20 22H66q-20 0-20-22V154c0-24 10-38 36-46Z" fill={body} />
        {label(174, 100, 88)}
        <rect x="58" y="146" width="8" height="150" rx="4" fill="#fff" opacity=".2" />
      </>)}
    </svg>
  );
}
