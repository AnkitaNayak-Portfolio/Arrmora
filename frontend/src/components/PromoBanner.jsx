import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import ProductArt from './HeroModule/hero/ProductArt';

const DEFAULT_COLLAGES = {
  emerald: [
    'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&q=80',
    'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=500&q=80',
    'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=500&q=80',
  ],
  saffron: [
    'https://images.unsplash.com/photo-1526947425960-945c6e72858f?w=500&q=80',
    'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=500&q=80',
    'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=500&q=80',
  ],
  lavender: [
    'https://images.unsplash.com/photo-1617897903246-719242758050?w=500&q=80',
    'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=500&q=80',
    'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=500&q=80',
  ],
  terracotta: [
    'https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?w=500&q=80',
    'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=500&q=80',
    'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=500&q=80',
  ],
  rose: [
    'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=500&q=80',
    'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=500&q=80',
    'https://images.unsplash.com/photo-1541643600914-78b084683601?w=500&q=80',
  ],
  royal: [
    'https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=500&q=80',
    'https://images.unsplash.com/photo-1597318181409-cf64d0b5d8a2?w=500&q=80',
    'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?w=500&q=80',
  ],
};

const THEMES = {
  emerald: {
    bg: 'linear-gradient(135deg, #0d3b26 0%, #1d6f49 45%, #124d33 75%, #2e8b57 100%)',
    text: 'text-[#FAF8F5]',
    sub: 'text-[#FAF8F5]/90',
    badge: 'bg-[#FFE2A6]/25 text-[#FFE2A6] border border-[#FFE2A6]/45',
    btn: 'bg-[#FFE2A6] text-[#133824] hover:bg-[#fff0cc]',
    orb1: 'bg-[#57C284]/45',
    orb2: 'bg-[#FFD37A]/35',
    pill: 'bg-white/20 text-[#FFE2A6] border border-white/35 backdrop-blur-xs',
    particle: '#FFE2A6',
    wave: 'rgba(255, 226, 166, 0.16)',
  },
  saffron: {
    bg: 'linear-gradient(135deg, #fff5d6 0%, #ffd97d 45%, #ffb74d 75%, #ffe69a 100%)',
    text: 'text-[#2B200B]',
    sub: 'text-[#4D3812]',
    badge: 'bg-white/80 text-[#2B200B] border border-[#2B200B]/15',
    btn: 'bg-[#1B3022] text-[#FAF8F5] hover:bg-[#2C4735]',
    orb1: 'bg-[#FF8F33]/40',
    orb2: 'bg-[#FFFDF5]/85',
    pill: 'bg-[#2B200B] text-[#FFE2A6]',
    particle: '#8C5E14',
    wave: 'rgba(43, 32, 11, 0.08)',
  },
  lavender: {
    bg: 'linear-gradient(135deg, #f3e8ff 0%, #d2b3ff 45%, #a97cf5 75%, #e4ccff 100%)',
    text: 'text-[#23143D]',
    sub: 'text-[#3F2966]',
    badge: 'bg-white/85 text-[#23143D] border border-[#23143D]/15',
    btn: 'bg-[#23143D] text-white hover:bg-[#382161]',
    orb1: 'bg-[#9353FF]/45',
    orb2: 'bg-white/80',
    pill: 'bg-[#23143D] text-[#F1E8FF]',
    particle: '#5E2CA5',
    wave: 'rgba(35, 20, 61, 0.08)',
  },
  terracotta: {
    bg: 'linear-gradient(135deg, #ef5b2d 0%, #c9381b 45%, #8a1f0e 75%, #e65127 100%)',
    text: 'text-[#FFF7F2]',
    sub: 'text-[#FFF7F2]/90',
    badge: 'bg-white/25 text-white border border-white/40',
    btn: 'bg-white text-[#8C2410] hover:bg-[#FFF0E6]',
    orb1: 'bg-[#FF9F68]/50',
    orb2: 'bg-[#FFD166]/40',
    pill: 'bg-[#FFE2A6] text-[#7D1E0E]',
    particle: '#FFE2A6',
    wave: 'rgba(255, 226, 166, 0.16)',
  },
  rose: {
    bg: 'linear-gradient(135deg, #fde8f0 0%, #f7b6cf 45%, #e67aa3 75%, #fad1e1 100%)',
    text: 'text-[#3A1424]',
    sub: 'text-[#5A2038]',
    badge: 'bg-white/85 text-[#3A1424] border border-[#3A1424]/15',
    btn: 'bg-[#3A1424] text-white hover:bg-[#572038]',
    orb1: 'bg-[#FF6B9D]/40',
    orb2: 'bg-white/80',
    pill: 'bg-[#3A1424] text-[#FCE5EE]',
    particle: '#9E2B57',
    wave: 'rgba(58, 20, 36, 0.08)',
  },
  royal: {
    bg: 'linear-gradient(135deg, #162952 0%, #2a4f96 45%, #18305e 75%, #3b6cc4 100%)',
    text: 'text-[#F7FAFF]',
    sub: 'text-[#F7FAFF]/90',
    badge: 'bg-[#FFE2A6]/25 text-[#FFE2A6] border border-[#FFE2A6]/45',
    btn: 'bg-[#FFE2A6] text-[#131F38] hover:bg-[#fff0cc]',
    orb1: 'bg-[#639BFF]/45',
    orb2: 'bg-[#FFE2A6]/35',
    pill: 'bg-white/20 text-[#FFE2A6] border border-white/30',
    particle: '#FFE2A6',
    wave: 'rgba(255, 226, 166, 0.14)',
  },
};

