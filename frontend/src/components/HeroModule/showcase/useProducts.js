import { useEffect, useState } from 'react';
import { SAMPLES } from './samples';

const ARTS = ['dropper', 'jar', 'tin', 'pump', 'tube', 'perfume', 'box'];
const nameOf = (v) => (typeof v === 'string' ? v : v?.name) || '';

export function toProduct(p, i) {
  const image = p.images?.[0];
  const price = Number(p.sellingPrice ?? p.price) || null;
  const regular = Number(p.regularPrice) || null;
  return {
    id: String(p._id || p.id || p.slug || i),
    _id: p._id,
    variants: p.variants,
    name: p.name,
    slug: p.slug,
    category: nameOf(p.category),
    subcategory: nameOf(p.subcategory),
    imageUrl: p.imageUrl || image?.url || (typeof image === 'string' ? image : null),
    art: ARTS[i % ARTS.length],
    price,
    regular: price && regular > price ? regular : null,
    soldOut: p.stock === 0,
  };
}

// A failed request hides the section instead of passing samples off as your products.
export function useProducts(url, override, sample) {
  const [list, setList] = useState(() => (url ? [] : SAMPLES.filter(sample)));
  useEffect(() => {
    if (override || !url) return undefined;
    const ctrl = new AbortController();
    fetch(url, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((j) => setList((Array.isArray(j) ? j : j.data || j.products || []).map(toProduct)))
      .catch(() => {});
    return () => ctrl.abort();
  }, [url, override]);
  return override ? override.map(toProduct) : list;
}
