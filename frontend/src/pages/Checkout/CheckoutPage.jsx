import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { clearCartLocal } from '../../store/cartSlice';
import { formatPrice } from '../../utils/format';

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const { items } = useSelector((s) => s.cart);

  const [savedAddresses, setSavedAddresses] = useState([]);
  const [address, setAddress] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
  });
  const [couponCode, setCouponCode] = useState('');
  const [couponData, setCouponData] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    if (user) {
      api.get('/addresses').then(({ data }) => {
        const list = data.addresses || [];
        setSavedAddresses(list);
        const def = list.find((a) => a.isDefault) || list[0];
        if (def) {
          setAddress({
            fullName: def.fullName,
            phone: def.phone,
            addressLine1: def.addressLine1,
            addressLine2: def.addressLine2 || '',
            city: def.city,
            state: def.state,
            postalCode: def.postalCode,
            country: def.country || 'India',
          });
        }
      }).catch(() => {});
    }
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <h1 className="font-editorial text-3xl mb-4">Sign In to Checkout</h1>
        <p className="text-sm text-[#6E6D68] mb-6">
          Please sign in or create an account to complete your order.
        </p>
        <Link
          to="/login"
          className="inline-block px-8 py-3 bg-[#1B3022] text-[#FAF8F5] text-xs uppercase tracking-widest"
        >
          Sign In
        </Link>
      </div>
    );
  }

  if (confirmedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-5">
        <p className="text-xs uppercase tracking-[0.3em] text-[#1B3022]">Order Confirmed</p>
        <h1 className="font-editorial text-4xl">Thank You, {user.name}</h1>
        <p className="text-sm text-[#6E6D68]">
          Your order <strong>{confirmedOrder.orderNumber}</strong> has been placed.
        </p>
        <p className="text-lg font-medium">Total: {formatPrice(confirmedOrder.totalAmount)}</p>
        <div className="pt-4 flex justify-center gap-4">
          <Link
            to="/account"
            className="px-8 py-3 bg-[#1B3022] text-[#FAF8F5] text-xs uppercase tracking-widest"
          >
            View Order
          </Link>
          <Link
            to="/shop"
            className="px-8 py-3 border border-[#1B3022] text-xs uppercase tracking-widest"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  const subtotal = items.reduce(
    (sum, i) => sum + (i.product?.sellingPrice ?? i.priceSnapshot) * i.quantity,
    0
  );
  const discount = couponData?.discount || 0;
  const shipping = couponData?.freeShipping || subtotal >= 1499 ? 0 : 99;
  const tax = Math.round(Math.max(0, subtotal - discount) * 0.18);
  const total = Math.max(0, subtotal - discount) + shipping + tax;

  const applyCoupon = async () => {
    setCouponError('');
    try {
      const { data } = await api.post('/coupons/validate', { code: couponCode, subtotal });
      setCouponData(data.coupon);
    } catch (err) {
      setCouponData(null);
      setCouponError(err.response?.data?.message || 'Invalid coupon');
    }
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload = {
        items: items.map((i) => ({
          productId: i.product?._id || i.product,
          variantId: i.variantId || null,
          quantity: i.quantity,
        })),
        deliveryAddress: address,
        couponCode: couponData?.code || '',
        paymentMethod,
      };
      const { data } = await api.post('/orders', payload);
      const createdOrder = data.order;

      if (paymentMethod === 'RAZORPAY') {
        const loaded = await loadRazorpayScript();
        if (!loaded) throw new Error('Razorpay SDK failed to load');

        const { data: rzpData } = await api.post('/payments/create-order', {
          orderId: createdOrder._id,
        });

        const rzp = new window.Razorpay({
          key: rzpData.keyId,
          amount: rzpData.amount,
          currency: rzpData.currency,
          name: 'ARRMORA',
          description: `Order ${createdOrder.orderNumber}`,
          order_id: rzpData.razorpayOrderId,
          prefill: {
            name: address.fullName,
            email: user.email,
            contact: address.phone,
          },
          handler: async (response) => {
            try {
              const verifyRes = await api.post('/payments/verify', {
                ...response,
                orderId: createdOrder._id,
              });
              dispatch(clearCartLocal());
              setConfirmedOrder(verifyRes.data.order || createdOrder);
            } catch (err) {
              setError(err.response?.data?.message || 'Payment verification failed');
            }
          },
        });
        rzp.open();
        setLoading(false);
        return;
      }

      dispatch(clearCartLocal());
      setConfirmedOrder(createdOrder);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Could not place order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <h1 className="font-editorial text-4xl mb-10">Checkout</h1>
      {error && <div className="bg-red-50 text-red-700 p-4 text-sm mb-6">{error}</div>}

      <form onSubmit={placeOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-6">
          <h2 className="font-editorial text-2xl">1. Delivery Address</h2>

          {savedAddresses.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {savedAddresses.map((sa) => (
                <button
                  type="button"
                  key={sa._id}
                  onClick={() =>
                    setAddress({
                      fullName: sa.fullName,
                      phone: sa.phone,
                      addressLine1: sa.addressLine1,
                      addressLine2: sa.addressLine2 || '',
                      city: sa.city,
                      state: sa.state,
                      postalCode: sa.postalCode,
                      country: sa.country || 'India',
                    })
                  }
                  className="text-left border border-[#1B3022]/20 px-4 py-2 text-xs hover:border-[#1B3022]"
                >
                  <strong>{sa.label || 'Saved'}</strong>: {sa.addressLine1}, {sa.city}
                </button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              required
              placeholder="Full Name"
              value={address.fullName}
              onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
              className="border border-[#1A1A18]/20 bg-transparent px-4 py-3 text-sm outline-none"
            />
            <input
              required
              placeholder="Phone Number"
              value={address.phone}
              onChange={(e) => setAddress({ ...address, phone: e.target.value })}
              className="border border-[#1A1A18]/20 bg-transparent px-4 py-3 text-sm outline-none"
            />
            <input
              required
              placeholder="Address Line 1"
              value={address.addressLine1}
              onChange={(e) => setAddress({ ...address, addressLine1: e.target.value })}
              className="sm:col-span-2 border border-[#1A1A18]/20 bg-transparent px-4 py-3 text-sm outline-none"
            />
            <input
              placeholder="Address Line 2 (Optional)"
              value={address.addressLine2}
              onChange={(e) => setAddress({ ...address, addressLine2: e.target.value })}
              className="sm:col-span-2 border border-[#1A1A18]/20 bg-transparent px-4 py-3 text-sm outline-none"
            />
            <input
              required
              placeholder="City"
              value={address.city}
              onChange={(e) => setAddress({ ...address, city: e.target.value })}
              className="border border-[#1A1A18]/20 bg-transparent px-4 py-3 text-sm outline-none"
            />
            <input
              required
              placeholder="State"
              value={address.state}
              onChange={(e) => setAddress({ ...address, state: e.target.value })}
              className="border border-[#1A1A18]/20 bg-transparent px-4 py-3 text-sm outline-none"
            />
            <input
              required
              placeholder="Postal Code"
              value={address.postalCode}
              onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
              className="border border-[#1A1A18]/20 bg-transparent px-4 py-3 text-sm outline-none"
            />
          </div>

          <h2 className="font-editorial text-2xl pt-4">2. Payment Method</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex items-center gap-3 border border-[#1A1A18]/20 p-4 cursor-pointer">
              <input
                type="radio"
                name="paymentMethod"
                checked={paymentMethod === 'COD'}
                onChange={() => setPaymentMethod('COD')}
              />
              <span className="text-sm">Cash on Delivery (COD)</span>
            </label>
            <label className="flex items-center gap-3 border border-[#1A1A18]/20 p-4 cursor-pointer">
              <input
                type="radio"
                name="paymentMethod"
                checked={paymentMethod === 'RAZORPAY'}
                onChange={() => setPaymentMethod('RAZORPAY')}
              />
              <span className="text-sm">Razorpay (Cards / UPI / NetBanking)</span>
            </label>
          </div>
        </div>

        <div className="bg-[#EFECE6]/50 p-6 h-fit space-y-4">
          <h2 className="font-editorial text-2xl">Order Summary</h2>
          <div className="flex gap-2">
            <input
              placeholder="Coupon code (e.g. ARRMORA10)"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              className="flex-1 border border-[#1A1A18]/20 bg-[#FAF8F5] px-3 py-2 text-xs outline-none"
            />
            <button
              type="button"
              onClick={applyCoupon}
              className="px-4 py-2 bg-[#1B3022] text-[#FAF8F5] text-xs uppercase tracking-wider"
            >
              Apply
            </button>
          </div>
          {couponError && <p className="text-xs text-red-600">{couponError}</p>}
          {couponData && <p className="text-xs text-[#1B3022]">Coupon {couponData.code} applied!</p>}

          <div className="border-t border-[#1A1A18]/10 pt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[#6E6D68]">Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-[#1B3022]">
                <span>Discount</span>
                <span>-{formatPrice(discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#6E6D68]">Shipping</span>
              <span>{shipping === 0 ? 'Complimentary' : formatPrice(shipping)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6E6D68]">Estimated Tax (18%)</span>
              <span>{formatPrice(tax)}</span>
            </div>
            <div className="flex justify-between font-medium text-base border-t border-[#1A1A18]/10 pt-3">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || items.length === 0}
            className="w-full py-4 bg-[#1B3022] text-[#FAF8F5] text-xs uppercase tracking-widest hover:bg-[#2C4735] disabled:opacity-50"
          >
            {loading ? 'Processing...' : 'Place Order'}
          </button>
        </div>
      </form>
    </div>
  );
}
