import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.categories || [])).catch(() => {});
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="text-center max-w-2xl mx-auto mb-6">
        <p className="text-xs uppercase tracking-[0.25em] text-[#C5A880] mb-1.5">Curated</p>
        <h1 className="font-editorial text-3xl sm:text-4xl mb-2">Our Collections</h1>
        <p className="text-sm text-[#6E6D68]">
          Explore small-batch organic skincare, hair rituals, artisanal fragrances, and botanical
          infusions.
        </p>
      </div>

      <div className="mb-10 overflow-hidden rounded-xl shadow-md max-h-[340px] bg-[#FAF8F5] flex items-center justify-center">
        <img
          src="/images/arrmora_3_collections.webp"
          alt="ARRMORA Collections Showcase"
          className="w-full max-h-[340px] object-contain"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {categories.map((cat) => (
          <Link
            key={cat._id}
            to={`/shop?category=${cat.slug}`}
            className="group relative aspect-[16/10] overflow-hidden bg-[#EFECE6]"
          >
            <img
              src={cat.image || '/images/arrmora-logo.jpg'}
              alt={cat.name}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
            <div className="absolute bottom-8 left-8 right-8 text-[#FAF8F5]">
              <h2 className="font-editorial text-3xl mb-1">{cat.name}</h2>
              <p className="text-sm text-[#FAF8F5]/80">{cat.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
