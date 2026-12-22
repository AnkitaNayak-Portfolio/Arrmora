import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Star, Heart, ShoppingBag, Truck, RotateCcw } from 'lucide-react';
import api from '../../services/api';
import { addToCart } from '../../store/cartSlice';
import { toggleWishlist } from '../../store/wishlistSlice';
import { formatPrice } from '../../utils/format';
import ProductCard from '../../components/ProductCard';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const { products: wishlist } = useSelector((s) => s.wishlist);

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });

  useEffect(() => {
    api.get(`/products/${slug}`).then(({ data }) => {
      setProduct(data.product);
      setReviews(data.reviews || []);
      setRelated(data.related || []);
      if (data.product?.variants?.length > 0) {
        setSelectedVariant(data.product.variants[0]);
      } else {
        setSelectedVariant(null);
      }
      setActiveImage(0);
    });
  }, [slug]);

  useEffect(() => {
    if (!product) return;
    document.title = `${product.seoTitle || product.name} | ARRMORA`;
    let metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', product.seoDescription || product.shortDescription || product.description);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = window.location.href;

    const ldJson = {
      '@context': 'https://schema.org/',
      '@type': 'Product',
      name: product.name,
      image: product.images?.map((i) => i.url) || [],
      description: product.shortDescription || product.description,
      sku: product.sku,
      brand: { '@type': 'Brand', name: product.brand || 'ARRMORA' },
      offers: {
        '@type': 'Offer',
        priceCurrency: 'INR',
        price: product.sellingPrice,
        availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      },
    };
    let script = document.getElementById('product-jsonld');
    if (!script) {
      script = document.createElement('script');
      script.id = 'product-jsonld';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(ldJson);
    return () => {
      document.title = 'ARRMORA — Pure Organic Luxury';
      script?.remove();
    };
  }, [product]);

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-2 gap-14 animate-pulse">
        <div className="aspect-[4/5] rounded-2xl bg-[#EFECE6]" />
        <div className="space-y-4 py-4">
          <div className="h-3 w-32 bg-[#EFECE6] rounded" />
          <div className="h-10 w-3/4 bg-[#EFECE6] rounded" />
          <div className="h-6 w-40 bg-[#EFECE6] rounded" />
          <div className="h-24 w-full bg-[#EFECE6] rounded" />
          <div className="h-12 w-full bg-[#EFECE6] rounded-full" />
        </div>
      </div>
    );
  }

  const displayPrice = selectedVariant ? selectedVariant.sellingPrice : product.sellingPrice;
  const displayRegular = selectedVariant ? selectedVariant.regularPrice : product.regularPrice;
  const displayStock = selectedVariant ? selectedVariant.stock : product.stock;
  const isWishlisted = wishlist.some((w) => w._id === product._id);

  const handleAdd = () => {
    dispatch(
      addToCart({
        productId: product._id,
        variantId: selectedVariant?._id || null,
        quantity,
      })
    );
  };

  const handleBuyNow = async () => {
    await dispatch(
      addToCart({
        productId: product._id,
        variantId: selectedVariant?._id || null,
        quantity,
      })
    );
    navigate('/checkout');
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    await api.post(`/products/${product._id}/reviews`, reviewForm);
    const { data } = await api.get(`/products/${slug}`);
    setReviews(data.reviews || []);
    setReviewForm({ rating: 5, comment: '' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-14">
        <div className="space-y-4">
          <div className="aspect-[4/5] bg-[#EFECE6] overflow-hidden">
            <img
              src={product.images?.[activeImage]?.url || '/images/arrmora-logo.jpg'}
              alt={product.name}
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
            />
          </div>
          {product.images?.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`w-20 h-24 border ${
                    activeImage === i ? 'border-[#1A1A18]' : 'border-transparent'
                  }`}
                >
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-[#C5A880] mb-2">
              {product.category?.name} · SKU {selectedVariant?.sku || product.sku}
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl mb-3">{product.name}</h1>
            <div className="flex items-center gap-3">
              <span className="text-2xl font-medium">{formatPrice(displayPrice)}</span>
              {displayRegular > displayPrice && (
                <span className="text-sm text-[#6E6D68] line-through">
                  {formatPrice(displayRegular)}
                </span>
              )}
            </div>
          </div>

          <p className="text-sm text-[#6E6D68] leading-relaxed">{product.description}</p>

          {product.variants?.length > 0 && (
            <div>
              <p className="text-xs uppercase tracking-widest mb-3">Select Size / Variant</p>
              <div className="flex flex-wrap gap-3">
                {product.variants.map((v) => (
                  <button
                    key={v._id}
                    onClick={() => setSelectedVariant(v)}
                    className={`px-5 py-2.5 text-xs border transition-colors ${
                      selectedVariant?._id === v._id
                        ? 'bg-[#1A1A18] text-[#FAF8F5] border-[#1A1A18]'
                        : 'border-[#1A1A18]/20 hover:border-[#1A1A18]'
                    }`}
                  >
                    {v.size} {v.color ? `· ${v.color}` : ''}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-4 pt-2">
            <div className="flex items-center border border-[#1A1A18]/20">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-4 py-3 text-sm"
              >
                -
              </button>
              <span className="px-4 text-sm">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => Math.min(displayStock || 1, q + 1))}
                className="px-4 py-3 text-sm"
              >
                +
              </button>
            </div>
            <span className="text-xs text-[#6E6D68]">
              {displayStock > 0 ? `${displayStock} in stock` : 'Out of stock'}
            </span>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              disabled={displayStock <= 0}
              onClick={handleAdd}
              className="flex-1 py-4 bg-[#1A1A18] text-[#FAF8F5] text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-[#2C3E2D] disabled:opacity-50"
            >
              <ShoppingBag className="w-4 h-4" /> Add to Bag
            </button>
            <button
              disabled={displayStock <= 0}
              onClick={handleBuyNow}
              className="flex-1 py-4 bg-[#C5A880] text-[#1A1A18] text-xs uppercase tracking-widest font-medium hover:bg-[#d4b993] disabled:opacity-50"
            >
              Buy Now
            </button>
            <button
              onClick={() => (user ? dispatch(toggleWishlist(product._id)) : navigate('/login'))}
              className="p-4 border border-[#1A1A18]/20"
              aria-label="Wishlist"
            >
              <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-[#2C3E2D] text-[#2C3E2D]' : ''}`} />
            </button>
          </div>

          <div className="border-t border-[#1A1A18]/10 pt-6 space-y-3 text-xs text-[#6E6D68]">
            <div className="flex items-center gap-3">
              <Truck className="w-4 h-4 text-[#1A1A18]" />
              <span>Complimentary express shipping on orders above ₹1,499.</span>
            </div>
            <div className="flex items-center gap-3">
              <RotateCcw className="w-4 h-4 text-[#1A1A18]" />
              <span>14-day hassle-free returns on unopened formulations.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-20 border-t border-[#1A1A18]/10 pt-14">
        <h2 className="font-editorial text-2xl mb-8">Customer Reviews ({reviews.length})</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="space-y-6">
            {reviews.map((r) => (
              <div key={r._id} className="border-b border-[#1A1A18]/10 pb-4">
                <div className="flex items-center gap-1 text-[#C5A880] mb-1">
                  {[...Array(r.rating)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-[#1A1A18]">{r.comment}</p>
                <p className="text-xs text-[#6E6D68] mt-1">{r.user?.name || 'Verified Guest'}</p>
              </div>
            ))}
          </div>

          <form onSubmit={submitReview} className="bg-[#EFECE6]/50 p-6 space-y-4">
            <h3 className="font-editorial text-xl">Write a Review</h3>
            <select
              value={reviewForm.rating}
              onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
              className="w-full border border-[#1A1A18]/20 bg-[#FAF8F5] px-3 py-2 text-sm"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} Stars
                </option>
              ))}
            </select>
            <textarea
              required
              rows={3}
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              placeholder="Share your experience..."
              className="w-full border border-[#1A1A18]/20 bg-[#FAF8F5] p-3 text-sm outline-none"
            />
            <button
              type="submit"
              className="px-6 py-3 bg-[#1A1A18] text-[#FAF8F5] text-xs uppercase tracking-widest"
            >
              Submit Review
            </button>
          </form>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="font-editorial text-2xl mb-8">You May Also Like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
