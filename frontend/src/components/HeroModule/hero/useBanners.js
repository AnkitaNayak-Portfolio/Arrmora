import { useEffect, useState } from 'react';
import { BANNERS_URL, DEFAULT_DURATION_MS, ROUTES } from './config';
import { DEFAULT_SCENES } from './scenes';

const THEMES = ['ivory', 'forest', 'earth', 'sage'];
const LAYOUTS = ['trio', 'solo', 'collection'];
const ARTS = ['dropper', 'jar', 'tin', 'pump'];

// Only same-site paths or http(s) URLs may become links.
export const safeLink = (to, fallback) =>
  typeof to === 'string' && /^(\/(?![/\\])|https?:\/\/)/i.test(to.trim()) ? to.trim() : fallback;

const cta = (c, label, to) => ({ label: c?.label || label, to: safeLink(c?.to ?? c?.link, to) });

/** Maps one `banners` document to a hero scene. Adjust field names here to match your model. */
export function toScene(b, i) {
  const products = (b.products || []).slice(0, 4).map((p, j) => ({
    name: p.name || 'Product',
    slug: p.slug,
    imageUrl: p.imageUrl || p.images?.[0]?.url || p.images?.[0],
    collectionSlug: p.collectionSlug,
    art: ARTS.includes(p.art) ? p.art : ARTS[j % 4],
  }));
  const headline = b.headline || b.title || '';
  return {
    id: String(b._id || b.id || i),
    theme: THEMES.includes(b.theme) ? b.theme : THEMES[i % 4],
    layout: LAYOUTS.includes(b.layout) ? b.layout : products.length > 3 ? 'collection' : products.length > 1 ? 'trio' : 'solo',
    name: b.name || headline,
    word: b.word,
    intro: b.intro || b.subtitle,
    headline,
    description: b.description,
    promo: b.promoText ? { text: b.promoText, to: safeLink(b.promoLink, ROUTES.shop) } : null,
    primaryCta: cta(b.primaryCta, 'Explore Collection', ROUTES.shop),
    secondaryCta: cta(b.secondaryCta, 'Discover Our Story', ROUTES.about),
    image: b.imageUrl || b.image?.url || (typeof b.image === 'string' ? b.image : null),
    video: b.videoUrl || b.video?.url || null,
    durationMs: Math.min(Math.max(Number(b.durationMs) || DEFAULT_DURATION_MS, 3000), 30000),
    products,
  };
}

const fallback = DEFAULT_SCENES.map((s) => ({ durationMs: DEFAULT_DURATION_MS, ...s }));

export function useBanners(override) {
  const [scenes, setScenes] = useState(override?.length ? null : BANNERS_URL ? null : fallback);
  useEffect(() => {
    if (override?.length) { setScenes(prepare(override)); return undefined; }
    if (!BANNERS_URL) return undefined;
    const ctrl = new AbortController();
    const timeout = setTimeout(() => { ctrl.abort(); setScenes(fallback); }, 2500);
    fetch(BANNERS_URL, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((json) => {
        const list = Array.isArray(json) ? json : json.data || json.banners || [];
        const next = prepare(list);
        setScenes(next.length ? next : fallback);
      })
      .catch(() => { if (!ctrl.signal.aborted) setScenes(fallback); })
      .finally(() => clearTimeout(timeout));
    return () => { clearTimeout(timeout); ctrl.abort(); };
  }, [override]);
  return scenes;
}

const prepare = (list) =>
  list.filter((b) => b.isActive !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map(toScene);
