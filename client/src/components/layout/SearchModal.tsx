import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X, TrendingUp, Sparkles, Clock } from 'lucide-react';
import { api } from '../../lib/api';
import { useAppStore } from '../../store/useAppStore';

const TRENDING = ['Alphonso Mango', 'Organic Strawberries', 'Blueberries', 'Dragon Fruit', 'Avocado', 'Smoothie'];

export function SearchModal() {
  const { searchOpen, setSearchOpen, formatPrice, t } = useAppStore();
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [history, setHistory] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('fruitora_search_history') || '[]');
    } catch {
      return [];
    }
  });
  const navigate = useNavigate();

  useEffect(() => {
    if (!searchOpen) return;
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get(`/products/suggestions?q=${encodeURIComponent(query)}`);
        setSuggestions(data.suggestions || []);
      } catch {
        // ignore
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [query, searchOpen]);

  const handleSubmit = (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    const nextHist = [trimmed, ...history.filter((h) => h !== trimmed)].slice(0, 5);
    setHistory(nextHist);
    localStorage.setItem('fruitora_search_history', JSON.stringify(nextHist));
    setSearchOpen(false);
    navigate(`/shop?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <AnimatePresence>
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/50 backdrop-blur-sm" onClick={() => setSearchOpen(false)}>
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.97 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-2xl w-full shadow-elevated overflow-hidden"
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSubmit(query);
              }}
              className="flex items-center gap-3 px-5 py-4 border-b border-gray-100"
            >
              <Search className="w-5 h-5 text-[#55A95B]" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('searchPlaceholder')}
                className="flex-1 text-base focus:outline-none text-[#123D2A]"
              />
              <button type="button" onClick={() => setSearchOpen(false)} className="p-1.5 rounded-full hover:bg-gray-100">
                <X className="w-5 h-5" />
              </button>
            </form>

            <div className="p-5 max-h-[65vh] overflow-y-auto space-y-5">
              {/* Smart Fruit Finder */}
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#202820]/50 flex items-center gap-1.5 mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-[#55A95B]" /> Smart Fruit Finder
                </p>
                <div className="flex flex-wrap gap-2">
                  {['Sweet', 'Citrus', 'Low-Calorie', 'Tropical', 'Smoothie-Ready', 'Fruit Salad'].map((taste) => (
                    <button
                      key={taste}
                      onClick={() => {
                        setSearchOpen(false);
                        navigate(`/shop?taste=${encodeURIComponent(taste)}`);
                      }}
                      className="px-3 py-1.5 rounded-full bg-[#FFF9EF] border border-[#123D2A]/10 text-xs font-semibold text-[#123D2A] hover:bg-[#C7E86B]"
                    >
                      {taste}
                    </button>
                  ))}
                </div>
              </div>

              {history.length > 0 && (
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#202820]/50 flex items-center gap-1.5 mb-2">
                    <Clock className="w-3.5 h-3.5" /> Recent Searches
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {history.map((h) => (
                      <button
                        key={h}
                        onClick={() => handleSubmit(h)}
                        className="px-3 py-1 rounded-full bg-gray-100 text-xs font-medium hover:bg-gray-200"
                      >
                        {h}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#202820]/50 flex items-center gap-1.5 mb-2">
                  <TrendingUp className="w-3.5 h-3.5 text-[#FB8500]" /> Trending Now
                </p>
                <div className="flex flex-wrap gap-2">
                  {TRENDING.map((tr) => (
                    <button
                      key={tr}
                      onClick={() => handleSubmit(tr)}
                      className="px-3 py-1 rounded-full bg-[#123D2A]/5 text-xs font-semibold text-[#123D2A] hover:bg-[#123D2A] hover:text-white transition-colors"
                    >
                      {tr}
                    </button>
                  ))}
                </div>
              </div>

              {/* Live Suggestions */}
              {suggestions.length > 0 && (
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#202820]/50 mb-2">Instant Matches</p>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {suggestions.map((item) => (
                      <button
                        key={item._id}
                        onClick={() => {
                          setSearchOpen(false);
                          navigate(`/product/${item.slug}`);
                        }}
                        className="flex items-center gap-3 p-2 rounded-2xl hover:bg-[#FFF9EF] text-left transition-colors"
                      >
                        <img src={item.images?.[0]} alt={item.name} className="w-12 h-12 rounded-xl object-cover" />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-[#123D2A] truncate">{item.name}</p>
                          <p className="text-xs text-[#55A95B] font-semibold">{formatPrice(item.price)} • {item.categoryName}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
