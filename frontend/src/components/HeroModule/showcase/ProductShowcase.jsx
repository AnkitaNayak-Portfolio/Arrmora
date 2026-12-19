import { URLS } from './config';
import { useProducts } from './useProducts';
import { BestSellers, NewArrivals, Sale, Trending } from './sections';
import './showcase.css';

const tagged = (t) => (p) => p.tags.includes(t);
const reduced = (p) => !!p.regular;

export default function ProductShowcase({ trending, bestSellers, newArrivals, sale, onAddToCart }) {
  const hot = useProducts(URLS.trending, trending, tagged('t'));
  const best = useProducts(URLS.bestSellers, bestSellers, tagged('b'));
  const fresh = useProducts(URLS.newArrivals, newArrivals, tagged('n'));
  const deals = useProducts(URLS.sale, sale, reduced).filter(reduced);
  const sample = [hot, best, fresh, deals].some((l) => l[0]?.sample);
  return (
    <div className="as-root">
      {sample && <p className="as-sample" role="note">Sample products, prices and discounts, for layout only.</p>}
      {hot.length > 0 && <Trending items={hot} onAddToCart={onAddToCart} />}
      {best.length > 0 && <BestSellers items={best} />}
      {fresh.length > 0 && <NewArrivals items={fresh} onAddToCart={onAddToCart} />}
      {deals.length > 0 && <Sale items={deals} onAddToCart={onAddToCart} />}
    </div>
  );
}
