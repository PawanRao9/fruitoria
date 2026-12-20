import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, Heart, ArrowRight, ShoppingBag } from 'lucide-react';
import { api } from '../lib/api';
import { useAppStore } from '../store/useAppStore';

export function CartPage() {
  const { cartItems, savedForLater, updateCartItem, removeCartItem, saveForLater, moveToCart, formatPrice, user, addToast } = useAppStore();
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const navigate = useNavigate();

  const subtotal = cartItems.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
  const discount = appliedCoupon
    ? appliedCoupon.discountType === 'percentage'
      ? Math.min(appliedCoupon.maxDiscount || 999, (subtotal * appliedCoupon.discountAmount) / 100)
      : appliedCoupon.discountType === 'fixed'
        ? Math.min(appliedCoupon.discountAmount, subtotal)
        : 0
    : 0;
  const deliveryFee = subtotal >= 45 || subtotal === 0 || appliedCoupon?.discountType === 'free_delivery' ? 0 : 4.99;
  const tax = Number(((subtotal - discount) * 0.05).toFixed(2));
  const total = Math.max(0, subtotal - discount + deliveryFee + tax);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    if (!user) {
      addToast('Sign in to apply coupon codes', 'info');
      return;
    }
    try {
      const { data } = await api.post('/coupons/validate', { code: couponInput, subtotal });
      setAppliedCoupon(data.coupon);
      addToast(`Coupon ${data.coupon.code} applied!`);
    } catch (err: unknown) {
      addToast((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Invalid coupon', 'error');
    }
  };

  return (
    <div className="min-h-[80vh] bg-[#091F15] text-white py-10 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold">
            Your Cart <span className="text-base font-sans font-normal text-white/60">({cartItems.reduce((s, i) => s + i.quantity, 0)} items)</span>
          </h1>
          <Link to="/shop" className="text-xs font-bold text-[#C7E86B] hover:underline flex items-center gap-1">
            Continue Shopping <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {cartItems.length === 0 ? (
          <div className="rounded-3xl bg-[#0D2B1D] border border-white/10 p-14 text-center space-y-4">
            <ShoppingBag className="w-12 h-12 text-[#C7E86B] mx-auto" />
            <h2 className="font-serif text-2xl font-bold">Your cart is empty</h2>
            <p className="text-sm text-white/65">Explore freshly harvested orchard fruits and custom baskets.</p>
            <Link to="/shop" className="inline-flex px-6 py-3 rounded-full bg-[#C7E86B] text-[#091F15] font-extrabold text-sm">
              Browse Catalogue
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {/* Left: Dark Green Product List */}
            <div className="lg:col-span-7 space-y-3.5">
              {cartItems.map((item) => {
                const id = item._id || `${item.product._id}-${item.variantLabel}`;
                return (
                  <div key={id} className="rounded-2xl bg-[#0D2B1D] border border-white/10 p-4 flex flex-wrap sm:flex-nowrap items-center gap-4">
                    <img
                      src={item.product?.images?.[0]}
                      alt={item.product?.name}
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover shrink-0 bg-white/5"
                    />
                    <div className="flex-1 min-w-0">
                      <Link to={`/product/${item.product?.slug}`} className="font-bold text-sm sm:text-base text-white hover:text-[#C7E86B] truncate block">
                        {item.customBasket ? item.customBasket.name : item.product?.name}
                      </Link>
                      <p className="text-xs text-white/60 mt-0.5">{item.variantLabel}</p>
                      {user && item._id && (
                        <button onClick={() => saveForLater(item._id!)} className="text-[11px] text-[#C7E86B] mt-1.5 flex items-center gap-1 hover:underline">
                          <Heart className="w-3 h-3" /> Save for Later
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-4 ml-auto">
                      <span className="font-bold text-sm sm:text-base">{formatPrice(item.unitPrice * item.quantity)}</span>
                      <div className="flex items-center rounded-lg bg-[#091F15] border border-white/15">
                        <button onClick={() => updateCartItem(id, item.quantity - 1)} className="p-2 hover:text-[#C7E86B]"><Minus className="w-3.5 h-3.5" /></button>
                        <span className="px-2.5 text-xs font-bold">{item.quantity}</span>
                        <button onClick={() => updateCartItem(id, item.quantity + 1)} className="p-2 hover:text-[#C7E86B]"><Plus className="w-3.5 h-3.5" /></button>
                      </div>
                      <button onClick={() => removeCartItem(id)} className="text-white/50 hover:text-red-400">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {savedForLater.length > 0 && (
                <div className="pt-4 space-y-3">
                  <h3 className="text-sm font-bold text-[#C7E86B]">Saved for Later ({savedForLater.length})</h3>
                  {savedForLater.map((item) => (
                    <div key={item._id} className="rounded-2xl bg-[#0D2B1D]/60 border border-white/10 p-3.5 flex items-center justify-between gap-3 text-xs">
                      <span>{item.product?.name} ({item.variantLabel}) — {formatPrice(item.unitPrice)}</span>
                      <button onClick={() => moveToCart(item._id!)} className="px-3 py-1.5 rounded-lg bg-[#C7E86B] text-[#091F15] font-bold">
                        Move to Cart
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Dark Green Order Summary + Coupon Card */}
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-3xl bg-[#0D2B1D] border border-white/10 p-6 space-y-4">
                <h2 className="font-serif text-xl font-bold">Order Summary</h2>
                <div className="space-y-2.5 text-sm text-white/80">
                  <div className="flex justify-between"><span>Subtotal</span><span className="font-bold text-white">{formatPrice(subtotal)}</span></div>
                  {discount > 0 && (
                    <div className="flex justify-between text-[#C7E86B]"><span>Discount ({appliedCoupon?.code})</span><span>-{formatPrice(discount)}</span></div>
                  )}
                  <div className="flex justify-between"><span>Delivery Fee</span><span className="text-[#C7E86B] font-semibold">{deliveryFee === 0 ? 'FREE' : formatPrice(deliveryFee)}</span></div>
                  <div className="flex justify-between"><span>Taxes (5%)</span><span>{formatPrice(tax)}</span></div>
                  <div className="pt-3 border-t border-white/10 flex justify-between text-xl font-extrabold text-white">
                    <span>Total</span><span>{formatPrice(total)}</span>
                  </div>
                </div>
                <button
                  onClick={() => navigate(appliedCoupon ? `/checkout?coupon=${appliedCoupon.code}` : '/checkout')}
                  className="w-full py-3.5 rounded-xl bg-[#C7E86B] hover:bg-white text-[#091F15] font-extrabold text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  Proceed to Checkout <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleApplyCoupon} className="rounded-3xl bg-[#0D2B1D] border border-white/10 p-5 space-y-3">
                <p className="text-xs font-bold text-white/80">Apply Coupon</p>
                <div className="flex gap-2">
                  <input
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Enter code (e.g. FRESH15)"
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#091F15] border border-white/15 text-xs text-white focus:outline-none"
                  />
                  <button type="submit" className="px-4 py-2.5 rounded-xl bg-[#55A95B] text-white text-xs font-bold">Apply</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
