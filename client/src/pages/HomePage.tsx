import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Leaf,
  Truck,
  ShieldCheck,
  RotateCcw,
  Star,
  Gift,
  CalendarSync,
  CheckCircle2,
  Play,
  PackageCheck,
} from 'lucide-react';
import { api } from '../lib/api';
import { Category, Product } from '../types';
import { ProductCard } from '../components/product/ProductCard';
import { QuickViewModal } from '../components/product/QuickViewModal';
import { HeroScene3D } from '../components/common/HeroScene3D';
import { useAppStore } from '../store/useAppStore';

gsap.registerPlugin(ScrollTrigger);

const TESTIMONIALS = [
  {
    name: 'Sophia Chen',
    city: 'San Francisco',
    text: 'The Alphonso mangoes smelled like a tropical orchard the moment I opened the bamboo box. Nothing in supermarkets comes close.',
    rating: 5,
  },
  {
    name: 'Rohan Mehta',
    city: 'New York',
    text: 'We switched our family to FRUITORA Weekly Fresh. My kids actually fight over the Cotton Candy grapes and Rainier cherries!',
    rating: 5,
  },
  {
    name: 'Claire Dubois',
    city: 'Seattle',
    text: 'Built a custom luxury hamper for my mother’s birthday—the gift wrap, greeting card, and chilled arrival were flawless.',
    rating: 5,
  },
];

