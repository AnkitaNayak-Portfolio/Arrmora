import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { setCartOpen, updateCartQty, removeCartItem } from '../store/cartSlice';
import { formatPrice } from '../utils/format';

export default function CartDrawer() {
  const dispatch = useDispatch();
  const { items, isOpen } = useSelector((s) => s.cart);

  const subtotal = items.reduce(
    (sum, item) => sum + (item.product?.sellingPrice ?? item.priceSnapshot) * item.quantity,
    0
  );
  const freeThreshold = 1499;
  const remainingForFree = Math.max(0, freeThreshold - subtotal);
  const progressPct = Math.min(100, Math.round((subtotal / freeThreshold) * 100));

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => dispatch(setCartOpen(false))}
            className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.3 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-[#FAF8F5] z-50 flex flex-col shadow-2xl"
          >
            <div className="p-6 border-b border-[#1A1A18]/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5" />
                <h2 className="font-editorial text-xl">Your Bag ({items.length})</h2>
              </div>
              <button onClick={() => dispatch(setCartOpen(false))} aria-label="Close bag">
                <X className="w-5 h-5" />
              </button>
            </div>

            {items.length > 0 && (
              <div className="px-6 py-3 bg-[#EFECE6]/70 border-b border-[#1A1A18]/10 space-y-1.5">
                <p className="text-xs text-[#1B3022]">
                  {remainingForFree === 0
                    ? '✓ Complimentary Express Shipping unlocked!'
                    : `Add ${formatPrice(remainingForFree)} more for Complimentary Express Shipping`}
                </p>
                <div className="h-1.5 w-full rounded-full bg-[#1B3022]/15 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPct}%` }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                    className="h-full rounded-full bg-[#1B3022]"
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {items.length === 0 ? (
                <div className="text-center py-16">
                  <p className="text-[#6E6D68] mb-6">Your shopping bag is currently empty.</p>
                  <Link
                    to="/shop"
                    onClick={() => dispatch(setCartOpen(false))}
                    className="inline-block px-8 py-3 bg-[#1A1A18] text-[#FAF8F5] text-xs uppercase tracking-widest"
                  >
                    Explore Collection
                  </Link>
                </div>
              ) : (
                items.map((item) => {
                  const price = item.product?.sellingPrice ?? item.priceSnapshot;
                  const img = item.product?.images?.[0]?.url || '/images/arrmora-logo.jpg';
                  return (
                    <div key={item._id} className="flex gap-4 border-b border-[#1A1A18]/10 pb-5">
                      <img
                        src={img}
                        alt={item.product?.name}
                        className="w-20 h-24 object-cover bg-[#EFECE6]"
                      />
                      <div className="flex-1">
                        <Link
                          to={`/product/${item.product?.slug}`}
                          onClick={() => dispatch(setCartOpen(false))}
                          className="font-medium text-sm text-[#1A1A18] hover:underline"
                        >
                          {item.product?.name}
                        </Link>
                        {(item.size || item.color) && (
                          <p className="text-xs text-[#6E6D68] mt-0.5">
                            {[item.size, item.color].filter(Boolean).join(' · ')}
                          </p>
                        )}
                        <p className="text-sm font-medium mt-1">{formatPrice(price)}</p>
                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center border border-[#1A1A18]/20">
                            <button
                              onClick={() =>
                                dispatch(
                                  updateCartQty({ itemId: item._id, quantity: item.quantity - 1 })
                                )
                              }
                              className="p-1.5 hover:bg-[#EFECE6]"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-3 text-xs">{item.quantity}</span>
                            <button
                              onClick={() =>
                                dispatch(
                                  updateCartQty({ itemId: item._id, quantity: item.quantity + 1 })
                                )
                              }
                              className="p-1.5 hover:bg-[#EFECE6]"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <button
                            onClick={() => dispatch(removeCartItem(item._id))}
                            className="text-[#6E6D68] hover:text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {items.length > 0 && (
              <div className="p-6 border-t border-[#1A1A18]/10 bg-[#EFECE6]/50 space-y-3">
                <p className="text-[11px] text-[#5C665E] text-center">
                  Use code <strong className="text-[#1B3022]">ARRMORA10</strong> at checkout for 10% off
                </p>
                <div className="flex justify-between text-sm">
                  <span className="text-[#6E6D68]">Subtotal</span>
                  <span className="font-medium">{formatPrice(subtotal)}</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to="/cart"
                    onClick={() => dispatch(setCartOpen(false))}
                    className="text-center py-3 border border-[#1A1A18] text-xs uppercase tracking-widest hover:bg-[#1A1A18] hover:text-[#FAF8F5] transition-colors"
                  >
                    View Bag
                  </Link>
                  <Link
                    to="/checkout"
                    onClick={() => dispatch(setCartOpen(false))}
                    className="text-center py-3 bg-[#1A1A18] text-[#FAF8F5] text-xs uppercase tracking-widest hover:bg-[#2C3E2D] transition-colors"
                  >
                    Checkout
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
