import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ShoppingBag } from 'lucide-react';
import CremaScrollBar from './components/CremaScrollBar';
import HeroSection from './components/HeroSection';
import Navbar from './components/Navbar';
import ParallaxBeans from './components/ParallaxBeans';

const WhyRobustaSection = lazy(() => import('./components/WhyRobustaSection'));
const OriginTerroirSection = lazy(() => import('./components/OriginTerroirSection'));
const VarietiesSection = lazy(() => import('./components/VarietiesSection'));
const Footer = lazy(() => import('./components/Footer'));
const CartDrawer = lazy(() => import('./components/CartDrawer'));
const CheckoutModal = lazy(() => import('./components/CheckoutModal'));
const PolicyPage = lazy(() => import('./components/PolicyPage'));
const ChristmasSnowOverlay = lazy(() => import('./components/ChristmasSnowOverlay'));

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const lenisRef = useRef(null);
  const [policySlug, setPolicySlug] = useState(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search).get('policy');
  });

  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [hasOpenedCart, setHasOpenedCart] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [hasOpenedCheckout, setHasOpenedCheckout] = useState(false);
  const [toastItem, setToastItem] = useState(null);

  const [snowEnabled, setSnowEnabled] = useState(() => {
    if (typeof window === 'undefined') return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const toggleSnow = useCallback(() => {
    setSnowEnabled((prev) => !prev);
  }, []);

  const openCart = useCallback(() => {
    setHasOpenedCart(true);
    setIsCartOpen(true);
  }, []);

  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.075,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.4,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const raf = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const refreshAll = () => ScrollTrigger.refresh();
    const timer = setTimeout(refreshAll, 250);
    window.addEventListener('load', refreshAll);

    // Warm below-the-fold chunks right after first paint so scrolling/anchor clicks are instant
    const prefetchTimer = !policySlug
      ? setTimeout(() => {
          import('./components/WhyRobustaSection');
          import('./components/OriginTerroirSection');
          import('./components/VarietiesSection');
          import('./components/Footer');
        }, 150)
      : null;

    return () => {
      clearTimeout(timer);
      if (prefetchTimer) clearTimeout(prefetchTimer);
      window.removeEventListener('load', refreshAll);
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [policySlug]);

  // Support browser Back/Forward buttons cleanly between Storefront and PolicyPage
  useEffect(() => {
    const onPopState = () => {
      const next = new URLSearchParams(window.location.search).get('policy');
      setPolicySlug(next);
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Recalculate Lenis bounds and ScrollTrigger positions when switching views
  useEffect(() => {
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.start();
      lenis.resize();
    }
    const t = setTimeout(() => {
      lenisRef.current?.resize();
      ScrollTrigger.refresh();
    }, 120);
    return () => clearTimeout(t);
  }, [policySlug]);

  const openPolicy = useCallback((id) => {
    setIsCartOpen(false);
    setIsCheckoutOpen(false);
    const url = new URL(window.location.href);
    url.searchParams.set('policy', id);
    window.history.pushState({ policy: id }, '', url.toString());
    setPolicySlug(id);
    if (lenisRef.current) {
      lenisRef.current.start();
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, []);

  const closePolicy = useCallback(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete('policy');
    window.history.pushState({}, '', url.pathname + url.hash);
    setPolicySlug(null);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, []);
  // Pause background smooth scroll only while CartDrawer or CheckoutModal is open (never during PolicyPage)
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (!policySlug && (isCartOpen || isCheckoutOpen)) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [policySlug, isCartOpen, isCheckoutOpen]);

  const handleScrollTo = useCallback((selector) => {
    const target = document.querySelector(selector);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -68, duration: 1.15 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleScrollToTop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 0.8 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleAddToCart = useCallback((item) => {
    const key = `${item.productId}__${item.weight}__${item.grind}`;
    setCartItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...item, key, qty: 1 }];
    });
    setToastItem(item);
    setTimeout(() => {
      setToastItem((current) => (current?.name === item.name ? null : current));
    }, 3200);
  }, []);

  const handleUpdateQty = useCallback((key, newQty) => {
    if (newQty <= 0) {
      setCartItems((prev) => prev.filter((i) => i.key !== key));
      return;
    }
    setCartItems((prev) =>
      prev.map((i) => (i.key === key ? { ...i, qty: newQty } : i))
    );
  }, []);

  const handleRemoveItem = useCallback((key) => {
    setCartItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const handleCheckout = () => {
    setIsCartOpen(false);
    setHasOpenedCheckout(true);
    setIsCheckoutOpen(true);
  };

  const handleOrderComplete = () => {
    setCartItems([]);
  };

  if (policySlug) {
    return (
      <>
        <Suspense fallback={null}>
          <ChristmasSnowOverlay enabled={snowEnabled} />
        </Suspense>
        <Suspense fallback={<div className="min-h-screen bg-[#1A0F0A]" />}>
          <PolicyPage
            initialPolicyId={policySlug}
            onSelectPolicy={openPolicy}
            onBack={closePolicy}
            onScrollToTop={handleScrollToTop}
            snowEnabled={snowEnabled}
            onToggleSnow={toggleSnow}
          />
        </Suspense>
      </>
    );
  }

  const totalCount = cartItems.reduce((sum, item) => sum + item.qty, 0);

  return (
    <div className="min-h-screen bg-[#1A0F0A] text-[#F5EFE6] relative selection:bg-[#D4AF37]/30 selection:text-[#F3E5AB]">
      {/* Christmas Special Edition Glossy Falling Snow Overlay */}
      <Suspense fallback={null}>
        <ChristmasSnowOverlay enabled={snowEnabled} />
      </Suspense>

      {/* Golden Crema Scroll Progress Bar */}
      <CremaScrollBar />

      {/* Floating Parallax Coffee Beans */}
      <ParallaxBeans />

      {/* Sticky Glassmorphic Navbar */}
      <Navbar
        cartCount={totalCount}
        onOpenCart={openCart}
        onScrollTo={handleScrollTo}
        snowEnabled={snowEnabled}
        onToggleSnow={toggleSnow}
      />

      {/* Main Content */}
      <main>
        <HeroSection onScrollTo={handleScrollTo} />
        <Suspense fallback={<div className="min-h-screen bg-[#1A0F0A]" />}>
          <WhyRobustaSection />
          <OriginTerroirSection />
          <VarietiesSection onAddToCart={handleAddToCart} />
        </Suspense>
      </main>

      {/* Luxury Espresso Footer */}
      <Suspense fallback={null}>
        <Footer onScrollTo={handleScrollTo} onOpenPolicy={openPolicy} />
      </Suspense>

      {/* Add-to-Bag Floating Golden Toast */}
      <AnimatePresence>
        {toastItem && !isCartOpen && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            className="fixed bottom-6 right-5 sm:right-8 z-[65] max-w-sm rounded-2xl glass-mocha p-4 shadow-[0_20px_50px_rgba(0,0,0,0.8)] flex items-center gap-4"
          >
            <div className="w-10 h-10 rounded-full bg-gold-gradient text-[#1A0F0A] flex items-center justify-center shrink-0">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-bold text-white truncate">
                {toastItem.name} added
              </div>
              <div className="text-xs font-semibold text-[#FFF3C4] truncate">
                {toastItem.weight} • {toastItem.grind}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setToastItem(null);
                openCart();
              }}
              className="px-3.5 py-2 rounded-full bg-[#1A0F0A] border border-[#D4AF37]/55 text-xs font-bold font-track uppercase tracking-[0.16em] text-[#FFF3C4] hover:border-[#D4AF37] cursor-pointer shrink-0"
            >
              View Bag
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive Cart Drawer & Checkout Modal */}
      <Suspense fallback={null}>
        {hasOpenedCart && (
          <CartDrawer
            isOpen={isCartOpen}
            onClose={() => setIsCartOpen(false)}
            items={cartItems}
            onUpdateQty={handleUpdateQty}
            onRemoveItem={handleRemoveItem}
            onCheckout={handleCheckout}
          />
        )}

        {hasOpenedCheckout && (
          <CheckoutModal
            isOpen={isCheckoutOpen}
            onClose={() => setIsCheckoutOpen(false)}
            items={cartItems}
            onOrderComplete={handleOrderComplete}
            onOpenPolicy={openPolicy}
          />
        )}
      </Suspense>
    </div>
  );
}