const PARTICLES = [
  { x: '8%', size: 6, dur: 4.5, delay: 0 },
  { x: '18%', size: 4, dur: 5.5, delay: 1.1 },
  { x: '32%', size: 7, dur: 4.8, delay: 0.4 },
  { x: '46%', size: 5, dur: 5.2, delay: 1.8 },
  { x: '60%', size: 6, dur: 4.3, delay: 0.9 },
  { x: '74%', size: 8, dur: 5.6, delay: 0.2 },
  { x: '88%', size: 5, dur: 4.7, delay: 1.4 },
];

export function PromoBanner({
  theme = 'emerald',
  badge,
  title,
  subtitle,
  ctaLabel = 'Shop Now',
  to = '/shop',
  art = 'dropper',
  images,
  highlight,
  compact = false,
}) {
  const t = THEMES[theme] || THEMES.emerald;
  const collage = images?.length ? images : DEFAULT_COLLAGES[theme] || DEFAULT_COLLAGES.emerald;
  const cardRef = useRef(null);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-4.5, 4.5]), { stiffness: 180, damping: 20 });
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [4.5, -4.5]), { stiffness: 180, damping: 20 });

  const onMouseMove = (e) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const onMouseLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      initial={{ opacity: 0, y: 28, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      style={{
        rotateX,
        rotateY,
        transformPerspective: 1100,
        backgroundImage: t.bg,
        backgroundSize: '220% 220%',
      }}
      animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
      className={`relative overflow-hidden rounded-3xl ${t.text} ${
        compact ? 'p-6 sm:p-8' : 'p-7 sm:p-10'
      } shadow-xl hover:shadow-2xl transition-shadow duration-500 flex items-center justify-between gap-6`}
    >
      {/* Drifting glow orbs */}
      <motion.span
        aria-hidden="true"
        animate={{ x: [-40, 70, -40], y: [-25, 35, -25], scale: [1, 1.3, 1] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className={`absolute -left-12 -top-12 w-72 h-72 rounded-full blur-2xl pointer-events-none ${t.orb1}`}
      />
      <motion.span
        aria-hidden="true"
        animate={{ x: [40, -60, 40], y: [25, -35, 25], scale: [1.2, 0.85, 1.2] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        className={`absolute -right-12 -bottom-14 w-80 h-80 rounded-full blur-2xl pointer-events-none ${t.orb2}`}
      />

      {/* Dual undulating bottom wave ribbons for layered depth */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 1200 120"
        preserveAspectRatio="none"
        animate={{ x: [0, -90, 0] }}
        transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-0 left-0 w-[120%] h-16 pointer-events-none"
      >
        <path
          d="M0,60 C250,120 450,0 700,60 C950,120 1100,20 1200,60 L1200,120 L0,120 Z"
          fill={t.wave}
        />
      </motion.svg>
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 1200 120"
        preserveAspectRatio="none"
        animate={{ x: [-70, 10, -70] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-0 left-0 w-[120%] h-12 pointer-events-none opacity-80"
      >
        <path
          d="M0,80 C300,20 550,110 850,50 C1050,10 1150,80 1200,60 L1200,120 L0,120 Z"
          fill={t.wave}
        />
      </motion.svg>

      {/* Rising & twinkling particles */}
      {PARTICLES.map((pt, idx) => (
        <motion.span
          key={idx}
          aria-hidden="true"
          animate={{ y: [40, -180], opacity: [0, 0.95, 0], scale: [0.5, 1.4, 0.4] }}
          transition={{ duration: pt.dur * 0.85, repeat: Infinity, delay: pt.delay, ease: 'easeOut' }}
          style={{ left: pt.x, bottom: '-10px', width: pt.size, height: pt.size, backgroundColor: t.particle }}
          className="absolute rounded-full pointer-events-none"
        />
      ))}

      {/* Frequent diagonal light shimmer */}
      <motion.span
        aria-hidden="true"
        animate={{ x: ['-130%', '260%'] }}
        transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 1.4, ease: 'easeInOut' }}
        className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/40 to-transparent -skew-x-12 pointer-events-none"
      />

      {/* Left Copy */}
      <div className="relative z-10 max-w-md space-y-3">
        {badge && (
          <motion.span
            animate={{ scale: [1, 1.07, 1], y: [0, -3, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider shadow-sm ${t.badge}`}
          >
            <Sparkles className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '3.5s' }} /> {badge}
          </motion.span>
        )}
        <div className="space-y-1.5">
          <motion.h3
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className={`font-editorial leading-tight ${compact ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'}`}
          >
            {title}
          </motion.h3>
          <motion.span
            aria-hidden="true"
            animate={{ scaleX: [0.35, 1, 0.35], opacity: [0.4, 0.9, 0.4] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
            className="block h-[2px] w-24 origin-left rounded-full bg-current opacity-60"
          />
        </div>
        <p className={`text-xs sm:text-sm leading-relaxed ${t.sub}`}>{subtitle}</p>
        <div className="pt-1">
          <motion.div
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.94 }}
            animate={{ x: [0, 4, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            className="inline-block"
          >
            <Link
              to={to}
              className={`inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs uppercase tracking-widest font-semibold shadow-lg transition-colors ${t.btn}`}
            >
              {ctaLabel} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Right Colourful Multi-Image Collage + Floating Product Art */}
      <div className="relative z-10 hidden sm:flex items-center justify-center shrink-0 pr-2">
        {/* Expanding pulse ripples */}
        {[0, 0.8, 1.6].map((delay, idx) => (
          <motion.span
            key={idx}
            aria-hidden="true"
            animate={{ scale: [0.65, 1.7], opacity: [0.55, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, delay, ease: 'easeOut' }}
            className="absolute w-36 h-36 rounded-full border border-current opacity-45 pointer-events-none"
          />
        ))}

        {/* Counter-rotating orbital rings */}
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 180 180"
          animate={{ rotate: 360 }}
          transition={{ duration: 11, repeat: Infinity, ease: 'linear' }}
          className="absolute w-48 h-48 lg:w-56 lg:h-56 opacity-60 pointer-events-none"
        >
          <circle cx="90" cy="90" r="80" fill="none" stroke="currentColor" strokeWidth="1.4" strokeDasharray="6 10" />
          <circle cx="170" cy="90" r="4" fill="currentColor" />
        </motion.svg>
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 180 180"
          animate={{ rotate: -360 }}
          transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
          className="absolute w-40 h-40 lg:w-48 lg:h-48 opacity-40 pointer-events-none"
        >
          <circle cx="90" cy="90" r="66" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="22 12" />
          <circle cx="24" cy="90" r="3" fill="currentColor" />
        </motion.svg>

        {highlight && (
          <motion.div
            animate={{ y: [-8, 8, -8], rotate: [-5, 5, -5], scale: [1, 1.1, 1] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            className={`absolute -top-3 -right-1 z-30 px-3.5 py-1.5 rounded-full text-xs font-bold shadow-lg ${t.pill}`}
          >
            {highlight}
          </motion.div>
        )}

        {/* 3-Image Interactive Floating Photo Stack */}
        <div className={`relative flex items-center justify-center ${compact ? 'w-44 h-32' : 'w-52 h-40 lg:w-60 lg:h-44'}`}>
          {collage[0] && (
            <motion.div
              animate={{ y: [-10, 10, -10], rotate: [-10, -3, -10] }}
              whileHover={{ scale: 1.12, zIndex: 40 }}
              transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute left-0 top-2 w-20 h-24 lg:w-24 lg:h-28 rounded-2xl overflow-hidden border-2 border-white/90 shadow-xl bg-white"
            >
              <img src={collage[0]} alt="" className="w-full h-full object-cover" loading="lazy" />
            </motion.div>
          )}
          {collage[1] && (
            <motion.div
              animate={{ y: [8, -12, 8], rotate: [4, 11, 4] }}
              whileHover={{ scale: 1.12, zIndex: 40 }}
              transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute right-0 bottom-1 w-20 h-24 lg:w-24 lg:h-28 rounded-2xl overflow-hidden border-2 border-white/90 shadow-xl bg-white"
            >
              <img src={collage[1]} alt="" className="w-full h-full object-cover" loading="lazy" />
            </motion.div>
          )}
          {collage[2] && (
            <motion.div
              animate={{ y: [-12, 12, -12], scale: [1, 1.07, 1], rotate: [-2, 2, -2] }}
              whileHover={{ scale: 1.12, zIndex: 40 }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              className="relative z-20 w-24 h-28 lg:w-28 lg:h-34 rounded-2xl overflow-hidden border-2 border-white shadow-2xl bg-white"
            >
              <img src={collage[2]} alt="" className="w-full h-full object-cover" loading="lazy" />
            </motion.div>
          )}
          {/* Subtle floating ProductArt emblem */}
          <motion.div
            animate={{ y: [8, -8, 8], rotate: [-8, 8, -8] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -bottom-3 -left-3 z-30 w-12 h-12 drop-shadow-md pointer-events-none"
          >
            <ProductArt type={art} />
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
