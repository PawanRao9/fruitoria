import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, ShoppingBag, Leaf, MapPin, ShieldCheck } from 'lucide-react';
import { Product } from '../../types';
import { useAppStore } from '../../store/useAppStore';

export function QuickViewModal({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const { addToCart, formatPrice } = useAppStore();
  const [variant, setVariant] = useState(product?.variants?.[1]?.weightLabel || '500g');
  const [qty, setQty] = useState(1);

  if (!product) return null;
  const activeVariant = product.variants?.find((v) => v.weightLabel === variant) || product.variants?.[0];
  const price = activeVariant ? activeVariant.price : product.price;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-elevated grid md:grid-cols-2"
        >
          <div className="relative bg-[#FFF9EF] aspect-square md:aspect-auto">
            <img src={product.images?.[0]} alt={product.name} className="w-full h-full object-cover" />
            {product.isOrganic && (
              <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#123D2A] text-[#C7E86B] text-xs font-semibold flex items-center gap-1">
                <Leaf className="w-3.5 h-3.5" /> Certified Organic
              </span>
            )}
          </div>
          <div className="p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold uppercase tracking-wider text-[#55A95B]">{product.categoryName}</span>
                <button onClick={onClose} className="p-1.5 rounded-full hover:bg-gray-100">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <h3 className="font-serif text-2xl font-bold text-[#123D2A] mt-1">{product.name}</h3>
              <div className="flex items-center gap-3 mt-2 text-xs text-[#202820]/70">
                <span className="flex items-center gap-1 font-bold text-[#202820]">
                  <Star className="w-4 h-4 fill-[#FFB703] text-[#FFB703]" /> {product.rating} ({product.reviewCount} reviews)
                </span>
                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-[#55A95B]" /> {product.origin}</span>
              </div>
              <p className="text-sm text-[#202820]/75 mt-4 leading-relaxed">{product.description}</p>

              <div className="mt-4 p-3 rounded-2xl bg-[#FFF9EF] flex items-center justify-between text-xs">
                <span><strong>{product.nutrition?.calories} kcal</strong> / 100g</span>
                <span>Vitamins: <strong>{product.nutrition?.vitamins?.slice(0, 2).join(', ')}</strong></span>
              </div>

              <div className="mt-5">
                <label className="text-xs font-bold uppercase text-[#202820]/60">Select Weight</label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {product.variants?.map((v) => (
                    <button
                      key={v.weightLabel}
                      onClick={() => setVariant(v.weightLabel)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                        variant === v.weightLabel
                          ? 'bg-[#123D2A] text-[#C7E86B] border-[#123D2A]'
                          : 'border-gray-200 hover:border-[#55A95B]'
                      }`}
                    >
                      {v.weightLabel} — {formatPrice(v.price)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="text-2xl font-extrabold text-[#123D2A]">{formatPrice(price * qty)}</span>
                  <p className="text-[11px] text-[#55A95B] flex items-center gap-1 mt-0.5">
                    <ShieldCheck className="w-3.5 h-3.5" /> {product.expectedFreshness}
                  </p>
                </div>
                <div className="flex items-center border rounded-xl overflow-hidden">
                  <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-3 py-1.5 hover:bg-gray-100 font-bold">-</button>
                  <span className="px-3 py-1.5 text-sm font-bold">{qty}</span>
                  <button onClick={() => setQty(qty + 1)} className="px-3 py-1.5 hover:bg-gray-100 font-bold">+</button>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    addToCart(product, variant, qty);
                    onClose();
                  }}
                  className="flex-1 py-3 rounded-xl bg-[#123D2A] hover:bg-[#55A95B] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <ShoppingBag className="w-4 h-4" /> Add to Cart
                </button>
                <Link
                  to={`/product/${product.slug}`}
                  onClick={onClose}
                  className="px-4 py-3 rounded-xl border border-[#123D2A]/20 font-bold text-sm text-[#123D2A] hover:bg-[#FFF9EF]"
                >
                  Full Details
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
