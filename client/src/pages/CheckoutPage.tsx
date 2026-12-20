import { useEffect, useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, CreditCard, MapPin, Calendar, ShieldCheck, ArrowRight, Plus } from 'lucide-react';
import { api } from '../lib/api';
import { useAppStore } from '../store/useAppStore';

const STEPS = ['Address', 'Delivery', 'Payment', 'Review'];

export function CheckoutPage() {
  const { user, cartItems, clearCart, formatPrice, addToast, initAuth } = useAppStore();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<any>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    label: 'Home',
    recipientName: user?.fullName || '',
    phone: user?.phone || '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States',
    deliveryInstructions: '',
  });
  const [slot, setSlot] = useState({ date: new Date().toISOString().slice(0, 10), timeWindow: '09:00 AM - 12:00 PM' });
  const [couponCode, setCouponCode] = useState(searchParams.get('coupon') || '');
  const [redeemPoints, setRedeemPoints] = useState(0);
  const [pricing, setPricing] = useState<any>(null);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi' | 'wallet' | 'apple_pay' | 'google_pay' | 'net_banking' | 'cod'>('card');
  const [placing, setPlacing] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<any>(null);

  useEffect(() => {
    if (!user) return;
    api.get('/addresses').then((res) => {
      const list = res.data.addresses || [];
      setAddresses(list);
      if (list.length > 0) setSelectedAddress(list[0]);
      else setShowAddForm(true);
    });
  }, [user]);

  const fetchPreview = async (code = couponCode, pts = redeemPoints) => {
    if (!user || cartItems.length === 0) return;
    try {
      const { data } = await api.post('/orders/preview', {
        items: cartItems.map((i) => ({
          productId: i.product._id,
          variantLabel: i.variantLabel,
          quantity: i.quantity,
          customBasket: i.customBasket,
        })),
        couponCode: code || undefined,
        redeemPoints: pts,
      });
      setPricing(data.pricing);
    } catch (err: unknown) {
      addToast((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Could not apply coupon', 'error');
    }
  };

  useEffect(() => {
    fetchPreview();
  }, [cartItems.length, user?._id]);

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-6 py-20 text-center bg-white rounded-3xl my-12 border">
        <h2 className="font-serif text-2xl font-bold text-[#123D2A]">Sign in to Complete Checkout</h2>
        <p className="text-sm text-gray-500 mt-2 mb-6">Your cart items are safely saved and will sync automatically.</p>
        <Link to="/login?redirect=/checkout" className="px-6 py-3 rounded-xl bg-[#123D2A] text-white font-bold text-sm">
          Sign In / Create Account
        </Link>
      </div>
    );
  }

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data } = await api.post('/addresses', newAddress);
    setAddresses([data.address, ...addresses]);
    setSelectedAddress(data.address);
    setShowAddForm(false);
    addToast('Address saved!');
  };

  const handleDeleteAddress = async (addrId: string) => {
    await api.delete(`/addresses/${addrId}`);
    const remaining = addresses.filter((a) => a._id !== addrId);
    setAddresses(remaining);
    if (selectedAddress?._id === addrId) setSelectedAddress(remaining[0] || null);
    addToast('Address removed', 'info');
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      addToast('Please select or add a delivery address', 'error');
      setStep(0);
      return;
    }
    setPlacing(true);
    try {
      if (paymentMethod !== 'cod' && pricing) {
        await api.post('/payments/create-intent', {
          amount: pricing.total,
          currency: user.preferredCurrency || 'USD',
          method: paymentMethod,
        });
      }
      const { data } = await api.post('/orders', {
        items: cartItems.map((i) => ({
          productId: i.product._id,
          variantLabel: i.variantLabel,
          quantity: i.quantity,
          customBasket: i.customBasket,
        })),
        shippingAddress: selectedAddress,
        deliverySlot: slot,
        couponCode: pricing?.couponCode,
        redeemPoints,
        paymentMethod,
        idempotencyKey: `idem_${user._id}_${Date.now()}`,
      });
      setPlacedOrder(data.order);
      await clearCart();
      await initAuth();
      addToast(`Order ${data.order.orderNumber} placed successfully!`);
    } catch (err: unknown) {
      addToast((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Checkout failed', 'error');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#123D2A]">Checkout</h1>
        <Link to="/cart" className="text-xs font-bold text-[#55A95B] hover:underline">← Back to Cart</Link>
      </div>

      {/* Horizontal 4-Step Progress Indicator (Address -> Delivery -> Payment -> Review) */}
      {!placedOrder && (
        <div className="grid grid-cols-4 gap-2 max-w-2xl">
          {STEPS.map((label, idx) => (
            <button
              key={label}
              onClick={() => setStep(idx)}
              className="flex flex-col items-center gap-1.5 group"
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold transition-colors ${
                  step >= idx ? 'bg-[#123D2A] text-[#C7E86B]' : 'bg-white border border-[#123D2A]/15 text-gray-400'
                }`}
              >
                {idx + 1}
              </div>
              <span className={`text-xs font-bold ${step === idx ? 'text-[#123D2A]' : 'text-gray-400'}`}>{label}</span>
            </button>
          ))}
        </div>
      )}

      {placedOrder ? (
        <div className="bg-white rounded-3xl p-10 border border-[#123D2A]/10 text-center space-y-4 max-w-xl mx-auto shadow-soft">
          <CheckCircle2 className="w-16 h-16 text-[#55A95B] mx-auto" />
          <h2 className="font-serif text-3xl font-bold text-[#123D2A]">Order Confirmed!</h2>
          <p className="text-sm text-gray-600">
            Order <strong>{placedOrder.orderNumber}</strong> is confirmed. You earned <strong>{placedOrder.loyaltyPointsEarned} Fresh Rewards points</strong>!
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button onClick={() => navigate(`/orders/${placedOrder._id}`)} className="px-6 py-3 rounded-xl bg-[#123D2A] text-white font-bold text-sm">
              Track Live Order
            </button>
            <Link to="/shop" className="px-6 py-3 rounded-xl border border-gray-200 font-bold text-sm">Continue Shopping</Link>
          </div>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left Main Step Content */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-[#123D2A]/10 shadow-soft space-y-6">
            {step === 0 && (
              <div className="space-y-5">
                <div className="flex justify-between items-center">
                  <h2 className="font-bold text-lg text-[#123D2A] flex items-center gap-2"><MapPin className="w-5 h-5 text-[#55A95B]" /> Delivery Address</h2>
                  <button onClick={() => setShowAddForm(!showAddForm)} className="text-xs font-bold text-[#55A95B] flex items-center gap-1">
                    <Plus className="w-3.5 h-3.5" /> Add New Address
                  </button>
                </div>

                <div className="space-y-3">
                  {addresses.map((addr) => (
                    <div
                      key={addr._id}
                      onClick={() => setSelectedAddress(addr)}
                      className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex justify-between items-start ${
                        selectedAddress?._id === addr._id ? 'border-[#123D2A] bg-[#FFF9EF]' : 'border-gray-100'
                      }`}
                    >
                      <div>
                        <p className="font-bold text-sm text-[#123D2A]">{addr.recipientName}</p>
                        <p className="text-xs text-gray-600 mt-0.5">{addr.street}, {addr.city}, {addr.state} {addr.postalCode}</p>
                        <p className="text-xs text-gray-400 mt-1">{addr.phone}</p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        {addr.isDefault && <span className="px-2 py-0.5 rounded-full bg-[#C7E86B] text-[#123D2A] text-[10px] font-bold">Default</span>}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteAddress(addr._id);
                          }}
                          className="text-[11px] font-bold text-red-500 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {showAddForm && (
                  <form onSubmit={handleSaveAddress} className="pt-4 border-t grid sm:grid-cols-2 gap-3">
                    <input required placeholder="Recipient Name" value={newAddress.recipientName} onChange={(e) => setNewAddress({ ...newAddress, recipientName: e.target.value })} className="p-2.5 rounded-xl border text-xs" />
                    <input required placeholder="Phone" value={newAddress.phone} onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })} className="p-2.5 rounded-xl border text-xs" />
                    <input required placeholder="Street Address" value={newAddress.street} onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })} className="sm:col-span-2 p-2.5 rounded-xl border text-xs" />
                    <input required placeholder="City" value={newAddress.city} onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })} className="p-2.5 rounded-xl border text-xs" />
                    <input required placeholder="State" value={newAddress.state} onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })} className="p-2.5 rounded-xl border text-xs" />
                    <input required placeholder="Postal Code" value={newAddress.postalCode} onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })} className="p-2.5 rounded-xl border text-xs" />
                    <button type="submit" className="py-2.5 rounded-xl bg-[#55A95B] text-white text-xs font-bold">Save Address</button>
                  </form>
                )}

                <button onClick={() => setStep(1)} className="w-full py-3.5 rounded-xl bg-[#123D2A] text-white text-sm font-bold flex items-center justify-center gap-2">
                  Continue to Delivery <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-5">
                <h2 className="font-bold text-lg text-[#123D2A] flex items-center gap-2"><Calendar className="w-5 h-5 text-[#55A95B]" /> Delivery Date & Time Slot</h2>
                <input type="date" value={slot.date} onChange={(e) => setSlot({ ...slot, date: e.target.value })} className="p-3 rounded-xl border text-sm w-full" />
                <div className="grid sm:grid-cols-2 gap-3">
                  {['07:00 AM - 09:00 AM (Dawn Express)', '09:00 AM - 12:00 PM', '12:00 PM - 04:00 PM', '04:00 PM - 08:00 PM'].map((w) => (
                    <button
                      key={w}
                      onClick={() => setSlot({ ...slot, timeWindow: w })}
                      className={`p-4 rounded-2xl border-2 text-left text-xs font-bold ${slot.timeWindow === w ? 'border-[#123D2A] bg-[#FFF9EF]' : 'border-gray-100'}`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
                <button onClick={() => setStep(2)} className="w-full py-3.5 rounded-xl bg-[#123D2A] text-white text-sm font-bold flex items-center justify-center gap-2">
                  Continue to Payment <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <h2 className="font-bold text-lg text-[#123D2A] flex items-center gap-2"><CreditCard className="w-5 h-5 text-[#55A95B]" /> Payment & Coupons</h2>
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 shrink-0" /> Sandbox Mode: Secure tokenized simulation. No real card is charged.
                </div>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {[
                    { id: 'card', label: 'Credit / Debit Card' },
                    { id: 'upi', label: 'UPI Instant Pay' },
                    { id: 'apple_pay', label: 'Apple Pay' },
                    { id: 'google_pay', label: 'Google Pay' },
                    { id: 'wallet', label: 'Digital Wallet' },
                    { id: 'cod', label: 'Cash on Delivery' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setPaymentMethod(m.id as typeof paymentMethod)}
                      className={`p-3.5 rounded-2xl border-2 text-left text-xs font-bold ${paymentMethod === m.id ? 'border-[#123D2A] bg-[#FFF9EF]' : 'border-gray-100'}`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2 pt-2">
                  <input value={couponCode} onChange={(e) => setCouponCode(e.target.value)} placeholder="Coupon code (e.g. FRESH15)" className="flex-1 p-2.5 rounded-xl border text-xs" />
                  <button onClick={() => fetchPreview(couponCode, redeemPoints)} className="px-4 py-2.5 rounded-xl bg-[#55A95B] text-white text-xs font-bold">Apply</button>
                </div>
                <div className="flex items-center justify-between text-xs bg-[#FFF9EF] p-3 rounded-xl">
                  <span>Use Fresh Rewards ({user.loyaltyPoints} pts available)</span>
                  <input type="number" min={0} max={user.loyaltyPoints} step={100} value={redeemPoints} onChange={(e) => setRedeemPoints(Number(e.target.value))} className="w-24 p-1.5 rounded-lg border bg-white" />
                </div>
                <button onClick={() => setStep(3)} className="w-full py-3.5 rounded-xl bg-[#123D2A] text-white text-sm font-bold flex items-center justify-center gap-2">
                  Review Order <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <h2 className="font-bold text-lg text-[#123D2A]">Review & Confirm</h2>
                <div className="p-4 rounded-2xl bg-[#FFF9EF] text-xs space-y-1">
                  <p><strong>Deliver to:</strong> {selectedAddress?.recipientName}, {selectedAddress?.street}, {selectedAddress?.city}</p>
                  <p><strong>Slot:</strong> {slot.date} • {slot.timeWindow}</p>
                  <p><strong>Payment:</strong> {paymentMethod.toUpperCase()}</p>
                </div>
                {cartItems.map((item) => (
                  <div key={item._id || item.product._id} className="flex justify-between text-xs py-2 border-b">
                    <span>{item.customBasket ? item.customBasket.name : item.product.name} ({item.variantLabel}) × {item.quantity}</span>
                    <span className="font-bold">{formatPrice(item.unitPrice * item.quantity)}</span>
                  </div>
                ))}
                <button
                  onClick={handlePlaceOrder}
                  disabled={placing}
                  className="w-full py-4 rounded-xl bg-[#123D2A] hover:bg-[#55A95B] text-[#C7E86B] hover:text-white font-extrabold text-sm transition-colors"
                >
                  {placing ? 'Placing Order...' : `Confirm & Pay ${pricing ? formatPrice(pricing.total) : ''}`}
                </button>
              </div>
            )}
          </div>

          {/* Right: Visual Fruit Basket + Server-Verified Summary */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-3xl overflow-hidden border border-[#123D2A]/10 bg-white shadow-soft">
              <img
                src="https://images.unsplash.com/photo-1519996529931-28324d5a630e?auto=format&fit=crop&w=900&q=80"
                alt="Fresh Fruit Basket"
                className="w-full h-44 object-cover"
              />
              {pricing && (
                <div className="p-6 space-y-2.5 text-xs">
                  <h3 className="font-serif text-lg font-bold text-[#123D2A] mb-2">Order Summary</h3>
                  <div className="flex justify-between"><span>Subtotal</span><span className="font-bold">{formatPrice(pricing.subtotal)}</span></div>
                  {pricing.discount > 0 && (
                    <div className="flex justify-between text-[#55A95B]"><span>Coupon ({pricing.couponCode})</span><span>-{formatPrice(pricing.discount)}</span></div>
                  )}
                  {pricing.loyaltyDiscount > 0 && (
                    <div className="flex justify-between text-[#55A95B]"><span>Rewards ({pricing.loyaltyPointsUsed} pts)</span><span>-{formatPrice(pricing.loyaltyDiscount)}</span></div>
                  )}
                  <div className="flex justify-between"><span>Delivery</span><span>{pricing.deliveryFee === 0 ? 'FREE' : formatPrice(pricing.deliveryFee)}</span></div>
                  <div className="flex justify-between"><span>Tax (5%)</span><span>{formatPrice(pricing.tax)}</span></div>
                  <div className="pt-3 border-t flex justify-between text-base font-extrabold text-[#123D2A]">
                    <span>Total Payable</span><span>{formatPrice(pricing.total)}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
