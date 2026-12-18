import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { MessageCircle, ShoppingBag } from 'lucide-react';
import CremaScrollBar from './components/CremaScrollBar';
import ContinuousBeanLayer from './components/ContinuousBeanLayer';
import HeroSection from './components/HeroSection';
import Navbar from './components/Navbar';
import ParallaxBeans from './components/ParallaxBeans';
import { WHATSAPP_STORE_LINK } from './utils/whatsapp';
import {
  appendOrder,
  loadCart,
  loadLastShipping,
  loadOrders,
  saveCart,
  saveLastShipping,
} from './utils/localStore';

const WhyRobustaSection = lazy(() => import('./components/WhyRobustaSection'));
const OriginTerroirSection = lazy(() => import('./components/OriginTerroirSection'));
const VarietiesSection = lazy(() => import('./components/VarietiesSection'));
const Footer = lazy(() => import('./components/Footer'));
const CartPage = lazy(() => import('./components/CartPage'));
const PolicyPage = lazy(() => import('./components/PolicyPage'));
const ChristmasSnowOverlay = lazy(() => import('./components/ChristmasSnowOverlay'));
const SantaSleighFlyover = lazy(() => import('./components/SantaSleighFlyover'));

gsap.registerPlugin(ScrollTrigger);

function getInitialRoute() {
  if (typeof window === 'undefined') return { policy: null, view: null };
  const params = new URLSearchParams(window.location.search);
  const policy = params.get('policy');
  const view = params.get('view');
  if (policy) return { policy, view: null };
  if (view === 'cart' || view === 'checkout') {
    return { policy: null, view: 'cart' };
  }
  if (view === 'orders') {
    return { policy: null, view: 'orders' };
  }
  return { policy: null, view: null };
}

