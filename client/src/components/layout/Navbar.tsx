import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  MapPin,
  Globe,
  Menu,
  X,
  ChevronDown,
  Leaf,
  Home,
  LayoutGrid,
  LogOut,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { CURRENCIES, CurrencyCode, LANGUAGES, LanguageCode } from '../../i18n/translations';

const NAV_CATEGORIES = [
  'Apples', 'Mangoes', 'Strawberries', 'Blueberries', 'Oranges', 'Avocados',
  'Grapes', 'Bananas', 'Exotic Fruits', 'Organic Fruits', 'Seasonal Fruits', 'Gift Hampers',
];

export function Navbar() {
  const {
    user,
    cartItems,
    wishlistIds,
    setCartOpen,
    setSearchOpen,
    language,
    setLanguage,
    currency,
    setCurrency,
    deliveryLocation,
    setDeliveryLocation,
    logout,
    t,
  } = useAppStore();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [locOpen, setLocOpen] = useState(false);
  const [locInput, setLocInput] = useState(deliveryLocation);
  const navigate = useNavigate();

  const cartCount = cartItems.reduce((s, i) => s + i.quantity, 0);

  const profilePath = user
    ? user.role.includes('admin') || user.role.includes('manager') || user.role === 'support_agent'
      ? '/admin'
      : user.role === 'delivery_partner'
        ? '/delivery'
        : '/dashboard'
    : '/login';

  return (
    <>
      {/* 1. Slim Promotional Announcement Bar */}
      <div className="bg-[#091F15] text-[#FFF9EF]/90 text-[11px] sm:text-xs py-1.5 px-3 text-center flex items-center justify-center gap-2 border-b border-white/10">
        <span className="truncate">
          🌿 Free Delivery on orders above $45 | <strong className="text-[#C7E86B]">Freshness Guaranteed!</strong>
        </span>
        <Link to="/shop?hasDiscount=true" className="hidden sm:inline text-[#C7E86B] hover:underline font-semibold shrink-0">
          →
        </Link>
      </div>

      {/* 2. Premium Dark-Forest Sticky Navbar */}
      <header className="sticky top-0 z-40 w-full bg-[#0D2B1D]/95 backdrop-blur-xl text-white border-b border-white/10">
        <div className="max-w-[1400px] mx-auto px-3 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-3">
          {/* Left: Mobile Menu + Brand Logo */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl hover:bg-white/10 text-white"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-2xl bg-[#C7E86B] flex items-center justify-center text-[#0D2B1D] shadow-sm group-hover:scale-105 transition-transform">
                <Leaf className="w-5 h-5" />
              </div>
              <span className="font-display font-extrabold text-lg sm:text-xl tracking-tight text-white leading-none">
                FRUITORA
              </span>
            </Link>
          </div>

          {/* Center: Clean Navigation Links */}
          <nav className="hidden lg:flex items-center gap-5 lg:ml-6 lg:mr-auto text-[13px] font-medium text-white/85 whitespace-nowrap">
            <Link to="/" className="hover:text-[#C7E86B] transition-colors">{t('home')}</Link>
            <Link to="/shop" className="hover:text-[#C7E86B] transition-colors">{t('shopAll')}</Link>

            <div
              className="relative"
              onMouseEnter={() => setCatOpen(true)}
              onMouseLeave={() => setCatOpen(false)}
            >
              <button
                onClick={() => navigate('/shop')}
                className="flex items-center gap-1 hover:text-[#C7E86B] transition-colors py-1.5"
              >
                {t('categories')} <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {catOpen && (
                <div className="absolute left-0 top-full w-[420px] bg-white text-[#123D2A] rounded-3xl shadow-elevated border border-[#123D2A]/10 p-5 grid grid-cols-2 gap-2">
                  {NAV_CATEGORIES.map((cat) => (
                    <Link
                      key={cat}
                      to={`/shop?category=${encodeURIComponent(cat)}`}
                      onClick={() => setCatOpen(false)}
                      className="px-3 py-2 rounded-xl hover:bg-[#FFF9EF] text-sm font-medium hover:text-[#55A95B] transition-colors"
                    >
                      {cat}
                    </Link>
                  ))}
                  <Link
                    to="/basket-builder"
                    onClick={() => setCatOpen(false)}
                    className="col-span-2 mt-2 px-3 py-2.5 rounded-xl bg-[#123D2A] text-[#C7E86B] text-center text-xs font-bold"
                  >
                    ✨ Build Your Own Fruit Basket
                  </Link>
                </div>
              )}
            </div>

            <Link to="/shop?hasDiscount=true" className="hover:text-[#C7E86B] transition-colors">{t('offers')}</Link>
            <Link to="/basket-builder" className="hover:text-[#C7E86B] transition-colors">Baskets</Link>
            <Link to="/subscriptions" className="hover:text-[#C7E86B] transition-colors">{t('subscriptions')}</Link>
            <Link to="/about" className="hover:text-[#C7E86B] transition-colors">{t('about')}</Link>
            <Link to="/contact" className="hover:text-[#C7E86B] transition-colors">{t('contact')}</Link>
          </nav>

          {/* Right: Search Pill, Language/Currency, Wishlist, Cart, Profile */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Search fruits"
              className="flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-xs text-white/80 transition-colors"
            >
              <Search className="w-4 h-4 text-[#C7E86B]" />
              <span className="hidden md:inline">Search fruits...</span>
            </button>

            {/* Location Selector */}
            <div className="relative hidden xl:block">
              <button
                onClick={() => setLocOpen(!locOpen)}
                aria-label="Delivery location"
                className="p-2 rounded-full hover:bg-white/10 text-white/85"
                title={deliveryLocation}
              >
                <MapPin className="w-4 h-4 text-[#C7E86B]" />
              </button>
              {locOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white text-[#123D2A] rounded-2xl shadow-elevated border p-4 z-50">
                  <p className="text-xs font-bold mb-2">Delivery Address / ZIP</p>
                  <input
                    value={locInput}
                    onChange={(e) => setLocInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border text-xs mb-2"
                    placeholder="Enter city or postal code"
                  />
                  <button
                    onClick={() => {
                      setDeliveryLocation(locInput);
                      setLocOpen(false);
                    }}
                    className="w-full py-2 rounded-xl bg-[#123D2A] text-white text-xs font-bold"
                  >
                    Update Location
                  </button>
                </div>
              )}
            </div>

            {/* Language & Currency */}
            <div className="hidden md:flex items-center gap-1 bg-white/10 border border-white/15 rounded-full px-2.5 py-1.5 text-xs">
              <Globe className="w-3.5 h-3.5 text-[#C7E86B]" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                aria-label="Language"
                className="bg-transparent font-semibold text-white focus:outline-none cursor-pointer [&>option]:text-[#123D2A]"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>{l.code.toUpperCase()}</option>
                ))}
              </select>
              <span className="text-white/30">|</span>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                aria-label="Currency"
                className="bg-transparent font-semibold text-white focus:outline-none cursor-pointer [&>option]:text-[#123D2A]"
              >
                {Object.keys(CURRENCIES).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Wishlist */}
            <Link
              to="/dashboard?tab=wishlist"
              aria-label="Wishlist"
              className="relative p-2 rounded-full hover:bg-white/10 text-white transition-colors hidden sm:flex"
            >
              <Heart className="w-5 h-5" />
              {wishlistIds.length > 0 && (
                <span className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-[#E63946] text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            {/* Cart */}
            <button
              onClick={() => setCartOpen(true)}
              aria-label="Open cart"
              className="relative p-2 rounded-full bg-[#C7E86B] text-[#0D2B1D] hover:bg-white transition-colors shrink-0"
            >
              <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#E63946] text-white text-[10px] font-extrabold flex items-center justify-center shadow-sm">
                  {cartCount}
                </span>
              )}
            </button>

            {/* User Profile & Logout */}
            <Link
              to={profilePath}
              aria-label="User account"
              className="flex items-center gap-1.5 pl-2 pr-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold text-white shrink-0"
            >
              <User className="w-4 h-4 text-[#C7E86B]" />
              <span className="hidden sm:inline">{user ? user.fullName.split(' ')[0] : 'Sign In'}</span>
            </Link>
            {user && (
              <button
                onClick={async () => {
                  await logout();
                  navigate('/');
                }}
                aria-label="Sign out"
                title="Sign out"
                className="p-2 rounded-full bg-white/10 hover:bg-red-500/80 border border-white/15 text-white transition-colors shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="relative w-80 max-w-[85vw] bg-[#0D2B1D] text-white h-full p-6 z-10 overflow-y-auto flex flex-col justify-between shadow-2xl">
            <div>
              <div className="flex items-center justify-between mb-6">
                <span className="font-display font-extrabold text-xl text-[#C7E86B]">FRUITORA</span>
                <button onClick={() => setMobileOpen(false)} className="p-2 rounded-xl hover:bg-white/10">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex flex-col gap-2 font-semibold text-sm">
                <Link to="/" onClick={() => setMobileOpen(false)} className="py-2.5 border-b border-white/10">Home</Link>
                <Link to="/shop" onClick={() => setMobileOpen(false)} className="py-2.5 border-b border-white/10">Shop All Fruits</Link>
                <Link to="/shop?seasonal=true" onClick={() => setMobileOpen(false)} className="py-2.5 border-b border-white/10">Seasonal Fruits</Link>
                <Link to="/shop?organic=true" onClick={() => setMobileOpen(false)} className="py-2.5 border-b border-white/10">Organic Collection</Link>
                <Link to="/shop?hasDiscount=true" onClick={() => setMobileOpen(false)} className="py-2.5 border-b border-white/10 text-[#C7E86B]">Special Offers</Link>
                <Link to="/basket-builder" onClick={() => setMobileOpen(false)} className="py-2.5 border-b border-white/10">Build Your Basket</Link>
                <Link to="/subscriptions" onClick={() => setMobileOpen(false)} className="py-2.5 border-b border-white/10">Subscriptions</Link>
                <Link to="/recipes" onClick={() => setMobileOpen(false)} className="py-2.5 border-b border-white/10">Recipes & Journal</Link>
                <Link to="/about" onClick={() => setMobileOpen(false)} className="py-2.5 border-b border-white/10">About Us</Link>
                <Link to="/contact" onClick={() => setMobileOpen(false)} className="py-2.5 border-b border-white/10">Contact & Support</Link>
              </div>
            </div>

            <div className="pt-6 space-y-3">
              <div className="flex gap-2">
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                  className="flex-1 p-2.5 rounded-xl bg-white/10 border border-white/15 text-xs font-semibold text-white [&>option]:text-[#123D2A]"
                >
                  {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.native}</option>)}
                </select>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  className="flex-1 p-2.5 rounded-xl bg-white/10 border border-white/15 text-xs font-semibold text-white [&>option]:text-[#123D2A]"
                >
                  {Object.keys(CURRENCIES).map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <div className="fixed bottom-0 inset-x-0 z-30 md:hidden bg-white/95 backdrop-blur-md border-t border-[#123D2A]/10 flex justify-around py-2 px-1">
        <Link to="/" className="flex flex-col items-center text-[10px] font-bold text-[#123D2A] px-2 py-0.5">
          <Home className="w-5 h-5 mb-0.5" /> Home
        </Link>
        <Link to="/shop" className="flex flex-col items-center text-[10px] font-bold text-[#123D2A] px-2 py-0.5">
          <LayoutGrid className="w-5 h-5 mb-0.5" /> Shop
        </Link>
        <button onClick={() => setCartOpen(true)} className="flex flex-col items-center text-[10px] font-bold text-[#123D2A] px-2 py-0.5 relative">
          <ShoppingBag className="w-5 h-5 mb-0.5" /> Cart ({cartCount})
        </button>
        <Link to="/dashboard?tab=wishlist" className="flex flex-col items-center text-[10px] font-bold text-[#123D2A] px-2 py-0.5">
          <Heart className="w-5 h-5 mb-0.5" /> Wishlist
        </Link>
        <Link to={profilePath} className="flex flex-col items-center text-[10px] font-bold text-[#123D2A] px-2 py-0.5">
          <User className="w-5 h-5 mb-0.5" /> Profile
        </Link>
      </div>
    </>
  );
}
