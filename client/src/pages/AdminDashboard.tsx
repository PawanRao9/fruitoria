import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard, Package, Tags, ShoppingCart, Users, BarChart3, Megaphone, Boxes,
  Building2, Truck, CreditCard, CalendarSync, Star, MessageSquare, Settings, LogOut,
  ShieldAlert, Plus, RefreshCw, Trash2, Download,
} from 'lucide-react';
import { api } from '../lib/api';
import { useAppStore } from '../store/useAppStore';

const ORDER_STATUSES = [
  'Order placed', 'Payment confirmed', 'Order accepted', 'Picking products',
  'Quality checking', 'Packed', 'Dispatched', 'Out for delivery', 'Delivered', 'Cancelled', 'Refunded',
];

const ALL_ROLES = [
  'super_admin', 'store_admin', 'inventory_manager', 'order_manager',
  'delivery_manager', 'support_agent', 'marketing_manager', 'customer', 'delivery_partner',
];

type AdminSection =
  | 'dashboard' | 'products' | 'categories' | 'orders' | 'customers'
  | 'analytics' | 'marketing' | 'inventory' | 'suppliers' | 'deliveries'
  | 'payments' | 'subscriptions' | 'reviews' | 'support' | 'settings';

export function AdminDashboard() {
  const { user, logout, formatPrice, addToast } = useAppStore();
  const [section, setSection] = useState<AdminSection>('dashboard');
  const [dateRange, setDateRange] = useState('Last 30 Days');
  const [analytics, setAnalytics] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [orderSearch, setOrderSearch] = useState('');
  const [users, setUsers] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [tickets, setTickets] = useState<any[]>([]);
  const [subscribers, setSubscribers] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [ticketReplies, setTicketReplies] = useState<Record<string, string>>({});

  const [newCoupon, setNewCoupon] = useState({ name: '', code: '', discountType: 'percentage', discountAmount: 10, minOrderValue: 20 });
  const [newProduct, setNewProduct] = useState({
    name: '', categoryName: 'Apples', price: 5.99, originalPrice: 7.49, origin: 'California, USA',
    farmName: 'FRUITORA Partner Farm', shortDescription: '', description: '', isOrganic: true, stock: 80,
  });

  const loadAll = async () => {
    try {
      const [aRes, pRes, catRes, oRes, uRes, cRes, tRes, nRes, lRes] = await Promise.all([
        api.get('/admin/analytics'),
        api.get('/admin/products'),
        api.get('/categories'),
        api.get('/admin/orders').catch(() => ({ data: { orders: [] } })),
        api.get('/admin/users').catch(() => ({ data: { users: [] } })),
        api.get('/admin/coupons').catch(() => ({ data: { coupons: [] } })),
        api.get('/admin/tickets').catch(() => ({ data: { tickets: [] } })),
        api.get('/admin/newsletter').catch(() => ({ data: { subscribers: [] } })),
        api.get('/admin/audit-logs').catch(() => ({ data: { logs: [] } })),
      ]);
      setAnalytics(aRes.data);
      setProducts(pRes.data.products || []);
      setCategories(catRes.data.categories || []);
      setOrders(oRes.data.orders || []);
      setUsers(uRes.data.users || []);
      setCoupons(cRes.data.coupons || []);
      setTickets(tRes.data.tickets || []);
      setSubscribers(nRes.data.subscribers || []);
      setLogs(lRes.data.logs || []);
    } catch {
      addToast('Admin access required', 'error');
    }
  };

  useEffect(() => {
    if (user) loadAll();
  }, [user?._id]);

  if (!user || (!user.role.includes('admin') && !user.role.includes('manager') && user.role !== 'support_agent')) {
    return (
      <div className="max-w-xl mx-auto px-6 py-20 text-center">
        <ShieldAlert className="w-12 h-12 text-red-500 mx-auto mb-3" />
        <h2 className="font-serif text-2xl font-bold text-[#123D2A]">Restricted Admin Control Center</h2>
        <p className="text-sm text-gray-500 mt-2 mb-6">Sign in with an authorized administrator or staff role to access `/admin`.</p>
        <Link to="/login" className="px-6 py-3 rounded-xl bg-[#123D2A] text-white font-bold text-sm">Sign In</Link>
      </div>
    );
  }

  const deliveryPartners = users.filter((u) => u.role === 'delivery_partner');

  const updateOrder = async (orderId: string, payload: { status?: string; deliveryPartnerId?: string }) => {
    await api.patch(`/admin/orders/${orderId}/status`, payload);
    addToast('Order updated');
    loadAll();
  };

  const adjustProduct = async (productId: string, payload: Record<string, unknown>) => {
    await api.patch(`/admin/products/${productId}`, payload);
    addToast('Product updated');
    loadAll();
  };

  const exportOrdersCsv = () => {
    const rows = [
      ['OrderNumber', 'Customer', 'Status', 'Payment', 'Total'],
      ...orders.map((o) => [o.orderNumber, o.user?.fullName || '', o.status, o.payment?.status, o.pricing?.total]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fruitora-orders-${Date.now()}.csv`;
    a.click();
  };

  const filteredOrders = orders.filter(
    (o) =>
      !orderSearch ||
      o.orderNumber?.toLowerCase().includes(orderSearch.toLowerCase()) ||
      o.user?.fullName?.toLowerCase().includes(orderSearch.toLowerCase())
  );

  const sidebarItems: { id: AdminSection; label: string; icon: any }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'categories', label: 'Categories', icon: Tags },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'marketing', label: 'Marketing', icon: Megaphone },
    { id: 'inventory', label: 'Inventory', icon: Boxes },
    { id: 'suppliers', label: 'Suppliers', icon: Building2 },
    { id: 'deliveries', label: 'Deliveries', icon: Truck },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'subscriptions', label: 'Subscriptions', icon: CalendarSync },
    { id: 'reviews', label: 'Reviews', icon: Star },
    { id: 'support', label: 'Support', icon: MessageSquare },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const maxSold = Math.max(1, ...(analytics?.bestSellingProducts?.map((p: any) => p.soldCount) || [100]));

  return (
    <div className="min-h-screen bg-[#071911] text-white flex flex-col lg:flex-row">
      {/* Dark Forest-Green Enterprise Sidebar */}
      <aside className="lg:w-64 shrink-0 bg-[#091F15] border-b lg:border-b-0 lg:border-r border-white/10 p-4 flex flex-col justify-between">
        <div>
          <div className="px-3 py-2 mb-4">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#C7E86B]">Admin Control Center</span>
            <p className="font-display font-bold text-lg text-white">FRUITORA SaaS</p>
          </div>
          <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 custom-scrollbar">
            {sidebarItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setSection(item.id)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                  section === item.id
                    ? 'bg-[#C7E86B] text-[#091F15] font-bold'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`}
              >
                <item.icon className="w-4 h-4 shrink-0" /> {item.label}
              </button>
            ))}
          </nav>
        </div>

        <button
          onClick={logout}
          className="hidden lg:flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-red-400 hover:bg-red-500/10 mt-6"
        >
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </aside>

      {/* Main Content */}
      <div className="flex-1 p-4 sm:p-8 space-y-6 overflow-x-hidden">
        {/* Welcome Header + Date Range */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white">
              Welcome back, {user.fullName.split(' ')[0]}
            </h1>
            <p className="text-xs text-white/60 mt-0.5">Role: {user.role} • Live MongoDB Operations</p>
          </div>
          <div className="flex items-center gap-2.5">
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-[#0D2B1D] border border-white/15 text-xs font-semibold text-white"
            >
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
              <option>All Time</option>
            </select>
            <button onClick={loadAll} className="px-3.5 py-2 rounded-xl bg-[#C7E86B] text-[#091F15] text-xs font-extrabold flex items-center gap-1.5">
              <RefreshCw className="w-3.5 h-3.5" /> Sync
            </button>
            <button onClick={logout} className="lg:hidden px-3 py-2 rounded-xl bg-red-500/20 text-red-300 text-xs font-bold flex items-center gap-1">
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>

        {/* DASHBOARD & ANALYTICS VIEW */}
        {(section === 'dashboard' || section === 'analytics') && analytics && (
          <div className="space-y-6">
            {/* 4 KPI Cards */}
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
              {[
                { label: 'Total Revenue', value: formatPrice(analytics.metrics.totalRevenue), sub: `Today: ${formatPrice(analytics.metrics.todayRevenue)}` },
                { label: 'Total Orders', value: analytics.metrics.totalOrders, sub: `Pending: ${analytics.metrics.pendingOrders}` },
                { label: 'Customers', value: analytics.metrics.totalCustomers, sub: `Active Subs: ${analytics.metrics.activeSubscriptions}` },
                { label: 'Avg. Order Value', value: formatPrice(analytics.metrics.averageOrderValue), sub: `Inventory: ${formatPrice(analytics.metrics.inventoryValue)}` },
              ].map((kpi) => (
                <div key={kpi.label} className="rounded-2xl bg-[#0D2B1D] border border-white/10 p-5">
                  <p className="text-xs text-white/60">{kpi.label}</p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-white mt-1">{kpi.value}</p>
                  <p className="text-[11px] text-[#C7E86B] mt-1 font-semibold">{kpi.sub}</p>
                </div>
              ))}
            </div>

            {/* Sales Overview Chart + Top Selling Fruits */}
            <div className="grid lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 rounded-3xl bg-[#0D2B1D] border border-white/10 p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-bold text-sm text-white">Sales Overview ({dateRange})</h3>
                  <span className="px-2.5 py-1 rounded-full bg-[#C7E86B]/15 text-[#C7E86B] text-xs font-bold">
                    {formatPrice(analytics.metrics.totalRevenue)}
                  </span>
                </div>
                <svg viewBox="0 0 500 160" className="w-full h-44">
                  <defs>
                    <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#C7E86B" stopOpacity="0.45" />
                      <stop offset="100%" stopColor="#C7E86B" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0,130 C70,115 110,85 170,95 C230,105 280,40 340,55 C400,70 440,25 500,35 L500,160 L0,160 Z"
                    fill="url(#salesGrad)"
                  />
                  <path
                    d="M0,130 C70,115 110,85 170,95 C230,105 280,40 340,55 C400,70 440,25 500,35"
                    fill="none"
                    stroke="#C7E86B"
                    strokeWidth="3"
                  />
                  {[0, 170, 340, 500].map((cx, i) => (
                    <circle key={cx} cx={cx} cy={[130, 95, 55, 35][i]} r="4.5" fill="#C7E86B" />
                  ))}
                </svg>
                <div className="flex justify-between text-[11px] text-white/50 mt-2">
                  <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-3xl bg-[#0D2B1D] border border-white/10 p-6 space-y-4">
                <h3 className="font-bold text-sm text-white">Top Selling Fruits</h3>
                {analytics.bestSellingProducts?.map((p: any) => {
                  const pct = Math.round((p.soldCount / maxSold) * 100);
                  return (
                    <div key={p._id} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-white/90">{p.name}</span>
                        <span className="font-bold text-[#C7E86B]">{p.soldCount} sold</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                        <div className="h-full bg-[#C7E86B] rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent Orders, Low-Stock Alerts & Recent Activities */}
            <div className="grid md:grid-cols-3 gap-6">
              <div className="rounded-3xl bg-[#0D2B1D] border border-white/10 p-5 space-y-3">
                <h3 className="font-bold text-sm text-[#C7E86B]">Recent Orders</h3>
                {analytics.recentOrders?.slice(0, 5).map((o: any) => (
                  <div key={o._id} className="flex justify-between text-xs py-2 border-b border-white/10 last:border-none">
                    <span>#{o.orderNumber} • {o.user?.fullName}</span>
                    <span className="font-bold">{formatPrice(o.pricing?.total)}</span>
                  </div>
                ))}
              </div>

              <div className="rounded-3xl bg-[#0D2B1D] border border-white/10 p-5 space-y-3">
                <h3 className="font-bold text-sm text-[#C7E86B]">Low-Stock Alerts (≤ 20)</h3>
                {analytics.lowStockProducts?.length === 0 ? (
                  <p className="text-xs text-white/60">All inventory levels are healthy.</p>
                ) : (
                  analytics.lowStockProducts?.map((p: any) => (
                    <div key={p._id} className="flex justify-between text-xs py-2 border-b border-white/10">
                      <span>{p.name}</span>
                      <span className="font-bold text-red-400">{p.stock} left</span>
                    </div>
                  ))
                )}
              </div>

              <div className="rounded-3xl bg-[#0D2B1D] border border-white/10 p-5 space-y-3">
                <h3 className="font-bold text-sm text-[#C7E86B]">Recent Activities</h3>
                {logs.slice(0, 5).map((l) => (
                  <div key={l._id} className="text-xs py-2 border-b border-white/10 last:border-none text-white/80">
                    <strong>{l.action}</strong> on {l.resource} by {l.actorEmail}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS & INVENTORY */}
        {(section === 'products' || section === 'inventory' || section === 'suppliers') && (
          <div className="space-y-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const cat = categories.find((c) => c.name === newProduct.categoryName) || categories[0];
                const slug = `${newProduct.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
                const sku = `FRT-NEW-${Date.now().toString().slice(-4)}`;
                await api.post('/admin/products', {
                  ...newProduct,
                  slug,
                  sku,
                  category: cat?._id,
                  discountPercentage: Math.max(0, Math.round(((newProduct.originalPrice - newProduct.price) / newProduct.originalPrice) * 100)),
                  images: ['https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=900&q=80'],
                  variants: [
                    { weightLabel: '500g', weightGrams: 500, price: newProduct.price, originalPrice: newProduct.originalPrice, stock: newProduct.stock, sku: `${sku}-500G` },
                    { weightLabel: '1kg', weightGrams: 1000, price: Number((newProduct.price * 1.85).toFixed(2)), originalPrice: Number((newProduct.originalPrice * 1.85).toFixed(2)), stock: newProduct.stock, sku: `${sku}-1KG` },
                  ],
                });
                addToast('Product published!');
                loadAll();
              }}
              className="rounded-3xl bg-[#0D2B1D] border border-white/10 p-6 grid sm:grid-cols-4 gap-3"
            >
              <h3 className="sm:col-span-4 font-bold text-sm text-[#C7E86B] flex items-center gap-1"><Plus className="w-4 h-4" /> Add Fruit Product</h3>
              <input required placeholder="Fruit Name" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} className="p-2.5 rounded-xl bg-[#091F15] border border-white/15 text-xs text-white" />
              <select value={newProduct.categoryName} onChange={(e) => setNewProduct({ ...newProduct, categoryName: e.target.value })} className="p-2.5 rounded-xl bg-[#091F15] border border-white/15 text-xs text-white">
                {categories.map((c) => <option key={c._id} value={c.name}>{c.name}</option>)}
              </select>
              <input required type="number" step="0.01" placeholder="Price ($)" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: Number(e.target.value) })} className="p-2.5 rounded-xl bg-[#091F15] border border-white/15 text-xs text-white" />
              <input required type="number" placeholder="Stock" value={newProduct.stock} onChange={(e) => setNewProduct({ ...newProduct, stock: Number(e.target.value) })} className="p-2.5 rounded-xl bg-[#091F15] border border-white/15 text-xs text-white" />
              <input required placeholder="Origin" value={newProduct.origin} onChange={(e) => setNewProduct({ ...newProduct, origin: e.target.value })} className="p-2.5 rounded-xl bg-[#091F15] border border-white/15 text-xs text-white" />
              <input required placeholder="Short Description" value={newProduct.shortDescription} onChange={(e) => setNewProduct({ ...newProduct, shortDescription: e.target.value })} className="sm:col-span-2 p-2.5 rounded-xl bg-[#091F15] border border-white/15 text-xs text-white" />
              <input required placeholder="Full Description" value={newProduct.description} onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })} className="sm:col-span-3 p-2.5 rounded-xl bg-[#091F15] border border-white/15 text-xs text-white" />
              <button type="submit" className="py-2.5 rounded-xl bg-[#C7E86B] text-[#091F15] text-xs font-extrabold">Publish</button>
            </form>

            <div className="rounded-3xl bg-[#0D2B1D] border border-white/10 p-6 overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-white/10 text-white/50 uppercase">
                    <th className="py-3">Fruit</th>
                    <th className="py-3">Farm / Origin</th>
                    <th className="py-3">Price</th>
                    <th className="py-3">Stock</th>
                    <th className="py-3">Status</th>
                    <th className="py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {products.map((p) => (
                    <tr key={p._id}>
                      <td className="py-3 font-bold text-white">{p.name}</td>
                      <td className="py-3 text-white/70">{p.farmName} ({p.origin})</td>
                      <td className="py-3">{formatPrice(p.price)}</td>
                      <td className="py-3 font-bold text-[#C7E86B]">{p.stock}</td>
                      <td className="py-3">
                        <button
                          onClick={() => adjustProduct(p._id, { isPublished: !p.isPublished })}
                          className={`px-2.5 py-1 rounded-lg font-bold ${p.isPublished ? 'bg-[#55A95B]/25 text-[#C7E86B]' : 'bg-white/10 text-white/60'}`}
                        >
                          {p.isPublished ? 'Published' : 'Hidden'}
                        </button>
                      </td>
                      <td className="py-3 flex gap-2">
                        <button onClick={() => adjustProduct(p._id, { stock: p.stock + 25 })} className="px-2.5 py-1 rounded-lg bg-[#C7E86B] text-[#091F15] font-bold">+25</button>
                        <button onClick={() => adjustProduct(p._id, { stock: Math.max(0, p.stock - 10) })} className="px-2.5 py-1 rounded-lg border border-white/20 font-bold">-10</button>
                        <button onClick={async () => { await api.delete(`/admin/products/${p._id}`); loadAll(); }} className="p-1.5 text-red-400">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CATEGORIES */}
        {section === 'categories' && (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
            {categories.map((c) => (
              <div key={c._id} className="rounded-2xl bg-[#0D2B1D] border border-white/10 p-4 text-center">
                <div className="text-3xl mb-2">{c.icon}</div>
                <p className="font-bold text-xs">{c.name}</p>
              </div>
            ))}
          </div>
        )}

        {/* ORDERS, DELIVERIES & PAYMENTS */}
        {(section === 'orders' || section === 'deliveries' || section === 'payments') && (
          <div className="rounded-3xl bg-[#0D2B1D] border border-white/10 p-6 space-y-4">
            <div className="flex flex-wrap justify-between items-center gap-3">
              <input
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Search order # or customer..."
                className="px-4 py-2 rounded-xl bg-[#091F15] border border-white/15 text-xs text-white w-64"
              />
              <button onClick={exportOrdersCsv} className="px-4 py-2 rounded-xl bg-[#C7E86B] text-[#091F15] text-xs font-extrabold flex items-center gap-1.5">
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>
            </div>
            {filteredOrders.map((o) => (
              <div key={o._id} className="p-4 rounded-2xl bg-[#091F15] border border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs">
                <div>
                  <p className="font-bold text-sm text-white">#{o.orderNumber} — {o.user?.fullName}</p>
                  <p className="text-white/60">{formatPrice(o.pricing?.total)} • {o.payment?.method?.toUpperCase()} ({o.payment?.status})</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <select
                    value={o.deliveryPartner?._id || ''}
                    onChange={(e) => updateOrder(o._id, { deliveryPartnerId: e.target.value })}
                    className="p-2 rounded-xl bg-[#0D2B1D] border border-white/15 text-white font-semibold"
                  >
                    <option value="">Assign Driver...</option>
                    {deliveryPartners.map((d) => <option key={d._id} value={d._id}>{d.fullName}</option>)}
                  </select>
                  <select
                    value={o.status}
                    onChange={(e) => updateOrder(o._id, { status: e.target.value })}
                    className="p-2 rounded-xl bg-[#0D2B1D] border border-white/15 text-[#C7E86B] font-bold"
                  >
                    {ORDER_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* CUSTOMERS & STAFF */}
        {section === 'customers' && (
          <div className="rounded-3xl bg-[#0D2B1D] border border-white/10 p-6 overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-white/10 text-white/50 uppercase">
                  <th className="py-3">Name</th>
                  <th className="py-3">Email</th>
                  <th className="py-3">Role (RBAC)</th>
                  <th className="py-3">Points</th>
                  <th className="py-3">Access</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {users.map((u) => (
                  <tr key={u._id}>
                    <td className="py-3 font-bold">{u.fullName}</td>
                    <td className="py-3 text-white/75">{u.email}</td>
                    <td className="py-3">
                      <select
                        value={u.role}
                        onChange={async (e) => {
                          await api.patch(`/admin/users/${u._id}/role`, { role: e.target.value });
                          addToast('Role updated');
                          loadAll();
                        }}
                        className="p-1.5 rounded-lg bg-[#091F15] border border-white/15 text-[#C7E86B] font-semibold"
                      >
                        {ALL_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </td>
                    <td className="py-3">{u.loyaltyPoints}</td>
                    <td className="py-3">
                      <button
                        onClick={async () => {
                          await api.patch(`/admin/users/${u._id}/role`, { isRestricted: !u.isRestricted });
                          loadAll();
                        }}
                        className={`px-3 py-1 rounded-lg font-bold ${u.isRestricted ? 'bg-red-500/20 text-red-300' : 'bg-[#55A95B]/25 text-[#C7E86B]'}`}
                      >
                        {u.isRestricted ? 'Restricted' : 'Active'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* MARKETING (COUPONS & NEWSLETTER) */}
        {section === 'marketing' && (
          <div className="grid md:grid-cols-2 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await api.post('/admin/coupons', { ...newCoupon, expirationDate: new Date(Date.now() + 90 * 86400000) });
                addToast('Coupon created!');
                loadAll();
              }}
              className="rounded-3xl bg-[#0D2B1D] border border-white/10 p-6 space-y-3"
            >
              <h3 className="font-bold text-sm text-[#C7E86B]">Create Coupon</h3>
              <input required placeholder="Campaign Name" value={newCoupon.name} onChange={(e) => setNewCoupon({ ...newCoupon, name: e.target.value })} className="w-full p-2.5 rounded-xl bg-[#091F15] border border-white/15 text-xs" />
              <input required placeholder="CODE" value={newCoupon.code} onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })} className="w-full p-2.5 rounded-xl bg-[#091F15] border border-white/15 text-xs" />
              <div className="grid grid-cols-2 gap-2">
                <select value={newCoupon.discountType} onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value })} className="p-2.5 rounded-xl bg-[#091F15] border border-white/15 text-xs">
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed ($)</option>
                  <option value="free_delivery">Free Delivery</option>
                </select>
                <input type="number" placeholder="Amount" value={newCoupon.discountAmount} onChange={(e) => setNewCoupon({ ...newCoupon, discountAmount: Number(e.target.value) })} className="p-2.5 rounded-xl bg-[#091F15] border border-white/15 text-xs" />
              </div>
              <button type="submit" className="w-full py-2.5 rounded-xl bg-[#C7E86B] text-[#091F15] text-xs font-extrabold">Publish Coupon</button>
            </form>

            <div className="rounded-3xl bg-[#0D2B1D] border border-white/10 p-6 space-y-3">
              <h3 className="font-bold text-sm text-[#C7E86B]">Active Coupons & Newsletter ({subscribers.length})</h3>
              {coupons.map((c) => (
                <div key={c._id} className="flex justify-between items-center p-3 rounded-xl bg-[#091F15] text-xs">
                  <span><strong className="text-[#C7E86B]">{c.code}</strong> — {c.name}</span>
                  <button onClick={async () => { await api.delete(`/admin/coupons/${c._id}`); loadAll(); }} className="text-red-400"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SUPPORT */}
        {section === 'support' && (
          <div className="rounded-3xl bg-[#0D2B1D] border border-white/10 p-6 space-y-4">
            {tickets.map((t) => (
              <div key={t._id} className="p-4 rounded-2xl bg-[#091F15] border border-white/10 text-xs space-y-2">
                <div className="flex justify-between font-bold">
                  <span>{t.ticketNumber} • {t.subject} ({t.email})</span>
                  <span className="uppercase text-[#C7E86B]">{t.status}</span>
                </div>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const msg = ticketReplies[t._id];
                    if (!msg) return;
                    await api.post(`/admin/tickets/${t._id}/reply`, { message: msg, status: 'in_progress' });
                    setTicketReplies({ ...ticketReplies, [t._id]: '' });
                    loadAll();
                  }}
                  className="flex gap-2"
                >
                  <input value={ticketReplies[t._id] || ''} onChange={(e) => setTicketReplies({ ...ticketReplies, [t._id]: e.target.value })} placeholder="Reply..." className="flex-1 p-2 rounded-xl bg-[#0D2B1D] border border-white/15" />
                  <button type="submit" className="px-4 py-2 rounded-xl bg-[#C7E86B] text-[#091F15] font-bold">Send</button>
                </form>
              </div>
            ))}
          </div>
        )}

        {/* SUBSCRIPTIONS, REVIEWS & SETTINGS */}
        {(section === 'subscriptions' || section === 'reviews' || section === 'settings') && (
          <div className="rounded-3xl bg-[#0D2B1D] border border-white/10 p-6 space-y-4 text-xs">
            <h3 className="font-bold text-sm text-[#C7E86B] uppercase">{section} & Audit Logs</h3>
            <p className="text-white/70">Active Subscriptions: {analytics?.metrics?.activeSubscriptions || 0} • Store Currency: USD • Sandbox Payment Mode Active</p>
            <div className="space-y-2 pt-2 border-t border-white/10">
              {logs.slice(0, 12).map((l) => (
                <div key={l._id} className="py-1.5 border-b border-white/5 flex justify-between text-white/75">
                  <span><strong>{l.actorEmail}</strong> ({l.actorRole}) → {l.action} ({l.resource})</span>
                  <span className="text-white/40">{new Date(l.createdAt).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
