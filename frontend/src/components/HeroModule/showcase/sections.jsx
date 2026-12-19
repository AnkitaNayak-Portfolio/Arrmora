import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { tilt } from '../hero/tilt';
import { Card, EASE, Filters, Grid, Head, Picture, Price, linkTo, off, rupees, tone, useFilter } from './parts';

export function Trending({ items, onAddToCart }) {
  const f = useFilter(items);
  return (
    <section className="as-section" aria-label="Trending products">
      <Head title="Trending now" text="What people are reaching for." />
      <Filters f={f} />
      <Grid key={`${f.cat}-${f.sub}`} items={f.shown} onAddToCart={onAddToCart} />
    </section>
  );
}

export function BestSellers({ items }) {
  const f = useFilter(items);
  const [picked, setPicked] = useState(null);
  const still = useReducedMotion();
  const top = f.shown.slice(0, 8);
  const p = top.find((x) => x.id === picked) || top[0];
  if (!p) return null;
  return (
    <section className="as-band as-best" aria-label="Best sellers">
      <div className="as-section">
        <Head title="Best sellers" text="Pick a name to see it up close." />
        <Filters f={f} />
        <div className="as-best__grid">
          <Link to={linkTo(p)} className={`as-spot ${tone(p)}`} aria-label={`View ${p.name}`} {...(still ? {} : tilt)}>
            <span className="as-spot__ring" />
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={p.id} className="as-spot__item" initial={still ? false : { opacity: 0, y: 60, scale: 0.85 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -50, scale: 0.9 }} transition={{ duration: still ? 0 : 0.4, ease: EASE }}>
                <Picture p={p} />
              </motion.span>
            </AnimatePresence>
            <span className="as-spot__info">
              <span><b>{p.name}</b><Price p={p} /></span>
              <i aria-hidden="true"><ArrowRight /></i>
            </span>
          </Link>
          <ol className="as-list">
            {top.map((item, i) => (
              <motion.li key={item.id} initial={{ opacity: 0, x: 60 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: i * 0.09, ease: EASE }}>
                <button type="button" aria-pressed={item.id === p.id} onClick={() => setPicked(item.id)} onMouseEnter={() => setPicked(item.id)} onFocus={() => setPicked(item.id)}>
                  <span className="as-rank">{i + 1}</span>
                  <span className={`as-thumb ${tone(item)}`}><Picture p={item} /></span>
                  <span className="as-list__text"><b>{item.name}</b><small>{item.subcategory || item.category}</small></span>
                  <Price p={item} />
                </button>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function NewArrivals({ items, onAddToCart }) {
  const f = useFilter(items);
  return (
    <section className="as-section" aria-label="New arrivals">
      <Head title="New arrivals" text="Just added to the shelf." />
      <Filters f={f} />
      <Grid key={`${f.cat}-${f.sub}`} items={f.shown} onAddToCart={onAddToCart} isNew first={8} />
    </section>
  );
}

function useMidnightCountdown() {
  const [left, setLeft] = useState('');
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(23, 59, 59, 999);
      const s = Math.max(0, Math.floor((end - now) / 1000));
      const hh = String(Math.floor(s / 3600)).padStart(2, '0');
      const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
      const ss = String(s % 60).padStart(2, '0');
      setLeft(`${hh}:${mm}:${ss}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return left;
}

export function Sale({ items, onAddToCart }) {
  const f = useFilter(items);
  const still = useReducedMotion();
  const rail = useRef(null);
  const [hovered, setHovered] = useState(false);
  const [edge, setEdge] = useState({ start: true, end: true });
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(1);
  const countdown = useMidnightCountdown();
  const best = items.reduce((a, b) => (off(b) > off(a) ? b : a), items[0]);
  const sorted = [...f.shown].sort((a, b) => off(b) - off(a));

  const check = () => {
    const el = rail.current;
    if (!el) return;
    const maxScroll = Math.max(1, el.scrollWidth - el.clientWidth);
    const totalPages = Math.max(1, Math.ceil(el.scrollWidth / Math.max(1, el.clientWidth * 0.85)));
    setPages(totalPages);
    setPage(Math.min(totalPages - 1, Math.round((el.scrollLeft / maxScroll) * (totalPages - 1))));
    setEdge({
      start: el.scrollLeft < 4,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
    });
  };

  useEffect(() => {
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, [sorted.length]);

  useEffect(() => {
    if (still || hovered || sorted.length <= 1) return undefined;
    const id = setInterval(() => {
      const el = rail.current;
      if (!el || el.scrollWidth <= el.clientWidth + 4) return;
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 8) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: el.clientWidth * 0.55, behavior: 'smooth' });
      }
    }, 3500);
    return () => clearInterval(id);
  }, [still, hovered, sorted.length]);

  const move = (dir) => {
    const el = rail.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.75, behavior: still ? 'auto' : 'smooth' });
  };

  const jumpTo = (pIdx) => {
    const el = rail.current;
    if (!el || pages <= 1) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    el.scrollTo({ left: (pIdx / (pages - 1)) * maxScroll, behavior: still ? 'auto' : 'smooth' });
  };

  return (
    <section className="as-band as-sale" aria-label="Sale">
      <div className="as-section">
        <motion.div className="as-banner" initial="hidden" whileInView="shown" viewport={{ once: true, amount: 0.4 }} variants={{ hidden: { opacity: 0, scale: 0.94 }, shown: { opacity: 1, scale: 1, transition: { duration: 0.9, ease: EASE } } }}>
          <div>
            <div className="as-sale__eyebrow">
              <span>Limited Harvest Archive</span>
              {countdown && <b>Ends in {countdown}</b>}
            </div>
            <h2>Seasonal Sale</h2>
            <p>{items.length} botanical formulations reduced. Highest saving: {off(best)}% off on {best.name} (save {rupees(best.regular - best.price)}).</p>
            <Link to="/shop" className="as-sale__cta">Explore All Deals <ArrowRight /></Link>
          </div>
          <div className="as-upto"><span>Up to</span><motion.b variants={{ hidden: { y: 80, opacity: 0 }, shown: { y: 0, opacity: 1, transition: { delay: 0.35, duration: 0.9, ease: EASE } } }}>{off(best)}%</motion.b><span>off</span></div>
        </motion.div>
        <div className="as-sale__bar">
          <Filters f={f} />
          {!(edge.start && edge.end) && (
            <div className="as-sale__arrows">
              <button type="button" className="as-arrow" onClick={() => move(-1)} disabled={edge.start} aria-label="Previous sale products"><ChevronLeft /></button>
              <button type="button" className="as-arrow" onClick={() => move(1)} disabled={edge.end} aria-label="Next sale products"><ChevronRight /></button>
            </div>
          )}
        </div>
        <ul
          key={`${f.cat}-${f.sub}`}
          className="as-rail"
          ref={rail}
          onScroll={check}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocus={() => setHovered(true)}
          onBlur={() => setHovered(false)}
        >
          {sorted.map((p, i) => (
            <Card key={p.id} p={p} index={i} onAddToCart={onAddToCart} sale />
          ))}
        </ul>
        {pages > 1 && (
          <div className="as-sale__dots" role="tablist" aria-label="Sale slide pages">
            {Array.from({ length: pages }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                className={idx === page ? 'is-on' : ''}
                aria-label={`Go to sale slide ${idx + 1}`}
                aria-selected={idx === page}
                onClick={() => jumpTo(idx)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

