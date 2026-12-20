import { Link } from 'react-router-dom';
import { Leaf, Mail, Phone, MapPin, ShieldCheck, Truck, Award } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[#123D2A] text-[#FFF9EF] pt-16 pb-24 md:pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Top Trust Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-12 border-b border-white/10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#C7E86B]/15 text-[#C7E86B] flex items-center justify-center shrink-0">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-sm">24-Hour Cold-Chain Harvest</h4>
              <p className="text-xs text-white/70">Picked at dawn, chilled within 45 mins, delivered fresh.</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#C7E86B]/15 text-[#C7E86B] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-sm">100% Freshness Guarantee</h4>
              <p className="text-xs text-white/70">Instant replacement or refund if any fruit falls short.</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#C7E86B]/15 text-[#C7E86B] flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-sm">Certified Partner Orchards</h4>
              <p className="text-xs text-white/70">Direct trade with 120+ sustainable & organic growers.</p>
            </div>
          </div>
        </div>

        {/* Main Columns */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 py-12">
          <div className="col-span-2 lg:col-span-2">
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <div className="w-10 h-10 rounded-2xl bg-[#C7E86B] text-[#123D2A] flex items-center justify-center">
                <Leaf className="w-5 h-5" />
              </div>
              <div>
                <span className="font-display font-extrabold text-xl tracking-tight">FRUITORA</span>
                <p className="text-[11px] text-[#C7E86B]">Freshness You Can Feel. Nature Delivered.</p>
              </div>
            </Link>
            <p className="text-sm text-white/70 max-w-sm leading-relaxed mb-5">
              Reimagining the online fruit marketplace with orchard-direct sourcing, intelligent nutrition discovery, custom gift hampers, and zero-plastic chilled delivery.
            </p>
            <div className="space-y-2 text-xs text-white/75">
              <p className="flex items-center gap-2"><Mail className="w-4 h-4 text-[#C7E86B]" /> hello@fruitora.com</p>
              <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-[#C7E86B]" /> +1 (800) 555-FRUIT</p>
              <p className="flex items-center gap-2"><MapPin className="w-4 h-4 text-[#C7E86B]" /> 500 Orchard Way, San Francisco, CA</p>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-sm text-[#C7E86B] mb-4">Marketplace</h4>
            <ul className="space-y-2.5 text-xs text-white/75">
              <li><Link to="/shop" className="hover:text-white">Shop All Fruits</Link></li>
              <li><Link to="/shop?organic=true" className="hover:text-white">Organic Collection</Link></li>
              <li><Link to="/shop?seasonal=true" className="hover:text-white">Seasonal Picks</Link></li>
              <li><Link to="/basket-builder" className="hover:text-white">Build Your Basket</Link></li>
              <li><Link to="/subscriptions" className="hover:text-white">Subscriptions</Link></li>
              <li><Link to="/recipes" className="hover:text-white">Fruit Journal & Recipes</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-sm text-[#C7E86B] mb-4">Company & Portals</h4>
            <ul className="space-y-2.5 text-xs text-white/75">
              <li><Link to="/about" className="hover:text-white">About FRUITORA</Link></li>
              <li><Link to="/contact" className="hover:text-white">Contact & Support</Link></li>
              <li><Link to="/dashboard" className="hover:text-white">Customer Dashboard</Link></li>
              <li><Link to="/admin" className="hover:text-white">Admin Control Center</Link></li>
              <li><Link to="/delivery" className="hover:text-white">Delivery Partner Portal</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-sm text-[#C7E86B] mb-4">Trust & Policies</h4>
            <ul className="space-y-2.5 text-xs text-white/75">
              <li><Link to="/privacy" className="hover:text-white">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-white">Terms & Conditions</Link></li>
              <li><Link to="/shipping-policy" className="hover:text-white">Shipping Policy</Link></li>
              <li><Link to="/refund-policy" className="hover:text-white">Refund & Return Policy</Link></li>
              <li><Link to="/cookies" className="hover:text-white">Cookie Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-white/55">
          <p>© {new Date().getFullYear()} FRUITORA Inc. All rights reserved.</p>
          <p>Demo Payment Mode: Sandbox • Certified Sustainable Cold-Chain</p>
        </div>
      </div>
    </footer>
  );
}
