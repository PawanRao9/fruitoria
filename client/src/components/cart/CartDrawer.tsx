import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, Sparkles } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

export function CartDrawer() {
  const { cartOpen, setCartOpen, cartItems, updateCartItem, removeCartItem, formatPrice, t } = useAppStore();

  const subtotal = cartItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const freeDeliveryThreshold = 45;
  const progress = Math.min(100, (subtotal / freeDeliveryThreshold) * 100);
  const remaining = Math.max(0, freeDeliveryThreshold - subtotal);

  return (
    <AnimatePresence>
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 bg-black/45 backdrop-blur-sm"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative w-full max-w-md bg-[#FFF9EF] h-full shadow-2xl flex flex-col z-10"
          >
            {/* Header */}
            <div className="p-5 bg-[#123D2A] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#C7E86B]" />
                <h2 className="font-display font-bold text-lg">Your Fresh Cart ({cartItems.reduce((s, i) => s + i.quantity, 0)})</h2>
              </div>
              <button onClick={() => setCartOpen(false)} className="p-1.5 rounded-full hover:bg-white/10">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Free Delivery Progress */}
            <div className="px-5 py-3 bg-[#C7E86B]/25 border-b border-[#123D2A]/10">
              <div className="flex items-center justify-between text-xs font-semibold text-[#123D2A] mb-1.5">
                <span className="flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#55A95B]" />
                  {remaining > 0 ? `Add ${formatPrice(remaining)} more for FREE chilled delivery` : 'Unlocked FREE chilled delivery!'}
                </span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="h-2 bg-white rounded-full overflow-hidden">
                <div className="h-full bg-[#55A95B] transition-all duration-500" style={{ width: `${progress}%` }} />
              </div>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3 custom-scrollbar">
              {cartItems.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-16 h-16 rounded-full bg-[#123D2A]/10 mx-auto flex items-center justify-center mb-4">
                    <ShoppingBag className="w-8 h-8 text-[#123D2A]/40" />
                  </div>
                  <h3 className="font-bold text-[#123D2A]">Your basket is empty</h3>
                  <p className="text-sm text-[#202820]/60 mt-1 mb-5">Explore freshly harvested fruits and custom baskets.</p>
                  <Link
                    to="/shop"
                    onClick={() => setCartOpen(false)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#123D2A] text-white text-sm font-bold"
                  >
                    {t('exploreFruits')}
                  </Link>
                </div>
              ) : (
                cartItems.map((item) => {
                  const id = item._id || `${item.product._id}-${item.variantLabel}`;
                  return (
                    <div key={id} className="bg-white p-3.5 rounded-2xl border border-[#123D2A]/8 flex gap-3 shadow-sm">
                      <img
                        src={item.product?.images?.[0] || 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=200'}
                        alt={item.product?.name}
                        className="w-20 h-20 rounded-xl object-cover shrink-0 bg-[#FFF9EF]"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start gap-2">
                          <Link
                            to={`/product/${item.product?.slug}`}
                            onClick={() => setCartOpen(false)}
                            className="font-bold text-sm text-[#123D2A] truncate hover:text-[#55A95B]"
                          >
                            {item.customBasket ? item.customBasket.name : item.product?.name}
                          </Link>
                          <button onClick={() => removeCartItem(id)} className="text-gray-400 hover:text-red-500">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <span className="text-xs text-[#202820]/60">{item.variantLabel}</span>
                        <div className="flex items-center justify-between mt-2.5">
                          <div className="flex items-center border border-gray-200 rounded-lg bg-[#FFF9EF]">
                            <button
                              onClick={() => updateCartItem(id, item.quantity - 1)}
                              className="p-1.5 hover:text-[#123D2A]"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2.5 text-xs font-bold">{item.quantity}</span>
                            <button
                              onClick={() => updateCartItem(id, item.quantity + 1)}
                              className="p-1.5 hover:text-[#123D2A]"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="font-extrabold text-sm text-[#123D2A]">
                            {formatPrice(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            {cartItems.length > 0 && (
              <div className="p-5 bg-white border-t border-[#123D2A]/10 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-[#202820]/70">Subtotal</span>
                  <span className="font-extrabold text-lg text-[#123D2A]">{formatPrice(subtotal)}</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/cart"
                    onClick={() => setCartOpen(false)}
                    className="py-3 rounded-xl border border-[#123D2A]/20 text-center text-sm font-bold text-[#123D2A] hover:bg-[#FFF9EF]"
                  >
                    View Full Cart
                  </Link>
                  <Link
                    to="/checkout"
                    onClick={() => setCartOpen(false)}
                    className="py-3 rounded-xl bg-[#123D2A] hover:bg-[#55A95B] text-white text-center text-sm font-bold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    Checkout <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
