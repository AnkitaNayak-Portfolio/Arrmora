import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Heart, ShoppingBag, Eye } from 'lucide-react';
import { motion } from 'framer-motion';
import { addToCart } from '../store/cartSlice';
import { toggleWishlist } from '../store/wishlistSlice';
import { formatPrice } from '../utils/format';
import QuickViewModal from './QuickViewModal';

export default function ProductCard({ product, index = 0 }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [quickView, setQuickView] = useState(false);
  const { user } = useSelector((s) => s.auth);
  const { products: wishlist } = useSelector((s) => s.wishlist);

  const isWishlisted = wishlist.some((w) => w._id === product._id);
  const img = product.images?.[0]?.url || '/images/arrmora-logo.jpg';

  const handleWishlist = (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    dispatch(toggleWishlist(product._id));
  };

  const handleQuickAdd = (e) => {
    e.preventDefault();
    const firstVariant = product.variants?.[0]?._id || null;
    dispatch(addToCart({ productId: product._id, variantId: firstVariant, quantity: 1 }));
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.5, delay: index * 0.07 }}
        whileHover={{ y: -4 }}
        className="group relative flex flex-col"
      >
        <Link to={`/product/${product.slug}`} className="relative aspect-[3/4] overflow-hidden bg-[#EFECE6] shadow-xs group-hover:shadow-lg transition-shadow duration-500">
          <img
            src={img}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
          />
          {product.discountPercent > 0 && (
            <span className="absolute top-3 left-3 bg-[#1B3022] text-[#FAF8F5] text-[10px] tracking-widest uppercase px-2.5 py-1">
              -{product.discountPercent}%
            </span>
          )}

          <div className="absolute top-3 right-3 flex flex-col gap-2">
            <motion.button
              whileTap={{ scale: 0.85 }}
              onClick={handleWishlist}
              aria-label="Toggle Wishlist"
              className="p-2 bg-[#FAF8F5]/95 rounded-full text-[#1B3022] hover:scale-110 transition-transform shadow-xs"
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#1B3022] text-[#1B3022]' : ''}`} />
            </motion.button>
            <button
              onClick={(e) => {
                e.preventDefault();
                setQuickView(true);
              }}
              aria-label="Quick View"
              className="p-2 bg-[#FAF8F5]/95 rounded-full text-[#1B3022] opacity-0 group-hover:opacity-100 hover:scale-110 transition-all shadow-xs"
            >
              <Eye className="w-4 h-4" />
            </button>
          </div>

          {product.stock > 0 ? (
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={handleQuickAdd}
              className="absolute bottom-3 left-3 right-3 bg-[#1B3022]/95 text-[#FAF8F5] py-2.5 text-xs uppercase tracking-widest flex items-center justify-center gap-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300"
            >
              <ShoppingBag className="w-3.5 h-3.5" /> Quick Add
            </motion.button>
          ) : (
            <span className="absolute bottom-3 left-3 right-3 bg-[#FAF8F5]/90 text-[#1B3022] py-2 text-center text-xs uppercase tracking-widest">
              Sold Out
            </span>
          )}
        </Link>

        <div className="pt-4 space-y-1">
          <p className="text-[11px] uppercase tracking-widest text-[#5C665E]">
            {product.category?.name || 'ARRMORA'}
          </p>
          <Link
            to={`/product/${product.slug}`}
            className="block font-editorial text-lg text-[#1B3022] hover:text-[#2C4735] transition-colors line-clamp-1"
          >
            {product.name}
          </Link>
          <div className="flex items-center gap-2 text-sm">
            <span className="font-medium text-[#1B3022]">{formatPrice(product.sellingPrice)}</span>
            {product.regularPrice > product.sellingPrice && (
              <span className="text-[#5C665E] line-through text-xs">
                {formatPrice(product.regularPrice)}
              </span>
            )}
          </div>
        </div>
      </motion.div>

      {quickView && <QuickViewModal product={product} onClose={() => setQuickView(false)} />}
    </>
  );
}
