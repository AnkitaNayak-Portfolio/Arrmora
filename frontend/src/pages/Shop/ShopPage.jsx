import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { LayoutGrid, List, X, Sparkles, Tag, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../../services/api';
import ProductCard from '../../components/ProductCard';
import ProductArt from '../../components/HeroModule/hero/ProductArt';
import { formatPrice } from '../../utils/format';

const SHOP_BANNER_THEMES = {
  emerald: {
    bg: 'linear-gradient(135deg, #0d3b26 0%, #1d6f49 45%, #124d33 75%, #2e8b57 100%)',
    text: 'text-[#FAF8F5]',
    sub: 'text-[#FAF8F5]/85',
    eyebrow: 'text-[#FFE2A6]',
    eyebrowText: 'ARRMORA Organic Atelier',
    orb1: 'bg-[#57C284]/40',
    orb2: 'bg-[#FFD37A]/30',
    pill: 'bg-[#FFE2A6]/20 border-[#FFE2A6]/50 text-[#FFE2A6]',
    ring: '#FFE2A6',
    wave: 'rgba(255, 226, 166, 0.14)',
  },
  lavender: {
    bg: 'linear-gradient(135deg, #efe3ff 0%, #cfaeff 45%, #a875f5 75%, #e3cdff 100%)',
    text: 'text-[#23143D]',
    sub: 'text-[#3F2966]',
    eyebrow: 'text-[#4B238A]',
    eyebrowText: 'Just Landed · Fresh Harvest',
    orb1: 'bg-[#9353FF]/40',
    orb2: 'bg-white/75',
    pill: 'bg-[#23143D] border-[#23143D] text-[#F1E8FF]',
    ring: '#4B238A',
    wave: 'rgba(35, 20, 61, 0.08)',
  },
  terracotta: {
    bg: 'linear-gradient(135deg, #ef5b2d 0%, #c9381b 45%, #8a1f0e 75%, #e65127 100%)',
    text: 'text-[#FFF7F2]',
    sub: 'text-[#FFF7F2]/90',
    eyebrow: 'text-[#FFE2A6]',
    eyebrowText: 'Limited Harvest Archive · Up to 35% Off',
    orb1: 'bg-[#FF9F68]/45',
    orb2: 'bg-[#FFD166]/35',
    pill: 'bg-[#FFE2A6] border-[#FFE2A6] text-[#7D1E0E]',
    ring: '#FFE2A6',
    wave: 'rgba(255, 226, 166, 0.16)',
  },
  saffron: {
    bg: 'linear-gradient(135deg, #fff5d6 0%, #ffd97d 45%, #ffb74d 75%, #ffe69a 100%)',
    text: 'text-[#2B200B]',
    sub: 'text-[#4D3812]',
    eyebrow: 'text-[#7D4E0D]',
    eyebrowText: 'Cold-Pressed Botanical Hair Care',
    orb1: 'bg-[#FF8F33]/35',
    orb2: 'bg-[#FFFDF5]/80',
    pill: 'bg-[#2B200B] border-[#2B200B] text-[#FFE2A6]',
    ring: '#8C5E14',
    wave: 'rgba(43, 32, 11, 0.08)',
  },
  rose: {
    bg: 'linear-gradient(135deg, #fde8f0 0%, #f7b6cf 45%, #e67aa3 75%, #fad1e1 100%)',
    text: 'text-[#3A1424]',
    sub: 'text-[#5A2038]',
    eyebrow: 'text-[#7D2248]',
    eyebrowText: '90-Day Macerated Parfums & Attars',
    orb1: 'bg-[#FF6B9D]/35',
    orb2: 'bg-white/75',
    pill: 'bg-[#3A1424] border-[#3A1424] text-[#FCE5EE]',
    ring: '#7D2248',
    wave: 'rgba(58, 20, 36, 0.08)',
  },
  royal: {
    bg: 'linear-gradient(135deg, #162952 0%, #2a4f96 45%, #18305e 75%, #3b6cc4 100%)',
    text: 'text-[#F7FAFF]',
    sub: 'text-[#F7FAFF]/85',
    eyebrow: 'text-[#FFE2A6]',
    eyebrowText: 'Single-Origin Ceremonial Teas',
    orb1: 'bg-[#639BFF]/40',
    orb2: 'bg-[#FFE2A6]/30',
    pill: 'bg-[#FFE2A6] border-[#FFE2A6] text-[#131F38]',
    ring: '#FFE2A6',
    wave: 'rgba(255, 226, 166, 0.14)',
  },
};

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');

  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || 'newest';
  const search = searchParams.get('search') || '';
  const inStock = searchParams.get('inStock') || '';
  const sale = searchParams.get('sale') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const rating = searchParams.get('rating') || '';
  const page = Number(searchParams.get('page') || 1);

  const priceKey = minPrice || maxPrice ? `${minPrice}-${maxPrice}` : '';

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.categories || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .get('/products', {
        params: { category, sort, search, inStock, sale, minPrice, maxPrice, rating, page, limit: 12 },
      })
      .then(({ data }) => {
        setProducts(data.products || []);
        setPagination(data.pagination || { page: 1, pages: 1, total: 0 });
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [category, sort, search, inStock, sale, minPrice, maxPrice, rating, page]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.set('page', '1');
    setSearchParams(next);
  };

  const setPriceRange = (val) => {
    const next = new URLSearchParams(searchParams);
    if (!val) {
      next.delete('minPrice');
      next.delete('maxPrice');
    } else {
      const [min, max] = val.split('-');
      if (min) next.set('minPrice', min);
      else next.delete('minPrice');
      if (max) next.set('maxPrice', max);
      else next.delete('maxPrice');
    }
    next.set('page', '1');
    setSearchParams(next);
  };

  const activeCategoryObj = categories.find((c) => c.slug === category);
  const activeCategoryName = activeCategoryObj?.name;
  const isNewArrivalsView = !category && !sale && !search && sort === 'newest' && searchParams.has('sort');
  const bannerThemeKey =
    sale === 'true'
      ? 'terracotta'
      : isNewArrivalsView
        ? 'lavender'
        : category === 'organic-hair-rituals'
          ? 'saffron'
          : category === 'artisanal-fragrances'
            ? 'rose'
            : category === 'wellness-tea'
              ? 'royal'
              : 'emerald';
  const bt = SHOP_BANNER_THEMES[bannerThemeKey];
  const hasFilters = Boolean(category || search || inStock || sale || minPrice || maxPrice || rating);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Luxury Animated Atelier Header Banner */}
      <motion.div
        key={bannerThemeKey}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0, backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
        transition={{ duration: 0.55, backgroundPosition: { duration: 9, repeat: Infinity, ease: 'easeInOut' } }}
        style={{ backgroundImage: bt.bg, backgroundSize: '220% 220%' }}
        className={`relative overflow-hidden rounded-3xl ${bt.text} px-6 sm:px-10 py-7 sm:py-9 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl`}
      >
        {/* Drifting ambient glows */}
        <motion.div
          animate={{ x: [-30, 50, -30], y: [-15, 25, -15], scale: [1, 1.2, 1] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          className={`absolute -left-16 -top-16 w-72 h-72 rounded-full blur-2xl pointer-events-none ${bt.orb1}`}
        />
        <motion.div
          animate={{ x: [30, -45, 30], y: [15, -25, 15], scale: [1.15, 0.9, 1.15] }}
          transition={{ duration: 8.5, repeat: Infinity, ease: 'easeInOut' }}
          className={`absolute -right-12 -bottom-20 w-80 h-80 rounded-full blur-2xl pointer-events-none ${bt.orb2}`}
        />

        {/* Dual undulating bottom wave ribbons */}
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          animate={{ x: [0, -90, 0] }}
          transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-0 left-0 w-[120%] h-14 pointer-events-none"
        >
          <path
            d="M0,60 C250,120 450,0 700,60 C950,120 1100,20 1200,60 L1200,120 L0,120 Z"
            fill={bt.wave}
          />
        </motion.svg>
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          animate={{ x: [-70, 10, -70] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-0 left-0 w-[120%] h-10 pointer-events-none opacity-80"
        >
          <path
            d="M0,80 C300,20 550,110 850,50 C1050,10 1150,80 1200,60 L1200,120 L0,120 Z"
            fill={bt.wave}
          />
        </motion.svg>

        {/* Rising botanical particles */}
        {[10, 24, 38, 54, 70, 84].map((leftPct, idx) => (
          <motion.span
            key={leftPct}
            aria-hidden="true"
            animate={{ y: [30, -140], opacity: [0, 0.85, 0], scale: [0.6, 1.25, 0.5] }}
            transition={{ duration: 4 + (idx % 3) * 0.7, repeat: Infinity, delay: idx * 0.5, ease: 'easeOut' }}
            style={{ left: `${leftPct}%`, bottom: '-8px', backgroundColor: bt.ring }}
            className="absolute w-1.5 h-1.5 rounded-full pointer-events-none"
          />
        ))}

        {/* Rotating subtle orbital ring */}
        <motion.svg
          viewBox="0 0 200 200"
          animate={{ rotate: 360 }}
          transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
          className="absolute right-6 -top-14 w-56 h-56 opacity-40 pointer-events-none"
        >
          <circle cx="100" cy="100" r="88" fill="none" stroke={bt.ring} strokeWidth="1.2" strokeDasharray="5 10" />
          <circle cx="100" cy="100" r="68" fill="none" stroke={bt.ring} strokeWidth="0.9" strokeDasharray="24 14" />
          <circle cx="188" cy="100" r="3.5" fill={bt.ring} />
        </motion.svg>

        {/* Subtle diagonal light sweep */}
        <motion.div
          animate={{ x: ['-120%', '230%'] }}
          transition={{ duration: 2.8, repeat: Infinity, repeatDelay: 1.8, ease: 'easeInOut' }}
          className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent -skew-x-12 pointer-events-none"
        />

        <div className="relative z-10 space-y-1.5">
          <p className={`text-[11px] uppercase tracking-[0.26em] font-semibold flex items-center gap-1.5 ${bt.eyebrow}`}>
            <Sparkles className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '5s' }} /> {bt.eyebrowText}
          </p>
          <motion.h1
            key={activeCategoryName || sale || sort}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="font-editorial text-3xl sm:text-4xl lg:text-5xl"
          >
            {search
              ? `Search: "${search}"`
              : sale === 'true'
                ? 'Seasonal Sale'
                : activeCategoryName || (isNewArrivalsView ? 'New Arrivals' : 'All Formulations')}
          </motion.h1>
          <p className={`text-xs sm:text-sm max-w-xl ${bt.sub}`}>
            {activeCategoryObj?.description ||
              (isNewArrivalsView
                ? 'Freshly harvested small-batch formulations just added to the ARRMORA apothecary.'
                : 'Small-batch botanical formulations crafted with cold-pressed actives and zero synthetics.')}
          </p>
        </div>
        <div className="relative z-10 flex items-center gap-5 shrink-0">
          {/* Colourful 3-image floating product collage */}
          <div className="hidden md:flex items-center -space-x-4 pr-2">
            {(products.length >= 3
              ? products.slice(0, 3).map((p) => p.images?.[0]?.url).filter(Boolean)
              : [
                  'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&q=80',
                  'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=400&q=80',
                  'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=400&q=80',
                ]
            ).map((src, idx) => (
              <motion.div
                key={idx}
                animate={{ y: idx % 2 === 0 ? [-7, 7, -7] : [7, -7, 7], rotate: idx === 0 ? -6 : idx === 2 ? 6 : 0 }}
                transition={{ duration: 3.2 + idx * 0.4, repeat: Infinity, ease: 'easeInOut' }}
                className="w-16 h-20 rounded-xl overflow-hidden border-2 border-white/85 shadow-xl bg-white"
              >
                <img src={src} alt="" className="w-full h-full object-cover" />
              </motion.div>
            ))}
          </div>
          <motion.div
            animate={{ y: [-7, 7, -7], rotate: [-3, 3, -3] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
            className="hidden sm:block w-16 h-16 drop-shadow-[0_12px_18px_rgba(0,0,0,0.28)]"
          >
            <ProductArt type={sale === 'true' ? 'tin' : isNewArrivalsView ? 'perfume' : category === 'organic-hair-rituals' ? 'pump' : category === 'artisanal-fragrances' ? 'perfume' : 'dropper'} />
          </motion.div>
          <div className="flex flex-col items-start md:items-end gap-2">
            <motion.span
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
              className={`px-4 py-1.5 rounded-full border text-xs tracking-wider backdrop-blur-xs ${bt.pill}`}
            >
              Use code <strong>ARRMORA10</strong> for 10% off
            </motion.span>
            <span className={`text-xs ${bt.sub}`}>
              Showing {pagination.total} curated formulations · Free shipping ₹1,499+
            </span>
          </div>
        </div>
      </motion.div>

      {/* Category Pill Bar (Fixed z-index so active text is always crisp & readable) */}
      {categories.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-5">
          {[{ slug: '', name: 'All Collections' }, ...categories.filter((c) => !c.parent)].map((c) => {
            const active = category === c.slug;
            return (
              <button
                key={c.slug || 'all'}
                type="button"
                onClick={() => updateParam('category', c.slug)}
                className={`relative isolate px-4 py-2 rounded-full text-xs uppercase tracking-wider font-medium transition-colors ${
                  active
                    ? 'text-[#FAF8F5]'
                    : 'bg-white text-[#1B3022] border border-[#1B3022]/15 hover:border-[#1B3022]/45'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="shop-cat-pill"
                    className="absolute inset-0 rounded-full bg-[#1B3022] z-0 shadow-sm"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  />
                )}
                <span className="relative z-10">{c.name}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Refined Filter & Sort Toolbar */}
      <div className="bg-white rounded-2xl border border-[#1B3022]/10 p-3 sm:p-4 mb-6 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => updateParam('sale', sale === 'true' ? '' : 'true')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs uppercase tracking-wider font-medium border transition-colors ${
              sale === 'true'
                ? 'bg-[#9c3d17] text-white border-[#9c3d17]'
                : 'bg-[#FAF8F5] border-[#1B3022]/15 text-[#1B3022] hover:border-[#9c3d17]'
            }`}
          >
            <Tag className="w-3.5 h-3.5" /> On Sale
          </button>

          <button
            type="button"
            onClick={() => updateParam('inStock', inStock === 'true' ? '' : 'true')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs uppercase tracking-wider font-medium border transition-colors ${
              inStock === 'true'
                ? 'bg-[#1B3022] text-[#FAF8F5] border-[#1B3022]'
                : 'bg-[#FAF8F5] border-[#1B3022]/15 text-[#1B3022] hover:border-[#1B3022]'
            }`}
          >
            <Check className="w-3.5 h-3.5" /> In Stock
          </button>

          <select
            value={priceKey}
            onChange={(e) => setPriceRange(e.target.value)}
            aria-label="Filter by price"
            className="bg-[#FAF8F5] border border-[#1B3022]/15 rounded-full px-4 py-2 text-xs uppercase tracking-wider outline-none cursor-pointer hover:border-[#1B3022]/40"
          >
            <option value="">All Prices</option>
            <option value="0-1500">Under ₹1,500</option>
            <option value="1500-3000">₹1,500 – ₹3,000</option>
            <option value="3000-">Above ₹3,000</option>
          </select>

          <select
            value={rating}
            onChange={(e) => updateParam('rating', e.target.value)}
            aria-label="Filter by rating"
            className="bg-[#FAF8F5] border border-[#1B3022]/15 rounded-full px-4 py-2 text-xs uppercase tracking-wider outline-none cursor-pointer hover:border-[#1B3022]/40"
          >
            <option value="">All Ratings</option>
            <option value="4.5">4.5★ &amp; Up</option>
            <option value="4">4.0★ &amp; Up</option>
          </select>
        </div>

        <div className="flex items-center gap-2.5 ml-auto">
          <select
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            aria-label="Sort products"
            className="bg-[#FAF8F5] border border-[#1B3022]/15 rounded-full px-4 py-2 text-xs uppercase tracking-wider outline-none cursor-pointer hover:border-[#1B3022]/40"
          >
            <option value="newest">Sort: Newest</option>
            <option value="discount">Sort: Highest Discount</option>
            <option value="popularity">Sort: Bestselling</option>
            <option value="rating">Sort: Top Rated</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>

          <div className="flex rounded-full overflow-hidden border border-[#1B3022]/15 bg-[#FAF8F5]">
            <button
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`p-2 transition-colors ${viewMode === 'grid' ? 'bg-[#1B3022] text-white' : 'text-[#1B3022]'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`p-2 transition-colors ${viewMode === 'list' ? 'bg-[#1B3022] text-white' : 'text-[#1B3022]'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Active Filter Chips */}
      {hasFilters && (
        <div className="flex flex-wrap items-center gap-2 mb-6 text-xs">
          <span className="text-[#5C665E] uppercase tracking-wider mr-1">Active:</span>
          {activeCategoryName && (
            <button onClick={() => updateParam('category', '')} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFECE6] text-[#1B3022] hover:bg-[#e5e0d5]">
              {activeCategoryName} <X className="w-3 h-3" />
            </button>
          )}
          {sale === 'true' && (
            <button onClick={() => updateParam('sale', '')} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f8e0cf] text-[#8a3512]">
              On Sale <X className="w-3 h-3" />
            </button>
          )}
          {inStock === 'true' && (
            <button onClick={() => updateParam('inStock', '')} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFECE6] text-[#1B3022]">
              In Stock <X className="w-3 h-3" />
            </button>
          )}
          {priceKey && (
            <button onClick={() => setPriceRange('')} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFECE6] text-[#1B3022]">
              ₹{minPrice || '0'}–{maxPrice ? `₹${maxPrice}` : '∞'} <X className="w-3 h-3" />
            </button>
          )}
          {rating && (
            <button onClick={() => updateParam('rating', '')} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFECE6] text-[#1B3022]">
              {rating}★ &amp; Up <X className="w-3 h-3" />
            </button>
          )}
          {search && (
            <button onClick={() => updateParam('search', '')} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFECE6] text-[#1B3022]">
              "{search}" <X className="w-3 h-3" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setSearchParams({})}
            className="text-[#1B3022] font-medium underline underline-offset-2 ml-2"
          >
            Clear all
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="aspect-[4/5] rounded-2xl bg-[#EFECE6] animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 space-y-4 text-[#5C665E]">
          <p>No products matched your selection.</p>
          <button
            type="button"
            onClick={() => setSearchParams({})}
            className="px-7 py-3 rounded-full bg-[#1B3022] text-[#FAF8F5] text-xs uppercase tracking-widest hover:bg-[#2C4735]"
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((p, i) => (
            <ProductCard key={p._id} product={p} index={i} />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {products.map((p) => (
            <Link
              key={p._id}
              to={`/product/${p.slug}`}
              className="flex flex-col sm:flex-row gap-6 bg-white p-4 rounded-2xl border border-[#1B3022]/10 hover:border-[#C5A880] hover:shadow-md transition-all"
            >
              <img
                src={p.images?.[0]?.url || '/images/arrmora-logo.jpg'}
                alt={p.name}
                className="w-full sm:w-44 aspect-[4/5] rounded-xl object-cover bg-[#EFECE6]"
              />
              <div className="flex-1 flex flex-col justify-center space-y-2">
                <p className="text-xs uppercase tracking-widest text-[#C5A880]">{p.category?.name}</p>
                <h2 className="font-editorial text-2xl text-[#1B3022]">{p.name}</h2>
                <p className="text-sm text-[#5C665E]">{p.shortDescription}</p>
                <div className="flex items-center gap-3 pt-1">
                  <p className="text-base font-semibold text-[#1B3022]">{formatPrice(p.sellingPrice)}</p>
                  {p.regularPrice > p.sellingPrice && (
                    <>
                      <p className="text-xs text-[#5C665E] line-through">{formatPrice(p.regularPrice)}</p>
                      <span className="text-[11px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#9c3d17] text-white font-semibold">
                        {p.discountPercent}% OFF
                      </span>
                    </>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {pagination.pages > 1 && (
        <div className="flex justify-center gap-2 mt-12">
          {[...Array(pagination.pages)].map((_, idx) => {
            const p = idx + 1;
            return (
              <button
                key={p}
                onClick={() => updateParam('page', String(p))}
                className={`w-10 h-10 rounded-full text-xs border transition-colors ${
                  page === p
                    ? 'bg-[#1B3022] text-[#FAF8F5] border-[#1B3022]'
                    : 'border-[#1B3022]/20 hover:border-[#1B3022]'
                }`}
              >
                {p}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
