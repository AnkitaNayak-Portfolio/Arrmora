import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { ChevronLeft, ChevronRight } from './icons';
import './hero.css';
import logo from './assets/logo.webp';
import ProductArt from './ProductArt';
import { Branch, Drift } from './Botanicals';
import { useBanners } from './useBanners';
import { ROUTES } from './config';

const EASE = [0.22, 0.8, 0.2, 1];

// Leaf-shaped window the next scene grows through.
const leafClip = (scale) => {
  const pts = [];
  for (let side = 1; side >= -1; side -= 2) {
    for (let i = 0; i < 24; i += 1) {
      const t = side === 1 ? i / 24 : 1 - i / 24;
      const u = (t - 0.5) * scale;
      const v = side * Math.sin(Math.PI * t) ** 0.85 * 0.3 * scale;
      pts.push(`${(62 + (u + v) * 72).toFixed(1)}% ${(52 + (v - u) * 72).toFixed(1)}%`);
    }
  }
  return `polygon(${pts.join(',')})`;
};

function SmartLink({ to, children, ...rest }) {
  return /^https?:/i.test(to)
    ? <a href={to} {...rest}>{children}</a>
    : <Link to={to} {...rest}>{children}</Link>;
}

function Product({ p, index, still, showName }) {
  const to = p.slug ? ROUTES.product(p.slug) : ROUTES.shop;
  return (
    <motion.div
      className={`ah-product ah-product--${index}`}
      initial={still ? false : { opacity: 0, y: 70, rotate: index % 2 ? 6 : -6, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
      transition={{ delay: 0.45 + index * 0.16, duration: 1.3, ease: EASE }}
    >
      <SmartLink to={to} className="ah-product__link" aria-label={p.slug ? `View ${p.name}` : `Shop ${p.name}`}>
        <span className="ah-product__float">
          {p.imageUrl ? <img src={p.imageUrl} alt="" decoding="async" /> : <ProductArt type={p.art} />}
        </span>
        <span className="ah-shadow" />
      </SmartLink>
      {showName && (
        <SmartLink className="ah-collection-link" to={p.collectionSlug ? ROUTES.collection(p.collectionSlug) : to}>{p.name}</SmartLink>
      )}
    </motion.div>
  );
}

function Scene({ s, still, first }) {
  const words = s.headline.split(' ');
  const Heading = first ? 'h1' : 'h2';
  const rise = (delay) => ({
    initial: still ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { delay, duration: 0.9, ease: EASE },
  });
  return (
    <div className={`ah-scene ah-scene--${s.layout}`}>
      <div className="ah-copy">
        {s.intro && <motion.p className="ah-intro" {...rise(0.3)}>{s.intro}</motion.p>}
        <Heading className="ah-headline" aria-label={s.headline}>
          {words.map((w, i) => (
            <span className="ah-word" key={i} aria-hidden="true">
              <motion.span initial={still ? false : { y: '110%' }} animate={{ y: 0 }} transition={{ delay: 0.42 + i * 0.11, duration: 1.05, ease: EASE }}>{w}</motion.span>
            </span>
          ))}
        </Heading>
        {s.description && <motion.p className="ah-desc" {...rise(0.85)}>{s.description}</motion.p>}
        <motion.div className="ah-ctas" {...rise(1)}>
          <SmartLink className="ah-btn ah-btn--solid" to={s.primaryCta.to}>{s.primaryCta.label}</SmartLink>
          <SmartLink className="ah-btn ah-btn--line" to={s.secondaryCta.to}>{s.secondaryCta.label}</SmartLink>
        </motion.div>
        {s.promo && <SmartLink className="ah-promo" to={s.promo.to}>{s.promo.text}</SmartLink>}
      </div>
      <div className="ah-stage">
        {s.layout === 'trio' && !s.image && !s.video && (
          <motion.img className="ah-crest" src={logo} alt="ARRMORA Organic" initial={still ? false : { opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.25, duration: 1.4, ease: EASE }} />
        )}
        {s.layout === 'solo' && <span className="ah-halo" />}
        {s.word && <span className="ah-ghost" aria-hidden="true">{s.word}</span>}
        {s.layout === 'solo' && <span className="ah-ripples" aria-hidden="true"><i /><i /><i /></span>}
        {s.image && <img className="ah-media" src={s.image} alt={s.headline} />}
        <div className="ah-products">
          {s.products.map((p, i) => <Product key={`${p.name}${i}`} p={p} index={i} still={still} showName={s.layout === 'collection'} />)}
        </div>
      </div>
    </div>
  );
}

export default function HeroSection({ banners }) {
  const scenes = useBanners(banners);
  const still = !!useReducedMotion();
  const root = useRef(null);
  const [[index, turn], setState] = useState([0, 0]);
  const [held, setHeld] = useState(false); // keyboard focus or pointer on a product
  const [away, setAway] = useState(false); // tab hidden or hero scrolled away
  const [offset, setOffset] = useState(0);
  const remaining = useRef(0);

  const count = scenes?.length || 0;
  const i = count ? index % count : 0;
  const scene = scenes?.[i];
  const running = count > 1 && !held && !away && !still;

  const go = useCallback((n) => setState(([, t]) => [((n % count) + count) % count, t + 1]), [count]);

  // Fill exactly what is left of the first screen below the site's header.
  useLayoutEffect(() => {
    const measure = () => setOffset(Math.max(0, Math.round((root.current?.getBoundingClientRect().top ?? 0) + window.scrollY)));
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [count]);

  useEffect(() => {
    let visible = true;
    const sync = () => setAway(document.hidden || !visible);
    const io = new IntersectionObserver(([e]) => { visible = e.intersectionRatio > 0.25; sync(); }, { threshold: [0, 0.26] });
    if (root.current) io.observe(root.current);
    document.addEventListener('visibilitychange', sync);
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', sync); };
  }, [count]);

  useEffect(() => { remaining.current = scene?.durationMs || 0; }, [turn, scene?.id]);
  useEffect(() => {
    if (!running) return undefined;
    const started = performance.now();
    const timer = setTimeout(() => go(i + 1), remaining.current);
    return () => { clearTimeout(timer); remaining.current = Math.max(0, remaining.current - (performance.now() - started)); };
  }, [running, turn, i, go]);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 40, damping: 18 });
  const sy = useSpring(my, { stiffness: 40, damping: 18 });
  const farX = useTransform(sx, (v) => v * 26);
  const farY = useTransform(sy, (v) => v * 16);
  const nearX = useTransform(sx, (v) => v * -12);
  const nearY = useTransform(sy, (v) => v * -8);

  const onMove = (e) => {
    if (still || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const swipe = useRef(null);
  const onDown = (e) => { swipe.current = e.pointerType === 'touch' ? [e.clientX, e.clientY] : null; };
  const onUp = (e) => {
    if (!swipe.current) return;
    const dx = e.clientX - swipe.current[0];
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - swipe.current[1]) * 1.5) go(i + (dx < 0 ? 1 : -1));
  };

  const style = { '--ah-offset': `${offset}px` };
  if (!scene) return <section ref={root} className="ah-hero ah-hero--ivory" style={style} aria-busy="true" />;

  return (
    <section
      ref={root}
      className={`ah-hero ah-hero--${scene.theme}${running ? '' : ' is-paused'}`}
      style={style}
      aria-roledescription="carousel"
      aria-label="ARRMORA highlights"
      onPointerMove={onMove}
      onPointerDown={onDown}
      onPointerUp={onUp}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1); }}
      onFocus={(e) => { if (e.target.matches(':focus-visible') && !e.target.closest('.ah-controls')) setHeld(true); }}
      onBlur={() => setHeld(false)}
    >
      <AnimatePresence initial={false}>
        <motion.div
          key={`${scene.id}-${turn}`}
          className={`ah-layer ah-theme-${scene.theme} ah-layout-${scene.layout}`}
          custom={still}
          initial={still ? { opacity: 0 } : { clipPath: leafClip(0.01), zIndex: 2 }}
          animate={still ? { opacity: 1 } : { clipPath: leafClip(4.6), zIndex: 2, transitionEnd: { clipPath: 'none' } }}
          exit={{ opacity: 0.99, zIndex: 1, transition: { duration: still ? 0.4 : 1.5 } }}
          transition={{ duration: still ? 0.4 : 1.5, ease: [0.65, 0, 0.3, 1] }}
        >
          <motion.div className="ah-bg" initial={still ? false : { scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 2.6, ease: EASE }} />
          <span className="ah-rays" />
          <motion.div className="ah-far" style={{ x: farX, y: farY }}>
            <Branch className="ah-branch--tl" />
            <Branch className="ah-branch--br" flip />
            <Drift kind={scene.layout === 'solo' && scene.theme === 'earth' ? 'seed' : 'leaf'} />
          </motion.div>
          <motion.div className="ah-near" style={{ x: nearX, y: nearY }}>
            <Scene s={scene} still={still} first={i === 0} />
          </motion.div>
        </motion.div>
      </AnimatePresence>

      {count > 1 && (
        <div className="ah-controls">
          <button type="button" className="ah-ctl" onClick={() => go(i - 1)} aria-label="Previous scene"><ChevronLeft /></button>
          <div className="ah-dots">
            {scenes.map((s, n) => (
              <button type="button" key={s.id} className={`ah-dot${n === i ? ' is-on' : ''}`} onClick={() => go(n)} aria-label={`Show scene ${n + 1}: ${s.name}`} aria-current={n === i}>
                <span>{n === i && <b key={turn} style={{ animationDuration: `${s.durationMs}ms` }} />}</span>
              </button>
            ))}
          </div>
          <button type="button" className="ah-ctl" onClick={() => go(i + 1)} aria-label="Next scene"><ChevronRight /></button>
        </div>
      )}
    </section>
  );
}