export default function App() {
  const lenisRef = useRef(null);
  const stageRef = useRef(null);
  const heroRef = useRef(null);
  const hopperMouthRef = useRef(null);
  const [impactCount, setImpactCount] = useState(0);
  const initialRoute = getInitialRoute();

  const handleBeanImpact = useCallback(() => {
    setImpactCount((c) => c + 1);
  }, []);

  const [policySlug, setPolicySlug] = useState(initialRoute.policy);
  const [activeView, setActiveView] = useState(initialRoute.view); // null | 'cart' | 'orders' | 'checkout'

  // Persisted Local Device Memory: Shopping Bag, Saved Purchases & Last Shipping Info
  const [cartItems, setCartItems] = useState(() => loadCart());
  const [orders, setOrders] = useState(() => loadOrders());
  const [lastShipping, setLastShipping] = useState(() => loadLastShipping());

  const [toastItem, setToastItem] = useState(null);

  const [snowEnabled, setSnowEnabled] = useState(() => {
    if (typeof window === 'undefined') return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  // Automatically persist shopping bag to local device memory
  useEffect(() => {
    saveCart(cartItems);
  }, [cartItems]);

  const toggleSnow = useCallback(() => {
    setSnowEnabled((prev) => !prev);
  }, []);

  const resetScrollTop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    }
    window.scrollTo(0, 0);
  }, []);

  const openView = useCallback(
    (nextView) => {
      setPolicySlug(null);
      setActiveView(nextView);
      const url = new URL(window.location.href);
      url.searchParams.delete('policy');
      url.searchParams.set('view', nextView);
      window.history.pushState({ view: nextView }, '', url.toString());
      resetScrollTop();
    },
    [resetScrollTop]
  );

  const closeFullPage = useCallback(
    (scrollTargetSelector = null) => {
      const url = new URL(window.location.href);
      url.searchParams.delete('policy');
      url.searchParams.delete('view');
      window.history.pushState({}, '', url.pathname + url.hash);
      setPolicySlug(null);
      setActiveView(null);
      resetScrollTop();

      if (scrollTargetSelector) {
        setTimeout(() => {
          const target = document.querySelector(scrollTargetSelector);
          if (!target) return;
          if (lenisRef.current) {
            lenisRef.current.scrollTo(target, { offset: -68, duration: 1.0 });
          } else {
            target.scrollIntoView({ behavior: 'smooth' });
          }
        }, 160);
      }
    },
    [resetScrollTop]
  );

  const openPolicy = useCallback(
    (id) => {
      setActiveView(null);
      const url = new URL(window.location.href);
      url.searchParams.delete('view');
      url.searchParams.set('policy', id);
      window.history.pushState({ policy: id }, '', url.toString());
      setPolicySlug(id);
      resetScrollTop();
    },
    [resetScrollTop]
  );

  const handleCartTabChange = useCallback((nextTab) => {
    const nextView = nextTab === 'orders' ? 'orders' : 'cart';
    setActiveView(nextView);
    const url = new URL(window.location.href);
    url.searchParams.set('view', nextView);
    window.history.replaceState({ view: nextView }, '', url.toString());
  }, []);

  const isStorefront = !policySlug && !activeView;

  // Use Lenis smooth wheel scroll ONLY on desktop Storefront.
  // Mobile touch devices and all full-page views (Cart, Payment, Policies) use pure unobstructed native scroll.
  useEffect(() => {
    if (!isStorefront) {
      document.documentElement.classList.remove('lenis', 'lenis-smooth', 'lenis-stopped');
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      return undefined;
    }

    // Warm below-the-fold chunks right after first paint so scrolling/anchor clicks are instant
    const prefetchTimer = setTimeout(() => {
      import('./components/WhyRobustaSection');
      import('./components/OriginTerroirSection');
      import('./components/VarietiesSection');
      import('./components/Footer');
    }, 150);

    const isTouchDevice =
      typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

    if (isTouchDevice) {
      const refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 250);
      return () => {
        clearTimeout(prefetchTimer);
        clearTimeout(refreshTimer);
      };
    }

    const lenis = new Lenis({
      lerp: 0.08,
      wheelMultiplier: 0.95,
      smoothWheel: true,
      syncTouch: false,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const raf = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const refreshAll = () => {
      lenis.resize();
      ScrollTrigger.refresh();
    };
    const timer = setTimeout(refreshAll, 250);
    window.addEventListener('load', refreshAll);

    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        lenis.resize();
      });
      resizeObserver.observe(document.body);
    }

    return () => {
      clearTimeout(timer);
      clearTimeout(prefetchTimer);
      window.removeEventListener('load', refreshAll);
      resizeObserver?.disconnect();
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isStorefront]);

  // Support browser Back/Forward buttons cleanly across Storefront, Cart, Checkout, and PolicyPage
  useEffect(() => {
    const onPopState = () => {
      const route = getInitialRoute();
      setPolicySlug(route.policy);
      setActiveView(route.view);
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleScrollTo = useCallback((selector) => {
    const target = document.querySelector(selector);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -68, duration: 1.1 });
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

  const handleClearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const handleReorder = useCallback((orderItems) => {
    if (!Array.isArray(orderItems) || orderItems.length === 0) return;
    setCartItems((prev) => {
      const next = [...prev];
      for (const item of orderItems) {
        const key = item.key || `${item.productId}__${item.weight}__${item.grind}`;
        const qtyToAdd = item.qty || 1;
        const idx = next.findIndex((x) => x.key === key);
        if (idx >= 0) {
          next[idx] = { ...next[idx], qty: next[idx].qty + qtyToAdd };
        } else {
          next.push({ ...item, key, qty: qtyToAdd });
        }
      }
      return next;
    });
  }, []);

  const handleOrderComplete = useCallback((orderRecord) => {
    if (orderRecord) {
      const updatedOrders = appendOrder(orderRecord);
      setOrders(updatedOrders);

      const shippingProfile = {
        fullName: orderRecord.customerName,
        email: orderRecord.email,
        phone: orderRecord.phone,
        address: orderRecord.address,
        city: orderRecord.city,
        pincode: orderRecord.pincode,
      };
      saveLastShipping(shippingProfile);
      setLastShipping(shippingProfile);
    }
    setCartItems([]);
  }, []);

  const totalCount = cartItems.reduce((sum, item) => sum + item.qty, 0);

  if (policySlug) {
    return (
      <>
        <Suspense fallback={null}>
          <ChristmasSnowOverlay enabled={snowEnabled} />
        </Suspense>
        <Suspense fallback={<div className="min-h-[100dvh] bg-[#1A0F0A]" />}>
          <PolicyPage
            initialPolicyId={policySlug}
            onSelectPolicy={openPolicy}
            onBack={() => closeFullPage()}
            onScrollToTop={handleScrollToTop}
            snowEnabled={snowEnabled}
            onToggleSnow={toggleSnow}
          />
        </Suspense>
      </>
    );
  }

  if (activeView === 'cart' || activeView === 'orders') {
    return (
      <>
        <Suspense fallback={null}>
          <ChristmasSnowOverlay enabled={snowEnabled} />
        </Suspense>
        <Suspense fallback={<div className="min-h-[100dvh] bg-[#1A0F0A]" />}>
          <CartPage
            initialTab={activeView === 'orders' ? 'orders' : 'bag'}
            onTabChange={handleCartTabChange}
            items={cartItems}
            orders={orders}
            lastShipping={lastShipping}
            onBack={() => closeFullPage()}
            onShopNow={() => closeFullPage('#shop')}
            onUpdateQty={handleUpdateQty}
            onRemoveItem={handleRemoveItem}
            onClearCart={handleClearCart}
            onReorder={handleReorder}
            onOrderComplete={handleOrderComplete}
            onOpenPolicy={openPolicy}
            snowEnabled={snowEnabled}
            onToggleSnow={toggleSnow}
          />
        </Suspense>
      </>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-[#1A0F0A] text-[#F5EFE6] relative selection:bg-[#D4AF37]/30 selection:text-[#F3E5AB]">
      {/* Christmas Special Edition Glossy Falling Snow & Santa Sleigh Flyover */}
      <Suspense fallback={null}>
        <ChristmasSnowOverlay enabled={snowEnabled} />
        <SantaSleighFlyover enabled={snowEnabled} />
      </Suspense>

      {/* Golden Crema Scroll Progress Bar */}
      <CremaScrollBar />

      {/* Floating Parallax Coffee Beans */}
      <ParallaxBeans />

      {/* Sticky Glassmorphic Navbar */}
      <Navbar
        cartCount={totalCount}
        ordersCount={orders.length}
        onOpenCart={() => openView('cart')}
        onOpenOrders={() => openView('orders')}
        onScrollTo={handleScrollTo}
        snowEnabled={snowEnabled}
        onToggleSnow={toggleSnow}
      />

      {/* Main Content */}
      <main>
        {/* Continuous Hero -> Grinder Hopper Bean Fall Stage */}
        <div ref={stageRef} className="relative">
          <ContinuousBeanLayer
            stageRef={stageRef}
            heroRef={heroRef}
            hopperMouthRef={hopperMouthRef}
            onBeanImpact={handleBeanImpact}
          />
          <HeroSection onScrollTo={handleScrollTo} heroRef={heroRef} />
          <Suspense fallback={<div className="min-h-screen bg-[#1A0F0A]" />}>
            <WhyRobustaSection hopperMouthRef={hopperMouthRef} impactCount={impactCount} />
          </Suspense>
        </div>

        <Suspense fallback={<div className="min-h-screen bg-[#1A0F0A]" />}>
          <OriginTerroirSection />
          <VarietiesSection onAddToCart={handleAddToCart} />
        </Suspense>
      </main>

      {/* Luxury Espresso Footer */}
      <Suspense fallback={null}>
        <Footer onScrollTo={handleScrollTo} onOpenPolicy={openPolicy} />
      </Suspense>

      {/* Floating Mobile-Friendly WhatsApp Store Chat Button */}
      <a
        href={WHATSAPP_STORE_LINK}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Coffee Beans By Millennium on WhatsApp"
        className="fixed bottom-4 sm:bottom-6 left-4 sm:left-6 z-[60] inline-flex items-center gap-2 px-3.5 sm:px-4 py-3 rounded-full bg-[#12261A]/90 backdrop-blur-md border border-[#25D366]/65 text-[#DCFCE7] shadow-[0_12px_32px_rgba(0,0,0,0.65),0_0_20px_rgba(37,211,102,0.28)] hover:bg-[#193825] hover:scale-105 active:scale-95 transition-all"
        style={{ marginBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <MessageCircle className="w-5 h-5 text-[#25D366] shrink-0" />
        <span className="hidden sm:inline font-track text-xs font-bold uppercase tracking-[0.14em]">
          WhatsApp
        </span>
      </a>

      {/* Add-to-Bag Floating Golden Toast (Mobile & Desktop Safe Area) */}
      <AnimatePresence>
        {toastItem && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            className="fixed bottom-4 sm:bottom-6 left-3 right-3 sm:left-auto sm:right-8 z-[65] sm:max-w-sm rounded-2xl glass-mocha p-3.5 sm:p-4 shadow-[0_20px_50px_rgba(0,0,0,0.8)] flex items-center gap-3 sm:gap-4"
            style={{ marginBottom: 'env(safe-area-inset-bottom, 0px)' }}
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
                openView('cart');
              }}
              className="px-3.5 py-2 rounded-full bg-[#1A0F0A] border border-[#D4AF37]/55 text-xs font-bold font-track uppercase tracking-[0.14em] text-[#FFF3C4] hover:border-[#D4AF37] cursor-pointer shrink-0"
            >
              View Bag
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
