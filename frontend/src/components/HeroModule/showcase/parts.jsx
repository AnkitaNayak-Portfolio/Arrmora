import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import ProductArt from '../hero/ProductArt';
import { tilt } from '../hero/tilt';
import { ROUTES } from '../hero/config';

export const EASE = [0.22, 0.8, 0.2, 1];
export const rupees = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
export const off = (p) => (p.regular && p.price ? Math.round((1 - p.price / p.regular) * 100) : 0);
export const linkTo = (p) => (p.slug ? ROUTES.product(p.slug) : ROUTES.shop);
const TONE = { dropper: 'green', jar: 'gold', tin: 'clay', pump: 'rose', tube: 'sage', perfume: 'rose', box: 'green' };
export const tone = (p) => `as-tone--${TONE[p.art]}`;

export const Picture = ({ p }) => (p.imageUrl
  ? <img src={p.imageUrl} alt="" loading="lazy" decoding="async" />
  : <ProductArt type={p.art} hue={p.hue} />);

export const Price = ({ p }) => (p.price
  ? <span className="as-price">{rupees(p.price)}{p.regular && <s>{rupees(p.regular)}</s>}</span>
  : null);

export function useFilter(items) {
  const [[cat, sub], set] = useState(['', '']);
  const unique = (list) => [...new Set(list.filter(Boolean))];
  const cats = unique(items.map((p) => p.category));
  const subs = cat ? unique(items.filter((p) => p.category === cat).map((p) => p.subcategory)) : [];
  const shown = items.filter((p) => (!cat || p.category === cat) && (!sub || p.subcategory === sub));
  return { cat, sub, cats, subs, shown, set };
}

function Chips({ values, value, onPick, all, small }) {
  const id = useId();
  const still = useReducedMotion();
  return (
    <LayoutGroup id={id}>
      <div className={`as-chips${small ? ' as-chips--small' : ''}`}>
        {['', ...values].map((v) => (
          <button type="button" key={v || all} aria-pressed={value === v} onClick={() => onPick(v)}>
            {value === v && <motion.span layoutId="chip" className="as-chip-bg" transition={{ duration: still ? 0 : 0.4, ease: EASE }} />}
            {v || all}
          </button>
        ))}
      </div>
    </LayoutGroup>
  );
}

export function Filters({ f }) {
  if (f.cats.length < 2) return null;
  return (
    <div className="as-filters">
      <Chips values={f.cats} value={f.cat} all="All categories" onPick={(c) => f.set([c, ''])} />
      {f.subs.length > 1 && (
        <motion.div key={f.cat} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
          <Chips small values={f.subs} value={f.sub} all={`All ${f.cat.toLowerCase()}`} onPick={(s) => f.set([f.cat, s])} />
        </motion.div>
      )}
    </div>
  );
}

export function Head({ title, text }) {
  return (
    <motion.header className="as-head" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.6 }} transition={{ duration: 0.9, ease: EASE }}>
      <div><h2>{title}</h2><p>{text}</p></div>
      <Link className="as-all" to={ROUTES.shop}>View all products <ArrowRight /></Link>
    </motion.header>
  );
}

// Every card has the same rows, so pictures, names, prices and buttons line up across the grid.
export function Card({ p, index, onAddToCart, sale, isNew }) {
  const still = useReducedMotion();
  const [added, setAdded] = useState(false);
  const percent = off(p);

  const handleAdd = () => {
    onAddToCart(p);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <motion.li
      layout={still ? false : 'position'}
      initial={still ? false : { opacity: 0, y: 36, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={still ? undefined : { y: -6 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, delay: (index % 4) * 0.08, ease: EASE }}
    >
      <article className={`as-card ${tone(p)}`} {...(still ? {} : tilt)}>
        {percent > 0 ? (
          <span className={`as-badge${sale ? ' as-badge--big' : ''}`}><b>{percent}%</b> off</span>
        ) : isNew ? (
          <span className="as-badge as-badge--new">New</span>
        ) : null}
        <Link to={linkTo(p)} className="as-card__link">
          <span className="as-card__stage"><Picture p={p} /></span>
          <span className="as-card__body">
            <span className="as-card__cat">{p.subcategory || p.category}</span>
            <span className="as-card__name">{p.name}</span>
            <Price p={p} />
            {sale && percent > 0 && (
              <span className="as-save">Save {rupees(p.regular - p.price)} ({percent}% OFF)</span>
            )}
          </span>
        </Link>
        {p.soldOut ? <span className="as-add as-add--off">Out of stock</span>
          : onAddToCart && !p.sample
            ? (
              <motion.button
                type="button"
                className={`as-add${added ? ' as-add--done' : ''}`}
                whileTap={still ? undefined : { scale: 0.96 }}
                onClick={handleAdd}
              >
                {added ? 'Added ✓' : 'Add to cart'}
              </motion.button>
            )
            : <Link className="as-add" to={linkTo(p)}>{p.slug ? 'View product' : 'Shop now'}</Link>}
      </article>
    </motion.li>
  );
}

export function Grid({ items, onAddToCart, sale, isNew, first = 8 }) {
  const [all, setAll] = useState(false);
  return (
    <>
      <ul className="as-grid">
        {(all ? items : items.slice(0, first)).map((p, i) => <Card key={p.id} p={p} index={i} onAddToCart={onAddToCart} sale={sale} isNew={isNew} />)}
      </ul>
      {items.length > first && (
        <button type="button" className="as-more" onClick={() => setAll(!all)}>{all ? 'Show fewer' : `Show all ${items.length}`}</button>
      )}
    </>
  );
}
