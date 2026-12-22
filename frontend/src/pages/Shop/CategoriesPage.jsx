import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import api from '../../services/api';
import { PromoBanner } from '../../components/PromoBanner';
import ProductCard from '../../components/ProductCard';

const ease = [0.22, 1, 0.36, 1];

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.categories || [])).catch(() => {});
    api.get('/products?bestSeller=true&limit=8').then(({ data }) => setBestSellers(data.products || [])).catch(() => {});
  }, []);

  const mainCategories = categories.filter((c) => !c.parent);
  const subsByParent = categories.reduce((acc, c) => {
    const pid = c.parent?._id || c.parent;
    if (pid) acc[pid] = [...(acc[pid] || []), c];
    return acc;
  }, {});

  const bestImages = bestSellers
    .slice(0, 3)
    .map((p) => p.images?.[0]?.url)
    .filter(Boolean);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-12">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease }}
        className="text-center max-w-2xl mx-auto"
      >
        <p className="text-xs uppercase tracking-[0.25em] text-[#C5A880] mb-1.5">Curated</p>
        <h1 className="font-editorial text-3xl sm:text-4xl mb-2">Our Collections</h1>
        <p className="text-sm text-[#6E6D68]">
          Explore small-batch organic skincare, hair rituals, artisanal fragrances, and botanical
          infusions.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.75, delay: 0.1, ease }}
        className="overflow-hidden rounded-2xl shadow-md max-h-[340px] bg-[#FAF8F5] flex items-center justify-center"
      >
        <img
          src="/images/arrmora_3_collections.webp"
          alt="ARRMORA Collections Showcase"
          className="w-full max-h-[340px] object-contain"
        />
      </motion.div>

      {/* Featured Colourful Animated Best Sellers Banner */}
      <PromoBanner
        theme="saffron"
        badge="Client Favourites · Top Rated"
        title="Best Sellers Across Collections"
        subtitle="Discover the most-loved botanical elixirs, parfums, hair nectars, and ceremonial teas chosen daily by our community."
        ctaLabel="Shop Best Sellers"
        to="/shop?sort=popularity"
        art="pump"
        images={bestImages.length === 3 ? bestImages : undefined}
        highlight="#1 Loved"
      />

      {/* Main Collections with Nested Subcategories */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {mainCategories.map((cat, idx) => {
          const subs = subsByParent[cat._id] || [];
          return (
            <motion.div
              key={cat._id}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -5 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, delay: idx * 0.1, ease }}
              className="rounded-2xl bg-white border border-[#1B3022]/10 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 flex flex-col"
            >
              <Link
                to={`/shop?category=${cat.slug}`}
                className="group relative block aspect-[16/9] overflow-hidden bg-[#EFECE6]"
              >
                <img
                  src={cat.image || '/images/arrmora-logo.jpg'}
                  alt={cat.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 text-[#FAF8F5]">
                  <h2 className="font-editorial text-3xl mb-1">{cat.name}</h2>
                  <p className="text-sm text-[#FAF8F5]/85">{cat.description}</p>
                </div>
              </Link>

              {/* Subcategories Bar */}
              <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-2 bg-[#FAF8F5]/60 border-t border-[#1B3022]/10">
                <div className="flex flex-wrap items-center gap-2">
                  {subs.map((sub) => (
                    <Link
                      key={sub._id}
                      to={`/shop?category=${sub.slug}`}
                      className="px-3 py-1 rounded-full text-xs bg-white border border-[#1B3022]/15 text-[#1B3022] hover:bg-[#1B3022] hover:text-[#FAF8F5] transition-colors"
                    >
                      {sub.name}
                    </Link>
                  ))}
                </div>
                <Link
                  to={`/shop?category=${cat.slug}`}
                  className="inline-flex items-center gap-1 text-xs uppercase tracking-wider font-semibold text-[#1B3022] hover:text-[#2C4735] ml-auto"
                >
                  Explore <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Best Selling Products Grid inside Collections */}
      {bestSellers.length > 0 && (
        <section className="space-y-6 pt-4">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-[#C5A880] mb-1">Most Loved</p>
              <h2 className="font-editorial text-3xl text-[#1B3022]">Best Sellers in Our Collections</h2>
            </div>
            <Link to="/shop?sort=popularity" className="text-xs uppercase tracking-widest flex items-center gap-1.5 text-[#1B3022] hover:underline">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestSellers.map((p, i) => (
              <ProductCard key={p._id} product={p} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* Additional Discovery Banners */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PromoBanner
          theme="terracotta"
          badge="Limited Harvest"
          title="Seasonal Sale"
          subtitle="Save up to 35% on curated cold-pressed elixirs, parfums & herbal infusions."
          ctaLabel="Explore Sale"
          to="/shop?sale=true&sort=discount"
          art="dropper"
          highlight="Up to 35% Off"
          compact
        />
        <PromoBanner
          theme="royal"
          badge="New Harvest"
          title="Fresh Arrivals"
          subtitle="Small-batch formulations freshly bottled for peak botanical potency."
          ctaLabel="Shop New"
          to="/shop?sort=newest"
          art="box"
          highlight="Just Landed"
          compact
        />
      </div>
    </div>
  );
}
