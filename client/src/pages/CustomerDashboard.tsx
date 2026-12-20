import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  User, Package, Heart, MapPin, CalendarSync, Award, Bell, HelpCircle, LogOut, Shield,
  Play, Pause, SkipForward, CreditCard, Trash2, ShoppingBag, Plus, CheckCheck, RotateCcw,
} from 'lucide-react';
import { api } from '../lib/api';
import { useAppStore } from '../store/useAppStore';

export function CustomerDashboard() {
  const { user, logout, formatPrice, addToast, initAuth, addToCart, toggleWishlist } = useAppStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'overview';

  const [orders, setOrders] = useState<any[]>([]);
  const [wishlists, setWishlists] = useState<any[]>([]);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [loyalty, setLoyalty] = useState<any>(null);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [tickets, setTickets] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);

  const [newListName, setNewListName] = useState('');
  const [newAddr, setNewAddr] = useState({
    label: 'Home', recipientName: '', phone: '', street: '', city: '', state: '', postalCode: '',
  });
  const [ticketReply, setTicketReply] = useState<Record<string, string>>({});
  const [profileForm, setProfileForm] = useState({ fullName: user?.fullName || '', phone: user?.phone || '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });

  const loadDashboard = () => {
    if (!user) return;
    Promise.all([
      api.get('/orders'),
      api.get('/wishlist'),
      api.get('/addresses'),
      api.get('/subscriptions/my'),
      api.get('/loyalty'),
      api.get('/notifications'),
      api.get('/support/my'),
      api.get('/payments/history'),
    ]).then(([o, w, a, s, l, n, t, p]) => {
      setOrders(o.data.orders || []);
      setWishlists(w.data.wishlists || []);
      setAddresses(a.data.addresses || []);
      setSubscriptions(s.data.subscriptions || []);
      setLoyalty(l.data);
      setNotifications(n.data.notifications || []);
      setTickets(t.data.tickets || []);
      setTransactions(p.data.transactions || []);
    });
  };

  useEffect(() => {
    if (!user) return;
    setProfileForm({ fullName: user.fullName, phone: user.phone || '' });
    loadDashboard();
  }, [user?._id]);

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-6 py-20 text-center">
        <h2 className="font-serif text-3xl font-bold text-[#123D2A]">Customer Dashboard</h2>
        <p className="text-sm text-gray-500 mt-2 mb-6">Sign in to view your orders, subscriptions, Fresh Rewards, and wishlists.</p>
        <Link to="/login" className="px-6 py-3 rounded-xl bg-[#123D2A] text-white font-bold text-sm">Sign In</Link>
      </div>
    );
  }

  const updateSubStatus = async (id: string, status: string) => {
    const { data } = await api.patch(`/subscriptions/${id}`, { status });
    setSubscriptions((prev) => prev.map((s) => (s._id === id ? data.subscription : s)));
    addToast(`Subscription ${status}`, 'info');
  };

  const skipSub = async (id: string) => {
    const { data } = await api.post(`/subscriptions/${id}/skip`);
    setSubscriptions((prev) => prev.map((s) => (s._id === id ? data.subscription : s)));
    addToast('Next delivery skipped!', 'info');
  };

  const handleReorder = async (order: any) => {
    for (const item of order.items || []) {
      try {
        const { data } = await api.get(`/products/${item.product}`);
        if (data.product) {
          await addToCart(data.product, item.variantLabel || '500g', item.quantity || 1);
        }
      } catch {
        // skip unavailable
      }
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: User },
    { id: 'orders', label: 'My Orders', icon: Package },
    { id: 'wishlist', label: 'Wishlist & Lists', icon: Heart },
    { id: 'subscriptions', label: 'Subscriptions', icon: CalendarSync },
    { id: 'rewards', label: 'Fresh Rewards', icon: Award },
    { id: 'addresses', label: 'Addresses', icon: MapPin },
    { id: 'invoices', label: 'Invoices & Payments', icon: CreditCard },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'support', label: 'Support Tickets', icon: HelpCircle },
    { id: 'profile', label: 'Profile & Security', icon: Shield },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="grid lg:grid-cols-4 gap-8">
        <aside className="bg-white rounded-3xl p-5 border border-[#123D2A]/10 h-fit space-y-1.5">
          <div className="p-3.5 mb-2 rounded-2xl bg-[#123D2A] text-white">
            <p className="font-bold text-sm">{user.fullName}</p>
            <p className="text-[11px] text-[#C7E86B]">{user.membershipTier} • {user.loyaltyPoints} pts</p>
          </div>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSearchParams({ tab: tab.id })}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                activeTab === tab.id ? 'bg-[#123D2A] text-[#C7E86B]' : 'text-[#202820] hover:bg-[#FFF9EF]'
              }`}
            >
              <tab.icon className="w-4 h-4" /> {tab.label}
            </button>
          ))}
          <button
            onClick={logout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </aside>

        <div className="lg:col-span-3 space-y-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-3xl border border-[#123D2A]/10">
                  <p className="text-xs text-gray-500">Total Orders</p>
                  <p className="text-3xl font-extrabold text-[#123D2A] mt-1">{orders.length}</p>
                </div>
                <div className="bg-white p-5 rounded-3xl border border-[#123D2A]/10">
                  <p className="text-xs text-gray-500">Fresh Rewards</p>
                  <p className="text-3xl font-extrabold text-[#55A95B] mt-1">{user.loyaltyPoints} pts</p>
                </div>
                <div className="bg-white p-5 rounded-3xl border border-[#123D2A]/10">
                  <p className="text-xs text-gray-500">Active Subscriptions</p>
                  <p className="text-3xl font-extrabold text-[#123D2A] mt-1">{subscriptions.filter((s) => s.status === 'active').length}</p>
                </div>
              </div>
              <div className="bg-white p-6 rounded-3xl border border-[#123D2A]/10">
                <h3 className="font-bold text-base text-[#123D2A] mb-4">Recent Orders</h3>
                {orders.slice(0, 3).map((o) => (
                  <div key={o._id} className="flex items-center justify-between py-3 border-b last:border-none text-xs">
                    <div>
                      <p className="font-bold text-[#123D2A]">#{o.orderNumber}</p>
                      <p className="text-gray-500">{o.status}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold">{formatPrice(o.pricing?.total)}</span>
                      <button onClick={() => handleReorder(o)} className="px-3 py-1.5 rounded-lg border font-bold flex items-center gap-1">
                        <RotateCcw className="w-3 h-3" /> Reorder
                      </button>
                      <Link to={`/orders/${o._id}`} className="px-3 py-1.5 rounded-lg bg-[#123D2A] text-white font-bold">Track</Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="bg-white p-6 rounded-3xl border border-[#123D2A]/10 space-y-4">
              <h2 className="font-serif text-2xl font-bold text-[#123D2A]">My Orders</h2>
              {orders.map((o) => (
                <div key={o._id} className="p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-bold text-sm text-[#123D2A]">Order #{o.orderNumber}</p>
                    <p className="text-xs text-gray-500">{new Date(o.createdAt).toLocaleDateString()} • {o.items?.length} items • {o.status}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-[#123D2A] mr-2">{formatPrice(o.pricing?.total)}</span>
                    <button onClick={() => handleReorder(o)} className="px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1">
                      <RotateCcw className="w-3.5 h-3.5" /> Reorder
                    </button>
                    <Link to={`/orders/${o._id}`} className="px-4 py-2 rounded-xl bg-[#123D2A] text-white text-xs font-bold">Track & Invoice</Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'wishlist' && (
            <div className="bg-white p-6 rounded-3xl border border-[#123D2A]/10 space-y-6">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <h2 className="font-serif text-2xl font-bold text-[#123D2A]">My Wishlists & Shopping Lists</h2>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!newListName.trim()) return;
                    await api.post('/wishlist', { name: newListName, isPublic: true });
                    setNewListName('');
                    loadDashboard();
                    addToast('Shopping list created!');
                  }}
                  className="flex gap-2"
                >
                  <input
                    value={newListName}
                    onChange={(e) => setNewListName(e.target.value)}
                    placeholder="New shopping list name..."
                    className="px-3 py-2 rounded-xl border text-xs"
                  />
                  <button type="submit" className="px-3.5 py-2 rounded-xl bg-[#123D2A] text-white text-xs font-bold flex items-center gap-1">
                    <Plus className="w-3.5 h-3.5" /> Create
                  </button>
                </form>
              </div>
              {wishlists.map((w) => (
                <div key={w._id} className="space-y-3 p-4 rounded-2xl bg-[#FFF9EF]/60 border">
                  <div className="flex justify-between items-center">
                    <h3 className="font-bold text-sm text-[#123D2A]">{w.name} ({w.products?.length || 0})</h3>
                    <div className="flex gap-3 text-xs font-bold">
                      <button
                        onClick={() => {
                          navigator.clipboard?.writeText(`${window.location.origin}/shop?shared=${w.shareToken}`);
                          addToast('Wishlist share link copied!', 'info');
                        }}
                        className="text-[#55A95B]"
                      >
                        Share List
                      </button>
                      {wishlists.length > 1 && (
                        <button
                          onClick={async () => {
                            await api.delete(`/wishlist/${w._id}`);
                            loadDashboard();
                            addToast('List deleted', 'info');
                          }}
                          className="text-red-500"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {w.products?.map((p: any) => (
                      <div key={p._id} className="p-3 rounded-2xl bg-white border flex items-center justify-between gap-3">
                        <Link to={`/product/${p.slug}`} className="flex items-center gap-3 min-w-0">
                          <img src={p.images?.[0]} alt={p.name} className="w-12 h-12 rounded-xl object-cover" />
                          <div className="min-w-0">
                            <p className="font-bold text-xs text-[#123D2A] truncate">{p.name}</p>
                            <p className="text-xs text-[#55A95B] font-bold">{formatPrice(p.price)}</p>
                          </div>
                        </Link>
                        <div className="flex gap-1.5 shrink-0">
                          <button onClick={() => addToCart(p, '500g', 1)} className="p-2 rounded-xl bg-[#123D2A] text-white" title="Move to Cart">
                            <ShoppingBag className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={async () => {
                              await toggleWishlist(p._id);
                              loadDashboard();
                            }}
                            className="p-2 rounded-xl border text-red-500"
                            title="Remove"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'subscriptions' && (
            <div className="bg-white p-6 rounded-3xl border border-[#123D2A]/10 space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="font-serif text-2xl font-bold text-[#123D2A]">My Subscriptions</h2>
                <Link to="/subscriptions" className="px-4 py-2 rounded-xl bg-[#123D2A] text-white text-xs font-bold">+ New Plan</Link>
              </div>
              {subscriptions.map((s) => (
                <div key={s._id} className="p-5 rounded-2xl border space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#C7E86B] text-[#123D2A] text-[10px] font-bold uppercase">{s.status}</span>
                      <h3 className="font-bold text-lg text-[#123D2A] mt-1">{s.planName}</h3>
                      <p className="text-xs text-gray-500">{s.frequency} • {s.boxSize} • Next drop: {new Date(s.nextDeliveryDate).toDateString()}</p>
                    </div>
                    <span className="font-extrabold text-[#123D2A]">{formatPrice(s.pricePerDelivery)}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {s.status === 'active' ? (
                      <button onClick={() => updateSubStatus(s._id, 'paused')} className="px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1">
                        <Pause className="w-3.5 h-3.5" /> Pause
                      </button>
                    ) : (
                      <button onClick={() => updateSubStatus(s._id, 'active')} className="px-3 py-1.5 rounded-xl bg-[#55A95B] text-white text-xs font-bold flex items-center gap-1">
                        <Play className="w-3.5 h-3.5" /> Resume
                      </button>
                    )}
                    <button onClick={() => skipSub(s._id)} className="px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1">
                      <SkipForward className="w-3.5 h-3.5" /> Skip Next
                    </button>
                    <button onClick={() => updateSubStatus(s._id, 'cancelled')} className="px-3 py-1.5 rounded-xl text-red-600 bg-red-50 text-xs font-bold">
                      Cancel
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'rewards' && loyalty && (
            <div className="bg-white p-6 rounded-3xl border border-[#123D2A]/10 space-y-6">
              <div className="p-6 rounded-3xl bg-[#123D2A] text-white flex flex-wrap justify-between items-center gap-4">
                <div>
                  <span className="text-xs font-bold uppercase text-[#C7E86B]">FRUITORA Fresh Rewards</span>
                  <h2 className="font-serif text-3xl font-bold mt-1">{loyalty.membershipTier}</h2>
                  <p className="text-xs text-white/75 mt-1">Referral Code: <strong className="text-[#C7E86B]">{loyalty.referralCode}</strong> (Earn 250 pts per friend)</p>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-extrabold text-[#C7E86B]">{loyalty.loyaltyPoints} pts</p>
                  <p className="text-xs text-white/70">Lifetime: {loyalty.lifetimePoints} pts</p>
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="font-bold text-sm text-[#123D2A]">Points History</h3>
                {loyalty.transactions?.map((tx: any) => (
                  <div key={tx._id} className="flex justify-between py-2 border-b text-xs">
                    <span>{tx.description}</span>
                    <span className={`font-bold ${tx.points >= 0 ? 'text-[#55A95B]' : 'text-red-500'}`}>
                      {tx.points >= 0 ? `+${tx.points}` : tx.points} pts
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'addresses' && (
            <div className="bg-white p-6 rounded-3xl border border-[#123D2A]/10 space-y-6">
              <h2 className="font-serif text-2xl font-bold text-[#123D2A]">Saved Addresses</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {addresses.map((a) => (
                  <div key={a._id} className="p-4 rounded-2xl border flex flex-col justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-bold uppercase text-[#55A95B]">{a.label} {a.isDefault && '• Default'}</span>
                      <p className="font-bold text-sm text-[#123D2A]">{a.recipientName}</p>
                      <p className="text-xs text-gray-600">{a.street}, {a.city}, {a.state} {a.postalCode}</p>
                    </div>
                    <div className="flex gap-2 text-xs font-bold">
                      {!a.isDefault && (
                        <button
                          onClick={async () => {
                            await api.patch(`/addresses/${a._id}`, { isDefault: true });
                            loadDashboard();
                            addToast('Default address updated');
                          }}
                          className="text-[#55A95B]"
                        >
                          Set Default
                        </button>
                      )}
                      <button
                        onClick={async () => {
                          await api.delete(`/addresses/${a._id}`);
                          loadDashboard();
                          addToast('Address deleted', 'info');
                        }}
                        className="text-red-500"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await api.post('/addresses', newAddr);
                  setNewAddr({ label: 'Home', recipientName: '', phone: '', street: '', city: '', state: '', postalCode: '' });
                  loadDashboard();
                  addToast('Address added!');
                }}
                className="pt-4 border-t grid sm:grid-cols-2 gap-3"
              >
                <p className="sm:col-span-2 text-xs font-bold uppercase text-gray-400">Add New Address</p>
                <input required placeholder="Recipient Name" value={newAddr.recipientName} onChange={(e) => setNewAddr({ ...newAddr, recipientName: e.target.value })} className="p-2.5 rounded-xl border text-xs" />
                <input required placeholder="Phone" value={newAddr.phone} onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })} className="p-2.5 rounded-xl border text-xs" />
                <input required placeholder="Street" value={newAddr.street} onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })} className="sm:col-span-2 p-2.5 rounded-xl border text-xs" />
                <input required placeholder="City" value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} className="p-2.5 rounded-xl border text-xs" />
                <input required placeholder="State" value={newAddr.state} onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })} className="p-2.5 rounded-xl border text-xs" />
                <input required placeholder="Postal Code" value={newAddr.postalCode} onChange={(e) => setNewAddr({ ...newAddr, postalCode: e.target.value })} className="p-2.5 rounded-xl border text-xs" />
                <button type="submit" className="py-2.5 rounded-xl bg-[#123D2A] text-white text-xs font-bold">Save Address</button>
              </form>
            </div>
          )}

          {activeTab === 'invoices' && (
            <div className="bg-white p-6 rounded-3xl border border-[#123D2A]/10 space-y-4">
              <h2 className="font-serif text-2xl font-bold text-[#123D2A]">Payment History & Invoices</h2>
              {transactions.map((tx) => (
                <div key={tx._id} className="p-4 rounded-2xl border flex flex-wrap justify-between items-center text-xs gap-3">
                  <div>
                    <p className="font-bold text-[#123D2A]">Order #{tx.orderNumber}</p>
                    <p className="text-gray-500">{tx.payment?.method?.toUpperCase()} • {tx.payment?.transactionId || 'COD'} • {tx.payment?.status}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-extrabold">{formatPrice(tx.pricing?.total)}</span>
                    <Link to={`/orders/${tx._id}`} className="px-3 py-1.5 rounded-lg bg-[#123D2A] text-white font-bold">View / Print Invoice</Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="bg-white p-6 rounded-3xl border border-[#123D2A]/10 space-y-3">
              <div className="flex justify-between items-center">
                <h2 className="font-serif text-2xl font-bold text-[#123D2A]">Notifications</h2>
                <button
                  onClick={async () => {
                    await api.post('/notifications/read-all');
                    loadDashboard();
                    addToast('All notifications marked read', 'info');
                  }}
                  className="text-xs font-bold text-[#55A95B] flex items-center gap-1"
                >
                  <CheckCheck className="w-4 h-4" /> Mark All Read
                </button>
              </div>
              {notifications.map((n) => (
                <div key={n._id} className={`p-4 rounded-2xl border ${n.isRead ? 'bg-white' : 'bg-[#FFF9EF] border-[#55A95B]/30'}`}>
                  <p className="font-bold text-xs text-[#123D2A]">{n.title}</p>
                  <p className="text-xs text-gray-600 mt-0.5">{n.message}</p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'support' && (
            <div className="bg-white p-6 rounded-3xl border border-[#123D2A]/10 space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="font-serif text-2xl font-bold text-[#123D2A]">Support Tickets</h2>
                <Link to="/contact" className="px-4 py-2 rounded-xl bg-[#123D2A] text-white text-xs font-bold">+ New Ticket</Link>
              </div>
              {tickets.map((t) => (
                <div key={t._id} className="p-4 rounded-2xl border space-y-3">
                  <div className="flex justify-between text-xs font-bold">
                    <span>{t.ticketNumber} • {t.subject}</span>
                    <span className="uppercase text-[#55A95B]">{t.status}</span>
                  </div>
                  <div className="space-y-1.5 text-xs bg-[#FFF9EF] p-3 rounded-xl">
                    {t.messages?.map((m: any, idx: number) => (
                      <p key={idx}><strong>{m.senderName}:</strong> {m.message}</p>
                    ))}
                  </div>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const msg = ticketReply[t._id];
                      if (!msg) return;
                      await api.post(`/support/${t._id}/reply`, { message: msg });
                      setTicketReply({ ...ticketReply, [t._id]: '' });
                      loadDashboard();
                      addToast('Reply sent');
                    }}
                    className="flex gap-2"
                  >
                    <input
                      value={ticketReply[t._id] || ''}
                      onChange={(e) => setTicketReply({ ...ticketReply, [t._id]: e.target.value })}
                      placeholder="Reply to ticket..."
                      className="flex-1 px-3 py-2 rounded-xl border text-xs"
                    />
                    <button type="submit" className="px-4 py-2 rounded-xl bg-[#123D2A] text-white text-xs font-bold">Send</button>
                  </form>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="space-y-6 max-w-lg">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await api.patch('/auth/profile', profileForm);
                  await initAuth();
                  addToast('Profile updated!');
                }}
                className="bg-white p-6 rounded-3xl border border-[#123D2A]/10 space-y-4"
              >
                <h2 className="font-serif text-2xl font-bold text-[#123D2A]">Profile Details</h2>
                <div>
                  <label className="text-xs font-bold">Full Name</label>
                  <input value={profileForm.fullName} onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })} className="w-full p-2.5 rounded-xl border text-sm mt-1" />
                </div>
                <div>
                  <label className="text-xs font-bold">Phone</label>
                  <input value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} className="w-full p-2.5 rounded-xl border text-sm mt-1" />
                </div>
                <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#123D2A] text-white text-xs font-bold">Save Profile</button>
              </form>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    await api.post('/auth/change-password', pwForm);
                    setPwForm({ currentPassword: '', newPassword: '' });
                    addToast('Password changed successfully!');
                  } catch (err: unknown) {
                    addToast((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Password update failed', 'error');
                  }
                }}
                className="bg-white p-6 rounded-3xl border border-[#123D2A]/10 space-y-3"
              >
                <h3 className="font-bold text-base text-[#123D2A]">Change Password</h3>
                <input required type="password" placeholder="Current Password" value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} className="w-full p-2.5 rounded-xl border text-xs" />
                <input required type="password" minLength={6} placeholder="New Password (min 6 chars)" value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} className="w-full p-2.5 rounded-xl border text-xs" />
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#55A95B] text-white text-xs font-bold">Update Password</button>
              </form>

              <div className="bg-red-50 p-5 rounded-3xl border border-red-200 flex items-center justify-between">
                <div>
                  <p className="font-bold text-xs text-red-700">Deactivate Account</p>
                  <p className="text-[11px] text-red-600">Disable your FRUITORA account and sign out.</p>
                </div>
                <button
                  onClick={async () => {
                    await api.delete('/auth/account');
                    await logout();
                  }}
                  className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold"
                >
                  Deactivate
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
