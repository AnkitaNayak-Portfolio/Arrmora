import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { updateCartQty, removeCartItem } from '../../store/cartSlice';
import { formatPrice } from '../../utils/format';
import { PromoBanner } from '../../components/PromoBanner';

export default function CartPage() {
  const dispatch = useDispatch();
  const { items } = useSelector((s) => s.cart);
  const subtotal = items.reduce(
    (sum, item) => sum + (item.product?.sellingPrice ?? item.priceSnapshot) * item.quantity,
    0
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <PromoBanner
          theme="emerald"
          badge="Member Privilege"
          title="Complimentary Express Shipping"
          subtitle="Enjoy free insured delivery above ₹1,499 and 10% off with code ARRMORA10."
          ctaLabel="Add More Rituals"
          to="/shop"
          art="tin"
          highlight="Code: ARRMORA10"
          compact
        />
      </div>
      <h1 className="font-editorial text-4xl mb-8">Shopping Bag</h1>
      {items.length === 0 ? (
        <div className="text-center py-20 bg-[#EFECE6]/40">
          <p className="text-[#6E6D68] mb-6">Your bag is empty.</p>
          <Link
            to="/shop"
            className="inline-block px-8 py-3 bg-[#1A1A18] text-[#FAF8F5] text-xs uppercase tracking-widest"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-6">
            {items.map((item) => {
              const price = item.product?.sellingPrice ?? item.priceSnapshot;
              return (
                <div key={item._id} className="flex gap-5 border-b border-[#1A1A18]/10 pb-6">
                  <img
                    src={item.product?.images?.[0]?.url || '/images/arrmora-logo.jpg'}
                    alt={item.product?.name}
                    className="w-24 h-28 object-cover bg-[#EFECE6]"
                  />
                  <div className="flex-1">
                    <Link to={`/product/${item.product?.slug}`} className="font-editorial text-xl">
                      {item.product?.name}
                    </Link>
                    <p className="text-sm text-[#6E6D68] mt-1">{formatPrice(price)}</p>
                    <div className="flex items-center gap-4 mt-4">
                      <div className="flex items-center border border-[#1A1A18]/20">
                        <button
                          onClick={() =>
                            dispatch(updateCartQty({ itemId: item._id, quantity: item.quantity - 1 }))
                          }
                          className="p-2"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-4 text-xs">{item.quantity}</span>
                        <button
                          onClick={() =>
                            dispatch(updateCartQty({ itemId: item._id, quantity: item.quantity + 1 }))
                          }
                          className="p-2"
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
                  <div className="font-medium text-sm">{formatPrice(price * item.quantity)}</div>
                </div>
              );
            })}
          </div>

          <div className="bg-[#EFECE6]/50 p-6 h-fit space-y-4">
            <h2 className="font-editorial text-2xl">Summary</h2>
            <div className="flex justify-between text-sm">
              <span className="text-[#6E6D68]">Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[#6E6D68]">Shipping</span>
              <span>{subtotal >= 1499 ? 'Complimentary' : formatPrice(99)}</span>
            </div>
            <Link
              to="/checkout"
              className="block text-center w-full py-4 bg-[#1A1A18] text-[#FAF8F5] text-xs uppercase tracking-widest mt-4 hover:bg-[#2C3E2D]"
            >
              Proceed to Checkout
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
