import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, Search, X, LayoutGrid, List } from 'lucide-react';
import { api } from '../lib/api';
import { Category, Product } from '../types';
import { ProductCard } from '../components/product/ProductCard';
import { QuickViewModal } from '../components/product/QuickViewModal';

export function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [origins, setOrigins] = useState<string[]>([]);
  const [sharedList, setSharedList] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [quickView, setQuickView] = useState<Product | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || 'all';
  const organic = searchParams.get('organic') || '';
  const seasonal = searchParams.get('seasonal') || '';
  const hasDiscount = searchParams.get('hasDiscount') || '';
  const taste = searchParams.get('taste') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const minRating = searchParams.get('minRating') || '';
  const origin = searchParams.get('origin') || '';
  const shared = searchParams.get('shared') || '';
  const sort = searchParams.get('sort') || 'popular';

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data.categories || []));
    api.get('/products/filters/meta').then((res) => setOrigins(res.data.origins || []));
  }, []);

  useEffect(() => {
    if (shared) {
      setLoading(true);
      api
        .get(`/wishlist/shared/${shared}`)
        .then((res) => {
          setSharedList(res.data.wishlist);
          setProducts(res.data.wishlist?.products || []);
        })
        .finally(() => setLoading(false));
      return;
    }
    setSharedList(null);
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (category && category !== 'all') params.set('category', category);
    if (organic) params.set('organic', organic);
    if (seasonal) params.set('seasonal', seasonal);
    if (hasDiscount) params.set('hasDiscount', hasDiscount);
    if (taste) params.set('taste', taste);
    if (origin) params.set('origin', origin);
    if (maxPrice) params.set('maxPrice', maxPrice);
    if (minRating) params.set('minRating', minRating);
    params.set('sort', sort);
    params.set('limit', '40');

    api
      .get(`/products?${params.toString()}`)
      .then((res) => setProducts(res.data.products || []))
      .finally(() => setLoading(false));
  }, [q, category, organic, seasonal, hasDiscount, taste, origin, maxPrice, minRating, sort, shared]);

  const updateParam = (key: string, val: string) => {
    const next = new URLSearchParams(searchParams);
    if (val) next.set(key, val);
    else next.delete(key);
    setSearchParams(next);
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
      {/* Mobile Horizontal Category Strip */}
      <div className="lg:hidden flex gap-2 overflow-x-auto pb-3 mb-4 custom-scrollbar">
        <button
          onClick={() => updateParam('category', '')}
          className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border ${
            category === 'all' ? 'bg-[#123D2A] text-[#C7E86B] border-[#123D2A]' : 'bg-white text-[#123D2A]'
          }`}
        >
          All Fruits
        </button>
        {categories.slice(0, 12).map((c) => (
          <button
            key={c._id}
            onClick={() => updateParam('category', c.name)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border flex items-center gap-1 ${
              category.toLowerCase() === c.name.toLowerCase()
                ? 'bg-[#123D2A] text-[#C7E86B] border-[#123D2A]'
                : 'bg-white text-[#123D2A]'
            }`}
          >
            <span>{c.icon}</span> {c.name}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Left Sidebar Filters */}
        <aside className={`${filtersOpen ? 'block' : 'hidden'} lg:block lg:col-span-3 space-y-6 bg-white p-6 rounded-3xl border border-[#123D2A]/10 h-fit shadow-soft`}>
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-[#123D2A]">Categories</h3>
            <button onClick={() => setSearchParams({})} className="text-xs text-[#E63946] font-semibold flex items-center gap-1">
              <X className="w-3 h-3" /> Reset
            </button>
          </div>

          <div className="max-h-72 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
            <button
              onClick={() => updateParam('category', '')}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between ${
                category === 'all' ? 'bg-[#C7E86B]/40 text-[#123D2A]' : 'hover:bg-[#FFF9EF]'
              }`}
            >
              <span>🍏 All Fruits</span>
              <span className="text-[11px] opacity-60">({categories.length})</span>
            </button>
            {categories.map((c) => (
              <button
                key={c._id}
                onClick={() => updateParam('category', c.name)}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                  category.toLowerCase() === c.name.toLowerCase() ? 'bg-[#123D2A] text-[#C7E86B]' : 'hover:bg-[#FFF9EF]'
                }`}
              >
                <span>{c.icon}</span> {c.name}
              </button>
            ))}
          </div>

          <div className="pt-4 border-t">
            <p className="text-xs font-bold text-[#123D2A] mb-2">Price Range: {maxPrice ? `Up to $${maxPrice}` : 'Any'}</p>
            <input
              type="range"
              min="3"
              max="60"
              value={maxPrice || 60}
              onChange={(e) => updateParam('maxPrice', e.target.value)}
              className="w-full accent-[#123D2A]"
            />
          </div>

          <div className="space-y-2 text-xs font-semibold pt-2 border-t">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={organic === 'true'} onChange={(e) => updateParam('organic', e.target.checked ? 'true' : '')} className="accent-[#123D2A]" />
              Organic Only
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={seasonal === 'true'} onChange={(e) => updateParam('seasonal', e.target.checked ? 'true' : '')} className="accent-[#123D2A]" />
              Seasonal Harvests
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={hasDiscount === 'true'} onChange={(e) => updateParam('hasDiscount', e.target.checked ? 'true' : '')} className="accent-[#123D2A]" />
              Special Offers
            </label>
          </div>

          <div className="pt-2 border-t">
            <p className="text-xs font-bold text-[#123D2A] mb-2">Origin</p>
            <select
              value={origin}
              onChange={(e) => updateParam('origin', e.target.value)}
              className="w-full p-2.5 rounded-xl border text-xs font-semibold bg-[#FFF9EF]"
            >
              <option value="">All Origins</option>
              {origins.map((orig) => (
                <option key={orig} value={orig}>{orig}</option>
              ))}
            </select>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="lg:col-span-9 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#123D2A]">
                {sharedList ? `Shared Wishlist: ${sharedList.name}` : category !== 'all' ? `${category} Collection` : taste ? `${taste} Fruits` : 'Fresh Fruits Collection'}
              </h1>
              <p className="text-xs sm:text-sm text-[#202820]/65 mt-1">Handpicked with love, just for you ❤️</p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  value={q}
                  onChange={(e) => updateParam('q', e.target.value)}
                  placeholder="Search fruits..."
                  className="pl-9 pr-3 py-2 rounded-xl bg-white border border-[#123D2A]/15 text-xs w-full sm:w-48 focus:outline-none"
                />
              </div>
              <select
                value={sort}
                onChange={(e) => updateParam('sort', e.target.value)}
                className="px-3 py-2 rounded-xl bg-white border border-[#123D2A]/15 text-xs font-semibold text-[#123D2A]"
              >
                <option value="popular">Sort by: Popularity</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="newest">Newest Arrivals</option>
                <option value="rating">Highest Rated</option>
                <option value="discount">Biggest Discounts</option>
              </select>
              <div className="hidden sm:flex items-center border rounded-xl bg-white overflow-hidden">
                <button onClick={() => setViewMode('grid')} className={`p-2 ${viewMode === 'grid' ? 'bg-[#123D2A] text-white' : 'text-gray-500'}`}><LayoutGrid className="w-4 h-4" /></button>
                <button onClick={() => setViewMode('list')} className={`p-2 ${viewMode === 'list' ? 'bg-[#123D2A] text-white' : 'text-gray-500'}`}><List className="w-4 h-4" /></button>
              </div>
              <button
                onClick={() => setFiltersOpen(!filtersOpen)}
                className="lg:hidden px-3 py-2 rounded-xl bg-[#123D2A] text-white text-xs font-bold flex items-center gap-1"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" /> Filters
              </button>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <div key={n} className="h-72 rounded-2xl bg-white/60 animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-[#123D2A]/10">
              <p className="text-lg font-bold text-[#123D2A]">No fruits matched your filters</p>
              <button onClick={() => setSearchParams({})} className="mt-4 px-5 py-2.5 rounded-xl bg-[#123D2A] text-white text-xs font-bold">
                Show All Fruits
              </button>
            </div>
          ) : (
            <div className={viewMode === 'grid' ? 'grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5' : 'grid grid-cols-1 md:grid-cols-2 gap-4'}>
              {products.map((p) => (
                <ProductCard key={p._id} product={p} onQuickView={setQuickView} />
              ))}
            </div>
          )}
        </div>
      </div>

      <QuickViewModal product={quickView} onClose={() => setQuickView(null)} />
    </div>
  );
}
