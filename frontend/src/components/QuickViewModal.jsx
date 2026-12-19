import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag } from 'lucide-react';
import { addToCart } from '../store/cartSlice';
import { formatPrice } from '../utils/format';

export default function QuickViewModal({ product, onClose }) {
  const dispatch = useDispatch();
  const [selectedVariant, setSelectedVariant] = useState(product?.variants?.[0] || null);
  const [qty, setQty] = useState(1);

  if (!product) return null;

  const price = selectedVariant ? selectedVariant.sellingPrice : product.sellingPrice;
  const stock = selectedVariant ? selectedVariant.stock : product.stock;
  const img = product.images?.[0]?.url || '/images/arrmora-logo.jpg';

  const handleAdd = () => {
    dispatch(
      addToCart({
        productId: product._id,
        variantId: selectedVariant?._id || null,
        quantity: qty,
      })
    );
    onClose();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-[#FAF8F5] max-w-3xl w-full grid grid-cols-1 md:grid-cols-2 overflow-hidden shadow-2xl relative"
        >
          <button
            onClick={onClose}
            aria-label="Close Quick View"
            className="absolute top-4 right-4 z-10 p-2 bg-[#FAF8F5]/90 rounded-full hover:bg-[#1B3022] hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="aspect-[4/5] bg-[#EFECE6]">
            <img src={img} alt={product.name} className="w-full h-full object-cover" />
          </div>

          <div className="p-8 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <p className="text-[11px] uppercase tracking-[0.25em] text-[#C5A880]">
                {product.category?.name || 'ARRMORA'}
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl text-[#1B3022]">{product.name}</h2>
              <p className="text-lg font-medium">{formatPrice(price)}</p>
              <p className="text-xs text-[#5C665E] leading-relaxed line-clamp-3">
                {product.shortDescription || product.description}
              </p>

              {product.variants?.length > 0 && (
                <div className="pt-2">
                  <p className="text-[10px] uppercase tracking-widest mb-2">Select Size</p>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((v) => (
                      <button
                        key={v._id}
                        onClick={() => setSelectedVariant(v)}
                        className={`px-3 py-1.5 text-xs border ${
                          selectedVariant?._id === v._id
                            ? 'bg-[#1B3022] text-white border-[#1B3022]'
                            : 'border-[#1B3022]/20'
                        }`}
                      >
                        {v.size}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-3 pt-4 border-t border-[#1B3022]/10">
              <div className="flex items-center gap-3">
                <div className="flex items-center border border-[#1B3022]/20">
                  <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-3 py-2 text-sm">-</button>
                  <span className="px-3 text-xs">{qty}</span>
                  <button onClick={() => setQty((q) => Math.min(stock || 1, q + 1))} className="px-3 py-2 text-sm">+</button>
                </div>
                <button
                  disabled={stock <= 0}
                  onClick={handleAdd}
                  className="flex-1 py-3 bg-[#1B3022] text-[#FAF8F5] text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-[#2C4735] disabled:opacity-50"
                >
                  <ShoppingBag className="w-3.5 h-3.5" /> {stock > 0 ? 'Add to Bag' : 'Sold Out'}
                </button>
              </div>
              <Link
                to={`/product/${product.slug}`}
                onClick={onClose}
                className="block text-center text-xs uppercase tracking-widest text-[#1B3022] underline pt-1"
              >
                View Full Details
              </Link>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
