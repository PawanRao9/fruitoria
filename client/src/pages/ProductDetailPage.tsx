import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Star, Leaf, MapPin, ShieldCheck, Share2, ShoppingBag, Heart, Thermometer, Zap } from 'lucide-react';
import { api } from '../lib/api';
import { Product } from '../types';
import { useAppStore } from '../store/useAppStore';
import { ProductCard } from '../components/product/ProductCard';

export function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, wishlistIds, formatPrice, addToast, addRecentlyViewed, recentlyViewed, user } = useAppStore();
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [related, setRelated] = useState<Product[]>([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState('500g');
  const [qty, setQty] = useState(1);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });

  useEffect(() => {
    if (!slug) return;
    api.get(`/products/${slug}`).then((res) => {
      const p: Product = res.data.product;
      setProduct(p);
      setReviews(res.data.reviews || []);
      setRelated(res.data.related || []);
      setSelectedVariant(p.variants?.[1]?.weightLabel || p.unit || '500g');
      setSelectedImage(0);
      addRecentlyViewed(p);
    });
  }, [slug]);

  if (!product) {
    return <div className="max-w-7xl mx-auto px-6 py-20 text-center">Loading fresh harvest details...</div>;
  }

  const activeVariant = product.variants?.find((v) => v.weightLabel === selectedVariant) || product.variants?.[0];
  const price = activeVariant ? activeVariant.price : product.price;
  const origPrice = activeVariant ? activeVariant.originalPrice : product.originalPrice;
  const stock = activeVariant ? activeVariant.stock : product.stock;
  const isWishlisted = wishlistIds.includes(product._id);

  const handleBuyNow = async () => {
    await addToCart(product, selectedVariant, qty);
    navigate('/checkout');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      addToast('Sign in to leave a review', 'info');
      return;
    }
    const { data } = await api.post(`/products/${product._id}/reviews`, reviewForm);
    setReviews((r) => [data.review, ...r]);
    setReviewForm({ rating: 5, title: '', comment: '' });
    addToast('Thank you for your review!');
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-14">
      <nav className="text-xs text-gray-500 flex gap-2">
        <Link to="/" className="hover:text-[#123D2A]">Home</Link> /
        <Link to={`/shop?category=${encodeURIComponent(product.categoryName)}`} className="hover:text-[#123D2A]">{product.categoryName}</Link> /
        <span className="text-[#123D2A] font-semibold">{product.name}</span>
      </nav>

      {/* Main Product Section (Left: Vertical Thumbnails + Large Image; Right: Details & Actions) */}
      <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-6 flex flex-col-reverse sm:flex-row gap-4">
          {product.images && product.images.length > 0 && (
            <div className="flex sm:flex-col gap-3 shrink-0">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 transition-all ${
                    selectedImage === i ? 'border-[#123D2A] shadow-sm' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
          <div className="flex-1 aspect-square rounded-3xl overflow-hidden bg-white border border-[#123D2A]/10 group shadow-soft">
            <img
              src={product.images?.[selectedImage] || product.images?.[0]}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 cursor-zoom-in"
            />
          </div>
        </div>

        <div className="lg:col-span-6 space-y-5 bg-white p-6 sm:p-8 rounded-3xl border border-[#123D2A]/10 shadow-soft">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#123D2A]">{product.name}</h1>
            <div className="flex flex-wrap items-center gap-4 mt-2.5 text-xs">
              <span className="flex items-center gap-1 font-bold text-[#123D2A]">
                <Star className="w-4 h-4 fill-[#FFB703] text-[#FFB703]" /> {product.rating} ({reviews.length} reviews)
              </span>
              <span className="flex items-center gap-1 text-gray-500"><MapPin className="w-3.5 h-3.5 text-[#55A95B]" /> {product.origin}</span>
              <span className={`font-bold ${stock > 0 ? 'text-[#55A95B]' : 'text-red-500'}`}>
                {stock > 0 ? `${stock} in stock` : 'Out of Stock'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-3xl font-extrabold text-[#123D2A]">{formatPrice(price * qty)}</span>
            {origPrice > price && (
              <>
                <span className="text-base line-through text-gray-400">{formatPrice(origPrice * qty)}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#C7E86B] text-[#123D2A] text-xs font-extrabold">
                  {product.discountPercentage}% OFF
                </span>
              </>
            )}
          </div>

          <p className="text-sm text-[#202820]/75 leading-relaxed">{product.shortDescription} {product.description}</p>

          {/* Weight Selection */}
          <div>
            <label className="text-xs font-bold uppercase text-gray-400">Weight:</label>
            <div className="flex flex-wrap gap-2 mt-2">
              {product.variants?.map((v) => (
                <button
                  key={v.weightLabel}
                  onClick={() => setSelectedVariant(v.weightLabel)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                    selectedVariant === v.weightLabel
                      ? 'bg-[#123D2A] text-[#C7E86B] border-[#123D2A]'
                      : 'bg-[#FFF9EF] border-gray-200 hover:border-[#55A95B]'
                  }`}
                >
                  {v.weightLabel}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity */}
          <div className="flex items-center gap-4">
            <span className="text-xs font-bold uppercase text-gray-400">Quantity:</span>
            <div className="flex items-center border rounded-xl bg-[#FFF9EF]">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-3.5 py-2 font-bold">-</button>
              <span className="px-3 text-sm font-bold">{qty}</span>
              <button onClick={() => setQty(Math.min(stock, qty + 1))} className="px-3.5 py-2 font-bold">+</button>
            </div>
          </div>

          {/* CTAs: Add to Cart, Buy Now, Add to Wishlist */}
          <div className="grid sm:grid-cols-2 gap-3 pt-2">
            <button
              onClick={() => addToCart(product, selectedVariant, qty)}
              disabled={stock <= 0}
              className="py-3.5 rounded-xl bg-[#123D2A] hover:bg-[#55A95B] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <ShoppingBag className="w-4 h-4" /> Add to Cart
            </button>
            <button
              onClick={handleBuyNow}
              disabled={stock <= 0}
              className="py-3.5 rounded-xl bg-[#C7E86B] hover:bg-[#55A95B] hover:text-white text-[#123D2A] font-extrabold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <Zap className="w-4 h-4" /> Buy Now
            </button>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => toggleWishlist(product._id)}
              className={`flex-1 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 ${
                isWishlisted ? 'bg-[#E63946] text-white border-[#E63946]' : 'border-[#123D2A]/20 text-[#123D2A]'
              }`}
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} /> {isWishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}
            </button>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href);
                addToast('Product link copied!', 'info');
              }}
              className="px-4 py-2.5 rounded-xl border border-[#123D2A]/20 text-xs font-bold flex items-center gap-1.5"
            >
              <Share2 className="w-4 h-4" /> Share
            </button>
          </div>

          {/* 3 Trust Badges */}
          <div className="grid grid-cols-3 gap-2 pt-4 border-t text-[11px] font-semibold text-[#123D2A]">
            <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-[#55A95B] shrink-0" /> Freshly Harvested</span>
            <span className="flex items-center gap-1.5"><Leaf className="w-4 h-4 text-[#55A95B] shrink-0" /> {product.isOrganic ? '100% Organic' : 'Farm Certified'}</span>
            <span className="flex items-center gap-1.5"><Thermometer className="w-4 h-4 text-[#55A95B] shrink-0" /> {product.farmName}</span>
          </div>
        </div>
      </div>

      {/* Below: Nutrition, Storage & Reviews */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="p-6 rounded-3xl bg-white border border-[#123D2A]/10">
          <h3 className="font-serif text-xl font-bold text-[#123D2A] mb-3">Nutritional Information (per 100g)</h3>
          <div className="grid grid-cols-2 gap-2 text-xs text-gray-700">
            <p>Calories: <strong>{product.nutrition?.calories} kcal</strong></p>
            <p>Fiber: <strong>{product.nutrition?.fiber}</strong></p>
            <p>Vitamins: <strong>{product.nutrition?.vitamins?.join(', ')}</strong></p>
            <p>Minerals: <strong>{product.nutrition?.minerals?.join(', ')}</strong></p>
          </div>
        </div>
        <div className="p-6 rounded-3xl bg-white border border-[#123D2A]/10">
          <h3 className="font-serif text-xl font-bold text-[#123D2A] mb-3">Storage & Freshness</h3>
          <p className="text-xs text-gray-600 leading-relaxed">{product.storageInstructions}</p>
          <p className="text-xs text-[#55A95B] font-semibold mt-2">Expected shelf life: {product.shelfLife}</p>
        </div>
      </div>

      {/* Reviews */}
      <section className="grid lg:grid-cols-3 gap-8 pt-6 border-t border-[#123D2A]/10">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="font-serif text-2xl font-bold text-[#123D2A]">Customer Reviews ({reviews.length})</h2>
          {reviews.map((r) => (
            <div key={r._id} className="bg-white p-5 rounded-2xl border border-[#123D2A]/8">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-[#123D2A]">{r.userName}</span>
                <span className="text-xs font-bold text-[#FFB703]">{'★'.repeat(r.rating)}</span>
              </div>
              <p className="font-semibold text-xs mt-1">{r.title}</p>
              <p className="text-xs text-gray-600 mt-1">{r.comment}</p>
            </div>
          ))}
        </div>
        <form onSubmit={handleReviewSubmit} className="bg-white p-6 rounded-3xl border border-[#123D2A]/10 h-fit space-y-3">
          <h3 className="font-bold text-sm text-[#123D2A]">Write a Review</h3>
          <select value={reviewForm.rating} onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })} className="w-full p-2.5 rounded-xl border text-xs">
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Stars</option>)}
          </select>
          <input required placeholder="Review headline" value={reviewForm.title} onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })} className="w-full p-2.5 rounded-xl border text-xs" />
          <textarea required rows={3} placeholder="Share how fresh it arrived..." value={reviewForm.comment} onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })} className="w-full p-2.5 rounded-xl border text-xs" />
          <button type="submit" className="w-full py-2.5 rounded-xl bg-[#123D2A] text-white text-xs font-bold">Submit Review</button>
        </form>
      </section>

      {related.length > 0 && (
        <section>
          <h2 className="font-serif text-2xl font-bold text-[#123D2A] mb-6">Related Fruits</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {related.slice(0, 4).map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>
      )}

      {recentlyViewed.length > 1 && (
        <section>
          <h2 className="font-serif text-2xl font-bold text-[#123D2A] mb-6">Recently Viewed</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {recentlyViewed.filter((p) => p._id !== product._id).slice(0, 4).map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
