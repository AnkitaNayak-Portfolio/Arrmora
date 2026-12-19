import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { LayoutGrid, List } from 'lucide-react';
import api from '../../services/api';
import ProductCard from '../../components/ProductCard';
import { formatPrice } from '../../utils/format';

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');

  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || 'newest';
  const search = searchParams.get('search') || '';
  const inStock = searchParams.get('inStock') || '';
  const page = Number(searchParams.get('page') || 1);

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.categories || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .get('/products', { params: { category, sort, search, inStock, page, limit: 12 } })
      .then(({ data }) => {
        setProducts(data.products || []);
        setPagination(data.pagination || { page: 1, pages: 1, total: 0 });
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [category, sort, search, inStock, page]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.set('page', '1');
    setSearchParams(next);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="border-b border-[#1B3022]/10 pb-6 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-[#C5A880] mb-2">ARRMORA Atelier</p>
          <h1 className="font-editorial text-4xl text-[#1B3022]">
            {search
              ? `Search: "${search}"`
              : category
                ? categories.find((c) => c.slug === category)?.name || 'Collection'
                : sort === 'newest' && searchParams.has('sort')
                  ? 'New Arrivals'
                  : 'All Formulations'}
          </h1>
          <p className="text-sm text-[#5C665E] mt-1">{pagination.total} products</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs uppercase tracking-wider border border-[#1B3022]/20 px-3 py-2 cursor-pointer">
            <input
              type="checkbox"
              checked={inStock === 'true'}
              onChange={(e) => updateParam('inStock', e.target.checked ? 'true' : '')}
            />
            In Stock
          </label>

          <select
            value={category}
            onChange={(e) => updateParam('category', e.target.value)}
            className="bg-transparent border border-[#1B3022]/20 px-4 py-2 text-xs uppercase tracking-wider outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="bg-transparent border border-[#1B3022]/20 px-4 py-2 text-xs uppercase tracking-wider outline-none"
          >
            <option value="newest">Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="popularity">Popularity</option>
            <option value="rating">Top Rated</option>
          </select>

          <div className="flex border border-[#1B3022]/20">
            <button
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`p-2 ${viewMode === 'grid' ? 'bg-[#1B3022] text-white' : ''}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`p-2 ${viewMode === 'list' ? 'bg-[#1B3022] text-white' : ''}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="aspect-[3/4] bg-[#EFECE6] animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 text-[#5C665E]">No products matched your selection.</div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {products.map((p, i) => (
            <ProductCard key={p._id} product={p} index={i} />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {products.map((p) => (
            <Link
              key={p._id}
              to={`/product/${p.slug}`}
              className="flex gap-6 border border-[#1B3022]/10 p-4 bg-white hover:shadow-md transition-shadow"
            >
              <img
                src={p.images?.[0]?.url || '/images/arrmora-logo.jpg'}
                alt={p.name}
                className="w-28 h-36 object-cover bg-[#EFECE6] shrink-0"
              />
              <div className="flex flex-col justify-center space-y-2">
                <p className="text-[11px] uppercase tracking-widest text-[#C5A880]">{p.category?.name}</p>
                <h2 className="font-editorial text-2xl text-[#1B3022]">{p.name}</h2>
                <p className="text-sm text-[#5C665E] line-clamp-2">{p.shortDescription || p.description}</p>
                <p className="font-medium text-[#1B3022]">{formatPrice(p.sellingPrice)}</p>
              </div>
            </Link>
          ))}
        </div>
      )}

      {pagination.pages > 1 && (
        <div className="flex justify-center gap-2 mt-14">
          {[...Array(pagination.pages)].map((_, idx) => (
            <button
              key={idx}
              onClick={() => updateParam('page', String(idx + 1))}
              className={`w-10 h-10 text-xs border ${
                pagination.page === idx + 1
                  ? 'bg-[#1B3022] text-[#FAF8F5] border-[#1B3022]'
                  : 'border-[#1B3022]/20'
              }`}
            >
              {idx + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
