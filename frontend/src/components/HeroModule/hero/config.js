// The ONLY file to edit when wiring the hero to your site.
export const ROUTES = {
  shop: '/shop',
  about: '/about',
  product: (slug) => `/product/${slug}`,
  collection: (slug) => `/shop?category=${slug}`,
};
// Endpoint returning the admin-managed banners. null = use the built-in scenes.
export const BANNERS_URL = null; // e.g. `${import.meta.env.VITE_API_URL}/api/v1/banners`
export const DEFAULT_DURATION_MS = 7000;
