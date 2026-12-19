import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import ProductCard from '../../components/ProductCard';

export default function WishlistPage() {
  const { products } = useSelector((s) => s.wishlist);
  const { user } = useSelector((s) => s.auth);

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-editorial text-3xl mb-4">Your Wishlist</h1>
        <p className="text-sm text-[#6E6D68] mb-6">Please sign in to view your saved formulations.</p>
        <Link
          to="/login"
          className="inline-block px-8 py-3 bg-[#1A1A18] text-[#FAF8F5] text-xs uppercase tracking-widest"
        >
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="font-editorial text-4xl mb-10">Saved Formulations ({products.length})</h1>
      {products.length === 0 ? (
        <p className="text-[#6E6D68]">Your wishlist is empty.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
