import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, ShieldCheck, Leaf, Star } from 'lucide-react';
import api from '../../services/api';
import { addToCart } from '../../store/cartSlice';
import AnimatedCard from '../../components/AnimatedCard';
import HeroSection from '../../components/HeroModule/hero';
import { DEFAULT_SCENES } from '../../components/HeroModule/hero/scenes';
import ProductShowcase from '../../components/HeroModule/showcase';

const HERO_SCENES = [
  {
    id: 'arrmora-showcase',
    theme: 'forest',
    layout: 'solo',
    name: 'Pure Organic Luxury',
    intro: 'ARRMORA Organic',
    headline: 'Pure Organic Luxury.',
    description: 'Small-batch organic formulations crafted with cold-pressed botanicals and timeless restraint.',
    primaryCta: { label: 'Shop Now', to: '/categories' },
    secondaryCta: { label: 'Discover Our Story', to: '/about' },
    imageUrl: '/images/arrmora_2_full_animation.webp',
    products: [],
  },
  ...DEFAULT_SCENES,
];

const staggerContainer = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.12 } },
};

const fadeUpItem = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
};

export default function HomePage() {
  const dispatch = useDispatch();
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [trending, setTrending] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [saleProducts, setSaleProducts] = useState([]);

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.categories?.slice(0, 4) || [])).catch(() => {});
    api.get('/products?featured=true&limit=32').then(({ data }) => setFeatured(data.products || [])).catch(() => {});
    api.get('/products?trending=true&limit=32').then(({ data }) => setTrending(data.products || [])).catch(() => {});
    api.get('/products?bestSeller=true&limit=16').then(({ data }) => setBestSellers(data.products || [])).catch(() => {});
    api.get('/products?sort=newest&limit=32').then(({ data }) => {
      const all = data.products || [];
      const flagged = all.filter((p) => p.newArrival);
      const rest = all.filter((p) => !p.newArrival);
      setNewArrivals([...flagged, ...rest].slice(0, 16));
      setSaleProducts(all.filter((p) => Number(p.regularPrice) > Number(p.sellingPrice)));
    }).catch(() => {});
  }, []);

  const handleAddToCart = (p) => {
    if (!p?._id) return;
    dispatch(addToCart({ productId: p._id, variantId: p.variants?.[0]?._id || null, quantity: 1 }));
  };

  return (
    <div className="overflow-hidden">
      {/* 1. ENHANCED INTERACTIVE HERO (Animated WebP + Botanical Scenes) */}
      <HeroSection banners={HERO_SCENES} />

      {/* 2. BRAND PILLARS */}
      <motion.section
        variants={staggerContainer}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
        className="border-b border-[#1A1A18]/10 bg-[#EFECE6]/60 py-10"
      >
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <motion.div variants={fadeUpItem} className="flex flex-col items-center gap-2">
            <Leaf className="w-5 h-5 text-[#2C3E2D]" />
            <p className="text-xs uppercase tracking-widest font-medium">100% Certified Organic</p>
            <p className="text-xs text-[#6E6D68]">Wild-harvested botanicals, zero synthetics.</p>
          </motion.div>
          <motion.div variants={fadeUpItem} className="flex flex-col items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#2C3E2D]" />
            <p className="text-xs uppercase tracking-widest font-medium">Small-Batch Atelier</p>
            <p className="text-xs text-[#6E6D68]">Cold-pressed & bottled for peak potency.</p>
          </motion.div>
          <motion.div variants={fadeUpItem} className="flex flex-col items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#2C3E2D]" />
            <p className="text-xs uppercase tracking-widest font-medium">Complimentary Express</p>
            <p className="text-xs text-[#6E6D68]">Free insured delivery above ₹1,499.</p>
          </motion.div>
        </div>
      </motion.section>

      {/* 3. FEATURED CATEGORIES (CANVAS-ANIMATED CARDS + SHOP NOW) */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-[#C5A880] mb-2">Curated</p>
              <h2 className="font-editorial text-3xl sm:text-4xl text-[#1B3022]">The Collections</h2>
            </div>
            <Link to="/categories" className="text-xs uppercase tracking-widest flex items-center gap-2 hover:text-[#1B3022]">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.15 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {categories.map((cat) => {
              const effectMap = {
                'botanical-skincare': 'skincare',
                'organic-hair-rituals': 'hair',
                'artisanal-fragrances': 'fragrance',
                'wellness-tea': 'tea',
              };
              return (
                <motion.div
                  key={cat._id}
                  variants={fadeUpItem}
                  whileHover={{ y: -6 }}
                  transition={{ duration: 0.35 }}
                  className="flex flex-col"
                >
                  <Link to={`/shop?category=${cat.slug}`} className="block shadow-sm hover:shadow-xl transition-shadow duration-500">
                    <AnimatedCard
                      image={cat.image || '/images/arrmora-logo.jpg'}
                      effect={effectMap[cat.slug] || 'skincare'}
                      title={cat.name}
                      text={cat.description}
                    />
                  </Link>
                  <Link
                    to={`/shop?category=${cat.slug}`}
                    className="mt-3 w-full py-3 bg-[#1B3022] text-[#FAF8F5] text-center text-xs uppercase tracking-[0.2em] font-medium hover:bg-[#2C4735] transition-colors"
                  >
                    Shop Now
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        </section>
      )}

      {/* 4. TRENDING, BEST SELLERS, NEW ARRIVALS & SALE SHOWCASE */}
      <ProductShowcase
        trending={trending.length > 0 ? trending : featured.length > 0 ? featured : undefined}
        bestSellers={bestSellers.length > 0 ? bestSellers : featured.length > 0 ? featured : undefined}
        newArrivals={newArrivals.length > 0 ? newArrivals : undefined}
        sale={saleProducts.length > 0 ? saleProducts : undefined}
        onAddToCart={handleAddToCart}
      />

      {/* 5. EDITORIAL STORYTELLING */}
      <section className="bg-[#1B3022] text-[#FAF8F5] py-24 my-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative aspect-[4/5] overflow-hidden bg-[#1B3022] flex items-center justify-center p-8 border border-[#C5A880]/25"
          >
            <img
              src="/images/botanical-leaves.webp"
              alt="ARRMORA Botanical Leaves"
              className="absolute inset-0 w-full h-full object-cover opacity-80"
            />

            {/* Animated Expanding Champagne Aura Rings */}
            <motion.div
              animate={{ scale: [0.9, 1.35, 0.9], opacity: [0.45, 0.1, 0.45] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute w-72 h-72 rounded-full border border-[#C5A880]/50 pointer-events-none"
            />
            <motion.div
              animate={{ scale: [1.1, 1.55, 1.1], opacity: [0.25, 0.05, 0.25] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute w-80 h-80 rounded-full border border-[#C5A880]/30 pointer-events-none"
            />

            {/* Animated Official ARRMORA Brand Logo Card */}
            <motion.div
              animate={{ y: [-8, 8, -8], scale: [1, 1.03, 1] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
              whileHover={{ scale: 1.06 }}
              className="relative z-10 bg-[#FAF8F5] p-8 sm:p-10 shadow-[0_25px_70px_rgba(0,0,0,0.45)] border-2 border-[#C5A880]/60 text-center"
            >
              <img
                src="/images/arrmora-logo.jpg"
                alt="ARRMORA Organic"
                className="h-36 sm:h-44 w-auto mx-auto object-contain"
              />
            </motion.div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="space-y-6"
          >
            <p className="text-xs uppercase tracking-[0.3em] text-[#C5A880]">Our Philosophy</p>
            <h2 className="font-editorial text-4xl sm:text-5xl leading-tight">
              Quiet Rituals, Uncompromising Purity
            </h2>
            <p className="text-[#FAF8F5]/75 leading-relaxed">
              Every ARRMORA formulation begins at the source—partnering directly with organic
              estates across the Himalayas and Mediterranean. We cold-press, macerate, and bottle
              in small batches so every drop retains its living botanical vitality.
            </p>
            <Link
              to="/about"
              className="inline-block px-8 py-3.5 border border-[#C5A880] text-[#C5A880] text-xs uppercase tracking-widest hover:bg-[#C5A880] hover:text-[#1A1A18] transition-colors"
            >
              Read Our Story
            </Link>
          </motion.div>
        </div>
      </section>

      {/* 6. CLIENT TESTIMONIALS */}
      <section className="bg-[#EFECE6]/50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-xs uppercase tracking-[0.25em] text-[#C5A880] mb-2">Client Voices</p>
            <h2 className="font-editorial text-3xl sm:text-4xl">Trusted Rituals</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                quote: 'The Saffron & Rosehip Elixir transformed my evening routine. Pure luxury in every drop.',
                author: 'Ananya S., Mumbai',
              },
              {
                quote: 'Velvet Vetiver lasts all day without ever feeling synthetic. Truly artisanal.',
                author: 'Rohan M., New Delhi',
              },
              {
                quote: 'Packaging, scent, and potency are unmatched. ARRMORA feels like a private apothecary.',
                author: 'Meera K., Bengaluru',
              },
            ].map((t) => (
              <div key={t.author} className="bg-[#FAF8F5] p-8 border border-[#1B3022]/10 space-y-4">
                <div className="flex gap-1 text-[#C5A880]">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-[#1B3022]/85 leading-relaxed">"{t.quote}"</p>
                <p className="text-xs uppercase tracking-widest text-[#5C665E]">{t.author}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. PRIVATE OFFER BANNER & INSTAGRAM JOURNAL */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-16">
        <div className="bg-[#1B3022] text-[#FAF8F5] p-10 sm:p-14 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <p className="text-xs uppercase tracking-[0.25em] text-[#C5A880]">Welcome Privilege</p>
            <h3 className="font-editorial text-3xl">Enjoy 10% Off Your First Ritual</h3>
            <p className="text-sm text-[#FAF8F5]/75">Use code <strong className="text-[#C5A880]">ARRMORA10</strong> at checkout on orders above ₹1,000.</p>
          </div>
          <Link
            to="/shop"
            className="px-8 py-4 bg-[#C5A880] text-[#1B3022] text-xs uppercase tracking-widest font-medium hover:bg-[#d6bc98] transition-colors shrink-0"
          >
            Claim Offer
          </Link>
        </div>

        <div>
          <div className="text-center mb-8">
            <p className="text-xs uppercase tracking-[0.25em] text-[#C5A880] mb-1">@arrmora.organic</p>
            <h3 className="font-editorial text-2xl sm:text-3xl text-[#1B3022]">From the Botanical Journal</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&q=80',
              'https://images.unsplash.com/photo-1526947425960-945c6e72858f?w=600&q=80',
              'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=600&q=80',
              'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=600&q=80',
            ].map((src, idx) => (
              <Link key={idx} to="/shop" className="aspect-square overflow-hidden bg-[#EFECE6] group">
                <img
                  src={src}
                  alt="ARRMORA Botanical Journal"
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
