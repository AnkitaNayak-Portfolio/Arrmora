# ARRMORA hero: integration

Self-contained. Adds one folder and changes one line of the homepage. No global CSS, header, footer, route or admin changes.

## Install
1. Copy `hero/` to `frontend/src/components/hero/`.
2. `npm i framer-motion lucide-react @fontsource/cormorant-garamond`
3. In the Home page, replace the current hero component with:
   `import HeroSection from '../../components/hero';` and `<HeroSection />`

It must render inside your React Router. It sizes itself to the screen height left below your header.

## Check in `config.js` (these are assumptions)
- Routes: `/shop`, `/about`, `/product/:slug`, `/category/:slug`
- `BANNERS_URL` is `null`, so the four built-in scenes show. The documentation lists a `banners` collection but no banner endpoint; set the URL your backend really has.

## Banner fields read (rename in `useBanners.js` to match your model)
isActive, order, durationMs, headline|title, intro|subtitle, description, theme (ivory|forest|earth|sage),
layout (trio|solo|collection), word, imageUrl, videoUrl, promoText, promoLink,
primaryCta{label,to}, secondaryCta{label,to}, products[{name,slug,imageUrl,collectionSlug}] (up to 4)

A banner's image or video is shown in the product area. Once your admin banners load, they replace the built-in scenes.

## Products
The bottles are illustrated stand-ins. They link to the shop until a product has a `slug`; give it `imageUrl`
(a transparent WebP or PNG works best) to show the real photo.
