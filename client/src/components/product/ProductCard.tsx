import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingCart, Eye, Star, Check } from 'lucide-react';
import { Product } from '../../types';
import { useAppStore } from '../../store/useAppStore';

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
}

export function ProductCard({ product, onQuickView }: ProductCardProps) {
  const { addToCart, toggleWishlist, wishlistIds, formatPrice } = useAppStore();
  const [selectedVariant, setSelectedVariant] = useState(product.variants?.[1]?.weightLabel || product.unit || '500g');
  const [justAdded, setJustAdded] = useState(false);

  const activeVariant =
    product.variants?.find((v) => v.weightLabel === selectedVariant) || product.variants?.[0];
  const displayPrice = activeVariant ? activeVariant.price : product.price;
  const displayOrigPrice = activeVariant ? activeVariant.originalPrice : product.originalPrice;
  const isWishlisted = wishlistIds.includes(product._id);

  const handleAdd = async () => {
    await addToCart(product, selectedVariant, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="group relative bg-white rounded-2xl border border-[#123D2A]/10 shadow-soft hover:shadow-elevated transition-all duration-300 overflow-hidden flex flex-col"
    >
      {/* Top Right Wishlist & Quick View */}
      <div className="absolute top-2.5 right-2.5 z-10 flex flex-col gap-1.5">
        <button
          onClick={() => toggleWishlist(product._id)}
          aria-label="Toggle wishlist"
          className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-all shadow-xs ${
            isWishlisted ? 'bg-[#E63946] text-white' : 'bg-white/90 text-[#123D2A] hover:bg-[#123D2A] hover:text-white'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>
        {onQuickView && (
          <button
            onClick={() => onQuickView(product)}
            aria-label="Quick view"
            className="w-8 h-8 rounded-full bg-white/90 text-[#123D2A] hover:bg-[#123D2A] hover:text-white flex items-center justify-center transition-all shadow-xs opacity-0 group-hover:opacity-100"
          >
            <Eye className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Image + Bottom-Left Discount Badge (matching reference) */}
      <Link to={`/product/${product.slug}`} className="relative aspect-[4/3] overflow-hidden bg-[#FFF9EF]">
        <img
          src={product.images?.[0] || 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=600'}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {product.discountPercentage > 0 && (
          <span className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-md text-[11px] font-extrabold bg-[#C7E86B] text-[#123D2A] shadow-xs">
            {product.discountPercentage}% OFF
          </span>
        )}
      </Link>

      {/* Details */}
      <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between">
        <div>
          <Link to={`/product/${product.slug}`} className="font-display font-bold text-sm sm:text-base text-[#123D2A] hover:text-[#55A95B] transition-colors line-clamp-1">
            {product.name}
          </Link>

          <div className="flex items-center gap-1 mt-1 text-xs">
            <Star className="w-3.5 h-3.5 fill-[#FFB703] text-[#FFB703]" />
            <span className="font-bold text-[#123D2A]">{product.rating}</span>
            <span className="text-[#202820]/50">({product.reviewCount})</span>
          </div>

          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-base sm:text-lg font-extrabold text-[#123D2A]">{formatPrice(displayPrice)}</span>
            {displayOrigPrice > displayPrice && (
              <span className="text-xs line-through text-[#202820]/40">{formatPrice(displayOrigPrice)}</span>
            )}
          </div>
        </div>

        {/* Bottom Row: Weight Dropdown + Green Cart Icon Button (matching reference) */}
        <div className="mt-3 pt-2.5 border-t border-[#123D2A]/8 flex items-center justify-between gap-2">
          <select
            value={selectedVariant}
            onChange={(e) => setSelectedVariant(e.target.value)}
            aria-label="Select weight"
            className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#FFF9EF] border border-[#123D2A]/15 text-xs font-semibold text-[#123D2A] focus:outline-none cursor-pointer"
          >
            {(product.variants && product.variants.length > 0 ? product.variants : [{ weightLabel: product.unit || '500g' }]).map((v) => (
              <option key={v.weightLabel} value={v.weightLabel}>
                {v.weightLabel}
              </option>
            ))}
          </select>

          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={handleAdd}
            disabled={product.stock <= 0}
            aria-label="Add to cart"
            className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors shrink-0 shadow-xs disabled:opacity-50 ${
              justAdded ? 'bg-[#55A95B] text-white' : 'bg-[#123D2A] hover:bg-[#55A95B] text-white'
            }`}
          >
            {justAdded ? <Check className="w-4 h-4" /> : <ShoppingCart className="w-4 h-4" />}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
