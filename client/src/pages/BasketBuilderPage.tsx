import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Gift, Plus, Minus, Share2, ShoppingBag, Sparkles, Save } from 'lucide-react';
import { api } from '../lib/api';
import { Product } from '../types';
import { useAppStore } from '../store/useAppStore';

const PACKAGING_OPTIONS = [
  { name: 'Eco Kraft Crate', fee: 0 },
  { name: 'Woven Bamboo Hamper', fee: 4.5 },
  { name: 'Velvet Ribbon Luxury Hamper', fee: 8.5 },
];

export function BasketBuilderPage() {
  const { addToCart, formatPrice, addToast } = useAppStore();
  const [searchParams] = useSearchParams();
  const shareToken = searchParams.get('share');
  const [products, setProducts] = useState<Product[]>([]);
  const [predefined, setPredefined] = useState<any[]>([]);
  const [basketName, setBasketName] = useState('My Custom Harvest Basket');
  const [basketSize, setBasketSize] = useState<'Small' | 'Medium' | 'Grand'>('Medium');
  const [packaging, setPackaging] = useState(PACKAGING_OPTIONS[1]);
  const [giftWrap, setGiftWrap] = useState(true);
  const [greetingCard, setGreetingCard] = useState('Wishing you vibrant health & freshness!');
  const [selectedFruits, setSelectedFruits] = useState<{ product: Product; quantity: number }[]>([]);

  useEffect(() => {
    Promise.all([api.get('/products?limit=24'), api.get('/baskets/predefined')]).then(([pRes, bRes]) => {
      const prods: Product[] = pRes.data.products || [];
      setProducts(prods);
      setPredefined(bRes.data.baskets || []);
      if (shareToken) {
        api.get(`/baskets/share/${shareToken}`).then((sRes) => {
          const b = sRes.data.basket;
          if (b) {
            setBasketName(b.name);
            setBasketSize(b.basketSize);
            setGiftWrap(b.giftWrap);
            if (b.greetingCard) setGreetingCard(b.greetingCard);
            const matchedPkg = PACKAGING_OPTIONS.find((o) => o.name === b.packaging);
            if (matchedPkg) setPackaging(matchedPkg);
            const mapped = (b.fruits || [])
              .map((bf: any) => {
                const found = prods.find((p) => p._id === bf.product);
                return found ? { product: found, quantity: bf.quantity } : null;
              })
              .filter(Boolean);
            if (mapped.length > 0) setSelectedFruits(mapped);
            addToast(`Loaded shared basket: ${b.name}`, 'info');
          }
        }).catch(() => {});
      } else if (prods.length >= 3) {
        setSelectedFruits([
          { product: prods[0], quantity: 1 },
          { product: prods[1], quantity: 1 },
          { product: prods[2], quantity: 1 },
        ]);
      }
    });
  }, [shareToken]);

  const updateFruitQty = (product: Product, delta: number) => {
    setSelectedFruits((prev) => {
      const existing = prev.find((f) => f.product._id === product._id);
      if (!existing && delta > 0) return [...prev, { product, quantity: 1 }];
      return prev
        .map((f) => (f.product._id === product._id ? { ...f, quantity: f.quantity + delta } : f))
        .filter((f) => f.quantity > 0);
    });
  };

  const fruitsTotal = selectedFruits.reduce((s, f) => s + f.product.price * f.quantity, 0);
  const sizeFee = basketSize === 'Small' ? 0 : basketSize === 'Medium' ? 2 : 4;
  const wrapFee = giftWrap ? 2.5 : 0;
  const total = Number((fruitsTotal + packaging.fee + sizeFee + wrapFee).toFixed(2));

  const handleSaveAndShare = async () => {
    if (selectedFruits.length === 0) return;
    const { data } = await api.post('/baskets', {
      name: basketName,
      basketSize,
      packaging: packaging.name,
      giftWrap,
      greetingCard,
      fruits: selectedFruits.map((f) => ({
        product: f.product._id,
        name: f.product.name,
        image: f.product.images[0],
        quantity: f.quantity,
        unitPrice: f.product.price,
      })),
      totalPrice: total,
    });
    const shareUrl = `${window.location.origin}/basket-builder?share=${data.basket.shareToken}`;
    navigator.clipboard?.writeText(shareUrl);
    addToast('Custom basket saved & share link copied!');
  };

  const handleAddBasketToCart = async () => {
    if (selectedFruits.length === 0) {
      addToast('Add at least one fruit to your basket', 'error');
      return;
    }
    const anchorProduct = selectedFruits[0].product;
    await addToCart(anchorProduct, `${basketSize} Basket`, 1, {
      name: basketName,
      basketSize,
      packaging: packaging.name,
      giftWrap,
      greetingCard,
      totalPrice: total,
      fruits: selectedFruits.map((f) => ({
        productId: f.product._id,
        name: f.product.name,
        quantity: f.quantity,
        price: f.product.price,
      })),
    } as any);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-14">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#55A95B]">
          <Sparkles className="w-4 h-4" /> Interactive Gift Studio
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#123D2A] mt-1">Build Your Own Fruit Basket</h1>
        <p className="text-sm text-gray-600 mt-2">Select fruits, customize packaging, add a greeting card, and share or order instantly.</p>
      </div>

      {/* Predefined Baskets */}
      <section>
        <h2 className="font-serif text-2xl font-bold text-[#123D2A] mb-4">Curated Predefined Baskets</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {predefined.map((b) => (
            <div key={b._id} className="bg-white p-5 rounded-3xl border border-[#123D2A]/10 flex flex-col justify-between shadow-soft">
              <div>
                <span className="text-[11px] font-bold text-[#55A95B] uppercase">{b.basketSize} • {b.packaging}</span>
                <h3 className="font-bold text-base text-[#123D2A] mt-1">{b.name}</h3>
                <p className="text-xs text-gray-500 mt-1">{b.fruits?.map((f: any) => f.name).join(', ')}</p>
              </div>
              <div className="mt-4 pt-3 border-t flex items-center justify-between">
                <span className="font-extrabold text-lg text-[#123D2A]">{formatPrice(b.totalPrice)}</span>
                <button
                  onClick={() => {
                    if (b.fruits?.[0]?.product) {
                      addToCart(b.fruits[0].product, `${b.basketSize} Basket`, 1, {
                        name: b.name,
                        basketSize: b.basketSize,
                        packaging: b.packaging,
                        giftWrap: b.giftWrap,
                        totalPrice: b.totalPrice,
                        fruits: b.fruits,
                      } as any);
                    }
                  }}
                  className="px-3.5 py-2 rounded-xl bg-[#123D2A] text-white text-xs font-bold"
                >
                  Add Basket
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Builder */}
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-[#123D2A]/10">
          <h2 className="font-bold text-lg text-[#123D2A] mb-4">1. Pick Your Fresh Fruits</h2>
          <div className="grid sm:grid-cols-2 gap-3 max-h-[540px] overflow-y-auto pr-2 custom-scrollbar">
            {products.map((p) => {
              const current = selectedFruits.find((f) => f.product._id === p._id)?.quantity || 0;
              return (
                <div key={p._id} className="p-3 rounded-2xl border border-gray-100 flex items-center gap-3 bg-[#FFF9EF]/50">
                  <img src={p.images?.[0]} alt={p.name} className="w-14 h-14 rounded-xl object-cover" />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-xs text-[#123D2A] truncate">{p.name}</p>
                    <p className="text-[11px] text-[#55A95B] font-semibold">{formatPrice(p.price)} / 500g</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => updateFruitQty(p, -1)} className="w-7 h-7 rounded-lg bg-white border flex items-center justify-center"><Minus className="w-3 h-3" /></button>
                    <span className="w-5 text-center text-xs font-bold">{current}</span>
                    <button onClick={() => updateFruitQty(p, 1)} className="w-7 h-7 rounded-lg bg-[#123D2A] text-white flex items-center justify-center"><Plus className="w-3 h-3" /></button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Live Preview & Packaging */}
        <div className="bg-white p-6 rounded-3xl border border-[#123D2A]/10 space-y-5 h-fit shadow-soft">
          <div className="flex items-center gap-2 text-[#123D2A]">
            <Gift className="w-5 h-5 text-[#55A95B]" />
            <h2 className="font-serif text-xl font-bold">Live Basket Preview</h2>
          </div>

          <input
            value={basketName}
            onChange={(e) => setBasketName(e.target.value)}
            className="w-full p-2.5 rounded-xl border text-xs font-bold text-[#123D2A]"
            placeholder="Name your basket"
          />

          <div>
            <label className="text-[11px] font-bold uppercase text-gray-400">Basket Size</label>
            <div className="grid grid-cols-3 gap-2 mt-1.5">
              {(['Small', 'Medium', 'Grand'] as const).map((sz) => (
                <button
                  key={sz}
                  onClick={() => setBasketSize(sz)}
                  className={`py-2 rounded-xl text-xs font-bold border ${basketSize === sz ? 'bg-[#123D2A] text-[#C7E86B]' : 'bg-[#FFF9EF]'}`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase text-gray-400">Packaging</label>
            <select
              value={packaging.name}
              onChange={(e) => setPackaging(PACKAGING_OPTIONS.find((o) => o.name === e.target.value) || PACKAGING_OPTIONS[0])}
              className="w-full p-2.5 rounded-xl border text-xs font-semibold mt-1.5"
            >
              {PACKAGING_OPTIONS.map((o) => (
                <option key={o.name} value={o.name}>{o.name} (+{formatPrice(o.fee)})</option>
              ))}
            </select>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input type="checkbox" checked={giftWrap} onChange={(e) => setGiftWrap(e.target.checked)} className="accent-[#123D2A]" />
            Add Botanical Gift Wrap (+{formatPrice(2.5)})
          </label>

          <textarea
            rows={2}
            value={greetingCard}
            onChange={(e) => setGreetingCard(e.target.value)}
            placeholder="Optional greeting card message..."
            className="w-full p-2.5 rounded-xl border text-xs"
          />

          <div className="bg-[#FFF9EF] p-3.5 rounded-2xl space-y-1.5 max-h-36 overflow-y-auto">
            {selectedFruits.map((f) => (
              <div key={f.product._id} className="flex justify-between text-xs">
                <span>{f.product.name} × {f.quantity}</span>
                <span className="font-bold">{formatPrice(f.product.price * f.quantity)}</span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t flex justify-between items-center">
            <span className="text-sm font-bold text-gray-600">Total Basket Price</span>
            <span className="text-2xl font-extrabold text-[#123D2A]">{formatPrice(total)}</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button onClick={handleSaveAndShare} className="py-3 rounded-xl border border-[#123D2A]/20 text-xs font-bold flex items-center justify-center gap-1.5">
              <Save className="w-3.5 h-3.5" /> <Share2 className="w-3.5 h-3.5" /> Save & Share
            </button>
            <button onClick={handleAddBasketToCart} className="py-3 rounded-xl bg-[#123D2A] hover:bg-[#55A95B] text-white text-xs font-bold flex items-center justify-center gap-1.5">
              <ShoppingBag className="w-3.5 h-3.5" /> Add to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
