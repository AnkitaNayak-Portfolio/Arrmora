import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Heart, ShoppingBag, Eye, Star, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { addToCart } from '../store/cartSlice';
import { toggleWishlist } from '../store/wishlistSlice';
import { formatPrice } from '../utils/format';
import QuickViewModal from './QuickViewModal';

export default function ProductCard({ product, index = 0 }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [quickView, setQuickView] = useState(false);
  const [added, setAdded] = useState(false);
  const { user } = useSelector((s) => s.auth);
  const { products: wishlist } = useSelector((s) => s.wishlist);

  const isWishlisted = wishlist.some((w) => w._id === product._id);
  const img = product.images?.[0]?.url || '/images/arrmora-logo.jpg';
  const hasDiscount = product.regularPrice > product.sellingPrice;
  const discountPct =
    product.discountPercent ||
    (hasDiscount ? Math.round(((product.regularPrice - product.sellingPrice) / product.regularPrice) * 100) : 0);
  const savings = hasDiscount ? product.regularPrice - product.sellingPrice : 0;

  const handleWishlist = (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    dispatch(toggleWishlist(product._id));
  };

  const handleQuickAdd = (e) => {
    e.preventDefault();
    const firstVariant = product.variants?.[0]?._id || null;
    dispatch(addToCart({ productId: product._id, variantId: firstVariant, quantity: 1 }));
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.5, delay: (index % 4) * 0.07 }}
        whileHover={{ y: -6 }}
        className="group relative flex flex-col rounded-2xl bg-white border border-[#1B3022]/10 overflow-hidden shadow-xs hover:shadow-2xl transition-all duration-500"
      >
        <Link to={`/product/${product.slug}`} className="relative aspect-[4/5] overflow-hidden bg-[#EFECE6]">
          <img
            src={img}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
          />

          {/* Top-left Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {discountPct > 0 && (
              <span className="rounded-full bg-[#9c3d17] text-white text-[10px] font-semibold tracking-wider uppercase px-3 py-1 shadow-sm">
                {discountPct}% OFF
              </span>
            )}
            {product.isBestSeller && (
              <span className="rounded-full bg-[#1B3022]/90 text-[#FAF8F5] text-[10px] tracking-wider uppercase px-2.5 py-0.5">
                Bestseller
              </span>
            )}
          </div>

          {/* Top-right Actions */}
          <div className="absolute top-3 right-3 flex flex-col gap-2">
            <motion.button
              whileTap={{ scale: 0.85 }}
              onClick={handleWishlist}
              aria-label="Toggle Wishlist"
              className="p-2 bg-[#FAF8F5]/95 backdrop-blur-xs rounded-full text-[#1B3022] hover:scale-110 transition-transform shadow-sm"
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#9c3d17] text-[#9c3d17]' : ''}`} />
            </motion.button>
            <button
              onClick={(e) => {
                e.preventDefault();
                setQuickView(true);
              }}
              aria-label="Quick View"
              className="p-2 bg-[#FAF8F5]/95 backdrop-blur-xs rounded-full text-[#1B3022] opacity-0 group-hover:opacity-100 hover:scale-110 transition-all shadow-sm"
            >
              <Eye className="w-4 h-4" />
            </button>
          </div>
        </Link>

        {/* Product Info & Conversion CTA */}
        <div className="p-4 flex-1 flex flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#5C665E] truncate">
                {product.category?.name || 'ARRMORA'}
              </p>
              {product.ratingAverage > 0 && (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1B3022] shrink-0">
                  <Star className="w-3 h-3 fill-[#C5A880] text-[#C5A880]" />
                  {Number(product.ratingAverage).toFixed(1)}
                </span>
              )}
            </div>

            <Link
              to={`/product/${product.slug}`}
              className="block font-editorial text-lg leading-snug text-[#1B3022] hover:text-[#2C4735] transition-colors line-clamp-2 min-h-[2.8rem]"
            >
              {product.name}
            </Link>

            <div className="flex flex-wrap items-baseline gap-2 pt-0.5">
              <span className="text-base font-semibold text-[#1B3022]">{formatPrice(product.sellingPrice)}</span>
              {hasDiscount && (
                <span className="text-[#5C665E] line-through text-xs">
                  {formatPrice(product.regularPrice)}
                </span>
              )}
              {savings > 0 && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#f8e0cf] text-[#8a3512]">
                  Save {formatPrice(savings)}
                </span>
              )}
            </div>
          </div>

          {product.stock > 0 ? (
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={handleQuickAdd}
              className={`w-full py-2.5 rounded-full text-xs uppercase tracking-[0.16em] font-medium flex items-center justify-center gap-2 transition-colors ${
                added
                  ? 'bg-[#2C4735] text-[#FAF8F5]'
                  : 'bg-[#1B3022] text-[#FAF8F5] hover:bg-[#2C4735]'
              }`}
            >
              {added ? (
                <>
                  <Check className="w-3.5 h-3.5" /> Added to Bag
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5" /> Add to Bag
                </>
              )}
            </motion.button>
          ) : (
            <span className="w-full py-2.5 rounded-full bg-[#EFECE6] text-[#5C665E] text-center text-xs uppercase tracking-[0.16em]">
              Sold Out
            </span>
          )}
        </div>
      </motion.div>

      {quickView && <QuickViewModal product={product} onClose={() => setQuickView(false)} />}
    </>
  );
}