export function HomePage() {
  const { t, addToast } = useAppStore();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    Promise.all([api.get('/categories'), api.get('/products?limit=24')]).then(([catRes, prodRes]) => {
      setCategories(catRes.data.categories || []);
      setProducts(prodRes.data.products || []);
    });
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 28,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out',
      });
      gsap.utils.toArray<HTMLElement>('.reveal-section').forEach((section) => {
        gsap.fromTo(
          section,
          { y: 22, opacity: 0.94 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            ease: 'power2.out',
            scrollTrigger: { trigger: section, start: 'top 92%', once: true },
          }
        );
      });
      ScrollTrigger.refresh();
    }, rootRef);
    return () => ctx.revert();
  }, [products.length]);

  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);
  const seasonal = products.filter((p) => p.isSeasonal).slice(0, 4);
  const deals = products.filter((p) => p.discountPercentage > 0).slice(0, 4);

  return (
    <div ref={rootRef} className="w-full max-w-full overflow-x-clip">
      {/* 3. LARGE CINEMATIC SPLIT-STYLE HERO + 4. INTEGRATED HORIZONTAL BENEFITS BAR */}
      <section className="relative bg-[#091F15] text-[#FFF9EF] overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-35"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=1800&q=80')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#091F15] via-[#091F15]/88 to-[#091F15]/30" />
        <HeroScene3D />

        <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-6 pt-12 pb-10 sm:pt-20 sm:pb-14">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            {/* Left: Bold Editorial Typography */}
            <div className="lg:col-span-6 space-y-5">
              <h1 className="hero-stagger font-serif text-4xl sm:text-6xl lg:text-[4.4rem] font-bold leading-[1.06] tracking-tight">
                Nature&apos;s Finest.
                <span className="block italic text-[#C7E86B] font-semibold mt-1">Delivered Fresh.</span>
              </h1>
              <p className="hero-stagger text-sm sm:text-base text-white/80 max-w-lg leading-relaxed">
                {t('heroSubtitle')}
              </p>
              <div className="hero-stagger flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to="/shop"
                  className="magnetic-btn px-7 py-3.5 rounded-full bg-[#C7E86B] text-[#091F15] font-extrabold text-sm hover:bg-white shadow-elevated flex items-center gap-2"
                >
                  {t('exploreFruits')} <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/recipes"
                  className="magnetic-btn px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-sm flex items-center gap-2"
                >
                  <Play className="w-3.5 h-3.5 fill-current" /> Orchard Story
                </Link>
              </div>
            </div>

            {/* Right: High-Quality Fruit Composition + 100% Organic Seal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
              className="lg:col-span-6 relative"
            >
              <div className="relative rounded-[2rem] overflow-hidden border border-white/15 shadow-elevated aspect-[16/10] bg-[#123D2A]">
                <img
                  src="https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=1200&q=80"
                  alt="Fresh handpicked orchard fruits"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 right-4 w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#091F15]/80 backdrop-blur-md border-2 border-[#C7E86B]/60 flex flex-col items-center justify-center text-center shadow-lg">
                  <span className="text-sm sm:text-base font-extrabold text-[#C7E86B] leading-none">100%</span>
                  <span className="text-[10px] sm:text-xs font-semibold text-white">Organic</span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* 4. HORIZONTAL BENEFITS BAR (Integrated inside Hero Bottom like Reference) */}
          <div className="mt-10 sm:mt-14 rounded-2xl bg-white/8 backdrop-blur-xl border border-white/15 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/10">
            {[
              { icon: Truck, title: 'Free Delivery', sub: 'On Orders Above $45' },
              { icon: Leaf, title: 'Premium Quality', sub: 'Handpicked Always' },
              { icon: RotateCcw, title: 'Easy Returns', sub: 'Hassle-Free Guarantee' },
              { icon: ShieldCheck, title: 'Secure Payment', sub: '100% Safe Checkout' },
            ].map((b) => (
              <div key={b.title} className="p-4 sm:p-5 flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#C7E86B]/15 text-[#C7E86B] flex items-center justify-center shrink-0">
                  <b.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-xs sm:text-sm text-white">{b.title}</p>
                  <p className="text-[11px] text-white/65">{b.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. SHOP BY CATEGORIES */}
      <section className="reveal-section py-14 max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4 mb-7">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#55A95B]">24+ Fruit Aisles</span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#123D2A] mt-1">Shop by Categories</h2>
          </div>
          <Link to="/shop" className="text-sm font-bold text-[#123D2A] hover:text-[#55A95B] flex items-center gap-1">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
          {categories.slice(0, 16).map((cat) => (
            <Link
              key={cat._id}
              to={`/shop?category=${encodeURIComponent(cat.name)}`}
              className="group bg-white rounded-2xl p-3.5 text-center border border-[#123D2A]/10 hover:border-[#55A95B] hover:shadow-soft transition-all"
            >
              <div className="text-3xl mb-1.5 group-hover:scale-110 transition-transform">{cat.icon}</div>
              <p className="text-xs font-bold text-[#123D2A] truncate">{cat.name}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. BEST-SELLING FRUITS */}
      <section className="reveal-section py-10 max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between mb-7">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#FB8500]">Most Loved</span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#123D2A] mt-1">Best-Selling Fruits</h2>
          </div>
          <Link to="/shop?sort=popular" className="text-sm font-bold text-[#123D2A] hover:text-[#55A95B] flex items-center gap-1">
            Shop All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {bestSellers.map((p) => (
            <ProductCard key={p._id} product={p} onQuickView={setQuickViewProduct} />
          ))}
        </div>
      </section>

      {/* 7. SEASONAL COLLECTIONS (Editorial Banners + Grid) */}
      <section className="reveal-section py-12 max-w-[1400px] mx-auto px-4 sm:px-6 space-y-8">
        <div className="grid md:grid-cols-2 gap-6">
          <Link
            to="/shop?seasonal=true"
            className="group relative rounded-3xl overflow-hidden bg-[#123D2A] text-white p-8 min-h-[220px] flex flex-col justify-end"
          >
            <img src="https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=900&q=80" alt="Seasonal Mangoes" className="absolute inset-0 w-full h-full object-cover opacity-45 group-hover:scale-105 transition-transform duration-500" />
            <div className="relative z-10">
              <span className="px-3 py-1 rounded-full bg-[#C7E86B] text-[#123D2A] text-[11px] font-extrabold uppercase">Seasonal Harvest</span>
              <h3 className="font-serif text-3xl font-bold mt-2">Royal Summer Mangoes & Cherries</h3>
              <p className="text-xs text-white/80 mt-1 flex items-center gap-1">Explore Seasonal <ArrowRight className="w-3.5 h-3.5" /></p>
            </div>
          </Link>
          <Link
            to="/shop?organic=true"
            className="group relative rounded-3xl overflow-hidden bg-[#123D2A] text-white p-8 min-h-[220px] flex flex-col justify-end"
          >
            <img src="https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=900&q=80" alt="Organic Berries" className="absolute inset-0 w-full h-full object-cover opacity-45 group-hover:scale-105 transition-transform duration-500" />
            <div className="relative z-10">
              <span className="px-3 py-1 rounded-full bg-[#C7E86B] text-[#123D2A] text-[11px] font-extrabold uppercase">USDA Certified</span>
              <h3 className="font-serif text-3xl font-bold mt-2">100% Organic Orchard Picks</h3>
              <p className="text-xs text-white/80 mt-1 flex items-center gap-1">Shop Organic <ArrowRight className="w-3.5 h-3.5" /></p>
            </div>
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {seasonal.map((p) => <ProductCard key={p._id} product={p} onQuickView={setQuickViewProduct} />)}
        </div>
      </section>

      {/* 8. SPECIAL OFFERS & PROMOTIONAL SECTION (Dark Green Promo Card + Deals) */}
      <section className="reveal-section py-12 max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="grid lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-4 rounded-3xl bg-[#091F15] text-white p-8 flex flex-col justify-between relative overflow-hidden">
            <div className="relative z-10">
              <span className="text-xs font-bold uppercase tracking-widest text-[#C7E86B]">Limited Time</span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold mt-2 leading-tight">
                Special Offer! <span className="block text-[#C7E86B]">Get 30% OFF</span> on Fresh Fruits
              </h2>
              <p className="text-xs text-white/75 mt-3">Use code <strong className="text-[#C7E86B]">FRESH15</strong> at checkout for extra savings.</p>
            </div>
            <Link to="/shop?hasDiscount=true" className="relative z-10 mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#C7E86B] text-[#091F15] font-extrabold text-xs w-fit">
              Shop Now <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {deals.map((p) => <ProductCard key={p._id} product={p} onQuickView={setQuickViewProduct} />)}
          </div>
        </div>
      </section>

      {/* 9. BUILD YOUR OWN FRUIT BASKET INTERACTIVE SECTION */}
      <section className="reveal-section py-12 max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="rounded-[2rem] bg-[#123D2A] text-white p-8 sm:p-12 grid lg:grid-cols-2 gap-8 items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C7E86B] text-[#123D2A] text-xs font-extrabold uppercase">
              <Gift className="w-3.5 h-3.5" /> Custom Gift Studio
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold mt-4">Build Your Own Fruit Basket</h2>
            <p className="text-sm text-white/80 mt-3 leading-relaxed">
              Handpick fruits, select woven bamboo or kraft packaging, add ribbon gift wrap and a greeting card—with live pricing and shareable links.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/basket-builder" className="px-6 py-3.5 rounded-full bg-[#C7E86B] text-[#123D2A] font-extrabold text-sm">
                Launch Basket Builder
              </Link>
              <Link to="/basket-builder?preset=true" className="px-6 py-3.5 rounded-full border border-white/25 text-white font-bold text-sm">
                Predefined Hampers
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <img src="https://images.unsplash.com/photo-1519996529931-28324d5a630e?auto=format&fit=crop&w=600&q=80" alt="Fruit Hamper" className="rounded-2xl aspect-square object-cover" />
            <img src="https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=600&q=80" alt="Orchard Fruits" className="rounded-2xl aspect-square object-cover mt-4" />
          </div>
        </div>
      </section>

      {/* 10 & 11. WHY CHOOSE FRUITORA & FARM-TO-DOOR FRESHNESS JOURNEY (Matching Reference) */}
      <section className="reveal-section py-14 bg-white border-y border-[#123D2A]/10">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 space-y-12">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#123D2A]">Why Choose FRUITORA?</h2>
                <p className="text-sm text-gray-500 mt-1">More than just fruits — a healthier, happier you.</p>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  { icon: Leaf, title: '100% Organic', sub: 'Pure & Natural' },
                  { icon: Truck, title: 'Fast Delivery', sub: 'Same-Day Chilled Drops' },
                  { icon: ShieldCheck, title: 'Secure Shopping', sub: 'Your Data Safe' },
                  { icon: CheckCircle2, title: 'Freshness Guarantee', sub: 'Always Fresh' },
                ].map((item) => (
                  <div key={item.title} className="p-5 rounded-2xl bg-[#FFF9EF] border border-[#123D2A]/10 flex items-center gap-4">
                    <div className="w-11 h-11 rounded-xl bg-[#55A95B]/15 text-[#123D2A] flex items-center justify-center shrink-0">
                      <item.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-[#123D2A]">{item.title}</h3>
                      <p className="text-xs text-gray-500">{item.sub}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="lg:col-span-5">
              <img
                src="https://images.unsplash.com/photo-1547514701-42782101795e?auto=format&fit=crop&w=900&q=80"
                alt="Fresh Citrus Splash"
                className="w-full h-72 object-cover rounded-3xl shadow-soft"
              />
            </div>
          </div>

          {/* 11. Our Freshness Journey */}
          <div className="pt-6 border-t border-[#123D2A]/10">
            <div className="text-center mb-8">
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#123D2A]">Our Freshness Journey</h3>
              <p className="text-xs text-gray-500 mt-1">From our partner farms to your doorstep</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { icon: Leaf, title: '1. Farm Harvest', desc: 'Dawn-picked at peak brix' },
                { icon: CheckCircle2, title: '2. Quality Check', desc: '3-stage optical inspection' },
                { icon: PackageCheck, title: '3. Careful Packaging', desc: 'Breathable eco crates' },
                { icon: Truck, title: '4. Fast Delivery', desc: '4°C chilled arrival' },
              ].map((step) => (
                <div key={step.title} className="p-4 rounded-2xl bg-[#FFF9EF] text-center border border-[#123D2A]/8">
                  <step.icon className="w-6 h-6 text-[#55A95B] mx-auto mb-2" />
                  <p className="font-bold text-sm text-[#123D2A]">{step.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 12. CUSTOMER TESTIMONIALS */}
      <section className="reveal-section py-14 bg-[#0D2B1D] text-white">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-[#C7E86B]">Trusted by 25,000+ Homes</span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold mt-1">Customer Testimonials</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((item) => (
              <div key={item.name} className="glass-dark rounded-3xl p-6">
                <div className="flex gap-1 mb-3">
                  {Array.from({ length: item.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-[#FFB703] text-[#FFB703]" />
                  ))}
                </div>
                <p className="text-sm text-white/85 leading-relaxed">“{item.text}”</p>
                <p className="mt-4 text-xs font-bold text-[#C7E86B]">{item.name} • {item.city}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 13 & 14. SUBSCRIPTION PLANS & NEWSLETTER */}
      <section className="reveal-section py-14 max-w-[1400px] mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-gradient-to-br from-[#55A95B]/15 to-[#C7E86B]/25 p-8 border border-[#55A95B]/20 flex flex-col justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#123D2A] uppercase">
              <CalendarSync className="w-4 h-4 text-[#55A95B]" /> Recurring Boxes
            </span>
            <h3 className="font-serif text-3xl font-bold text-[#123D2A] mt-2">FRUITORA Subscription Plans</h3>
            <p className="text-sm text-gray-600 mt-2">Daily Fresh, Weekly Fresh, Family, Organic & Office boxes. Pause or skip anytime.</p>
          </div>
          <Link to="/subscriptions" className="mt-6 px-6 py-3.5 rounded-full bg-[#123D2A] text-[#C7E86B] font-extrabold text-sm w-fit">
            Explore Plans →
          </Link>
        </div>

        <div className="rounded-3xl bg-[#091F15] text-white p-8 flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#C7E86B]">Orchard Dispatch</span>
            <h3 className="font-serif text-3xl font-bold mt-2">Get 15% Off Your First Harvest</h3>
            <p className="text-xs text-white/75 mt-2">Join 40,000+ fruit lovers for seasonal harvest alerts & VIP offers.</p>
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newsletterEmail) return;
              try {
                const { data } = await api.post('/newsletter', { email: newsletterEmail });
                addToast(data.message || 'Subscribed! Use code FRESH15.');
                setNewsletterEmail('');
              } catch (err: unknown) {
                addToast((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Subscription failed', 'error');
              }
            }}
            className="flex gap-2 mt-6"
          >
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 rounded-full text-[#123D2A] text-sm focus:outline-none"
            />
            <button type="submit" className="px-6 py-3 rounded-full bg-[#C7E86B] text-[#091F15] font-extrabold text-sm hover:bg-white">
              Subscribe
            </button>
          </form>
        </div>
      </section>

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
}
