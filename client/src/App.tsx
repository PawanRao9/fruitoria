import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AnimatePresence } from 'framer-motion';
import Lenis from 'lenis';
import { useAppStore } from './store/useAppStore';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { CartDrawer } from './components/cart/CartDrawer';
import { SearchModal } from './components/layout/SearchModal';
import { ToastContainer } from './components/common/ToastContainer';
import { PageTransition } from './components/common/PageTransition';
import { FruitoraFreshBot } from './components/ai/FruitoraFreshBot';
import { CompareBar } from './components/product/CompareBar';

import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderTrackingPage } from './pages/OrderTrackingPage';
import { BasketBuilderPage } from './pages/BasketBuilderPage';
import { SubscriptionsPage } from './pages/SubscriptionsPage';
import { CustomerDashboard } from './pages/CustomerDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { DeliveryPortal } from './pages/DeliveryPortal';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import { RecipesPage } from './pages/RecipesPage';
import { AboutUsPage, ContactSupportPage, PolicyPage } from './pages/InfoPages';

const queryClient = new QueryClient();

function AnimatedRoutes() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname]);

  return (
    <AnimatePresence mode="wait">
      <PageTransition key={location.pathname}>
        <Routes location={location}>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/product/:slug" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/orders/:id" element={<OrderTrackingPage />} />
          <Route path="/basket-builder" element={<BasketBuilderPage />} />
          <Route path="/subscriptions" element={<SubscriptionsPage />} />
          <Route path="/dashboard" element={<CustomerDashboard />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/delivery" element={<DeliveryPortal />} />
          <Route path="/recipes" element={<RecipesPage />} />
          <Route path="/journal" element={<RecipesPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/about" element={<AboutUsPage />} />
          <Route path="/contact" element={<ContactSupportPage />} />
          <Route path="/support" element={<ContactSupportPage />} />
          <Route path="/privacy" element={<PolicyPage title="Privacy Policy" summary="We collect only the information needed to deliver fresh fruits, manage your subscriptions, and protect your account." />} />
          <Route path="/terms" element={<PolicyPage title="Terms & Conditions" summary="By using FRUITORA, you agree to fair marketplace practices, accurate delivery details, and responsible account usage." />} />
          <Route path="/shipping-policy" element={<PolicyPage title="Shipping & Cold-Chain Policy" summary="Orders over $45 qualify for free chilled delivery. Same-day and next-morning slots are available in supported zones." />} />
          <Route path="/refund-policy" element={<PolicyPage title="Refund & Return Policy" summary="If any fruit arrives bruised or below quality expectations, request a refund or instant replacement within 24 hours of delivery." />} />
          <Route path="/cookies" element={<PolicyPage title="Cookie Policy" summary="FRUITORA uses essential session cookies and local preferences for cart persistence, language, and currency." />} />
        </Routes>
      </PageTransition>
    </AnimatePresence>
  );
}

export function App() {
  const initAuth = useAppStore((s) => s.initAuth);

  useEffect(() => {
    initAuth();
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    let rafId: number;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col bg-[#FFF9EF] text-[#202820]">
          <Navbar />
          <main className="flex-1">
            <AnimatedRoutes />
          </main>
          <Footer />
          <CartDrawer />
          <SearchModal />
          <FruitoraFreshBot />
          <CompareBar />
          <ToastContainer />
        </div>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
