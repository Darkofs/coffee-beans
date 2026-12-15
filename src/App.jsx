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
import {
  appendOrder,
  authenticateSavedAccount,
  createSavedAccount,
  loadCart,
  loadCurrentUser,
  loadOrders,
  loadSavedAccounts,
  saveCart,
  saveCurrentUser,
  upsertSavedAccount,
} from './utils/localStore';

const WhyRobustaSection = lazy(() => import('./components/WhyRobustaSection'));
const OriginTerroirSection = lazy(() => import('./components/OriginTerroirSection'));
const VarietiesSection = lazy(() => import('./components/VarietiesSection'));
const Footer = lazy(() => import('./components/Footer'));
const CartPage = lazy(() => import('./components/CartPage'));
const AuthModal = lazy(() => import('./components/AuthModal'));
const CheckoutModal = lazy(() => import('./components/CheckoutModal'));
const PolicyPage = lazy(() => import('./components/PolicyPage'));
const ChristmasSnowOverlay = lazy(() => import('./components/ChristmasSnowOverlay'));

gsap.registerPlugin(ScrollTrigger);

function getInitialRoute() {
  if (typeof window === 'undefined') return { policy: null, cartTab: null };
  const params = new URLSearchParams(window.location.search);
  const policy = params.get('policy');
  const view = params.get('view');
  if (policy) return { policy, cartTab: null };
  if (view === 'cart') return { policy: null, cartTab: 'bag' };
  if (view === 'orders') return { policy: null, cartTab: 'orders' };
  return { policy: null, cartTab: null };
}

export default function App() {
  const lenisRef = useRef(null);
  const initialRoute = getInitialRoute();

  const [policySlug, setPolicySlug] = useState(initialRoute.policy);
  const [cartTab, setCartTab] = useState(initialRoute.cartTab); // null | 'bag' | 'orders'

  // Persisted Local Device Memory: Cart, Account, Saved Accounts & All Purchases
  const [cartItems, setCartItems] = useState(() => loadCart());
  const [currentUser, setCurrentUser] = useState(() => loadCurrentUser());
  const [savedAccounts, setSavedAccounts] = useState(() => loadSavedAccounts());
  const [orders, setOrders] = useState(() => loadOrders());

  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('signin');
  const [authSessionId, setAuthSessionId] = useState(0);
  const [hasOpenedAuth, setHasOpenedAuth] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutSessionId, setCheckoutSessionId] = useState(0);
  const [hasOpenedCheckout, setHasOpenedCheckout] = useState(false);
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

  const openAuth = useCallback((mode = 'signin') => {
    setAuthMode(mode === 'signup' ? 'signup' : 'signin');
    setAuthSessionId((prev) => prev + 1);
    setHasOpenedAuth(true);
    setIsAuthOpen(true);
  }, []);

  const handleSignIn = useCallback((credentials) => {
    const result = authenticateSavedAccount(credentials);
    if (!result.ok) return result;
    saveCurrentUser(result.account);
    setCurrentUser(result.account);
    setSavedAccounts(result.accounts);
    return result;
  }, []);

  const handleCreateAccount = useCallback((profile) => {
    const result = createSavedAccount(profile);
    if (!result.ok) return result;
    saveCurrentUser(result.account);
    setCurrentUser(result.account);
    setSavedAccounts(result.accounts);
    return result;
  }, []);

  const handleQuickSignIn = useCallback((account) => {
    const { account: refreshed, accounts } = upsertSavedAccount(account);
    saveCurrentUser(refreshed);
    setCurrentUser(refreshed);
    setSavedAccounts(accounts);
  }, []);

  const handleSignOut = useCallback(() => {
    saveCurrentUser(null);
    setCurrentUser(null);
  }, []);

  const resetScrollTop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.start();
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, []);

  const openCartPage = useCallback(
    (tab = 'bag') => {
      setPolicySlug(null);
      setIsCheckoutOpen(false);
      setCartTab(tab);
      const url = new URL(window.location.href);
      url.searchParams.delete('policy');
      url.searchParams.set('view', tab === 'orders' ? 'orders' : 'cart');
      window.history.pushState({ view: tab }, '', url.toString());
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
      setCartTab(null);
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
        }, 140);
      }
    },
    [resetScrollTop]
  );

  const openPolicy = useCallback(
    (id) => {
      setCartTab(null);
      setIsCheckoutOpen(false);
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
    setCartTab(nextTab);
    const url = new URL(window.location.href);
    url.searchParams.set('view', nextTab === 'orders' ? 'orders' : 'cart');
    window.history.replaceState({ view: nextTab }, '', url.toString());
  }, []);

  const isStorefront = !policySlug && !cartTab;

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
    const prefetchTimer = isStorefront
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
  }, [isStorefront]);

  // Support browser Back/Forward buttons cleanly between Storefront, Full-Page Cart, and PolicyPage
  useEffect(() => {
    const onPopState = () => {
      const route = getInitialRoute();
      setPolicySlug(route.policy);
      setCartTab(route.cartTab);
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
  }, [policySlug, cartTab]);

  // Pause background smooth scroll only while CheckoutModal or AuthModal is open
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (isCheckoutOpen || isAuthOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [isCheckoutOpen, isAuthOpen]);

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

  const handleCheckout = useCallback(() => {
    setCheckoutSessionId((prev) => prev + 1);
    setHasOpenedCheckout(true);
    setIsCheckoutOpen(true);
  }, []);

  const handleOrderComplete = useCallback(
    (orderRecord) => {
      if (orderRecord) {
        const updatedOrders = appendOrder(orderRecord);
        setOrders(updatedOrders);

        // Remember customer shipping info in local device memory
        if (orderRecord.email || orderRecord.phone) {
          const { account, accounts } = upsertSavedAccount({
            name: orderRecord.customerName,
            email: orderRecord.email,
            phone: orderRecord.phone,
            address: orderRecord.address,
            city: orderRecord.city,
            pincode: orderRecord.pincode,
          });
          setSavedAccounts(accounts);
          if (currentUser) {
            saveCurrentUser(account);
            setCurrentUser(account);
          }
        }
      }
      setCartItems([]);
    },
    [currentUser]
  );

  const totalCount = cartItems.reduce((sum, item) => sum + item.qty, 0);

  // Account metrics for AuthModal
  const userOrdersForStats = currentUser
    ? orders.filter((o) => {
        const matchKey = o.userKey && currentUser.key && o.userKey === currentUser.key;
        const matchEmail =
          o.email &&
          currentUser.email &&
          o.email.trim().toLowerCase() === currentUser.email.trim().toLowerCase();
        return matchKey || matchEmail;
      })
    : orders;
  const userTotalSpent = userOrdersForStats.reduce((sum, o) => sum + (o.total || 0), 0);

  const sharedModals = (
    <Suspense fallback={null}>
      {hasOpenedAuth && (
        <AuthModal
          key={`${authMode}-${authSessionId}`}
          isOpen={isAuthOpen}
          initialMode={authMode}
          onClose={() => setIsAuthOpen(false)}
          currentUser={currentUser}
          savedAccounts={savedAccounts}
          ordersCount={userOrdersForStats.length}
          totalSpent={userTotalSpent}
          onSignIn={handleSignIn}
          onCreateAccount={handleCreateAccount}
          onQuickSignIn={handleQuickSignIn}
          onSignOut={handleSignOut}
          onOpenOrders={() => openCartPage('orders')}
          onOpenBag={() => openCartPage('bag')}
        />
      )}

      {hasOpenedCheckout && (
        <CheckoutModal
          key={`${currentUser?.key || 'guest'}-${checkoutSessionId}`}
          isOpen={isCheckoutOpen}
          onClose={() => setIsCheckoutOpen(false)}
          items={cartItems}
          currentUser={currentUser}
          onOrderComplete={handleOrderComplete}
          onViewOrders={() => openCartPage('orders')}
          onOpenPolicy={openPolicy}
        />
      )}
    </Suspense>
  );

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
            onBack={() => closeFullPage()}
            onScrollToTop={handleScrollToTop}
            snowEnabled={snowEnabled}
            onToggleSnow={toggleSnow}
          />
        </Suspense>
        {sharedModals}
      </>
    );
  }

  if (cartTab) {
    return (
      <>
        <Suspense fallback={null}>
          <ChristmasSnowOverlay enabled={snowEnabled} />
        </Suspense>
        <Suspense fallback={<div className="min-h-screen bg-[#1A0F0A]" />}>
          <CartPage
            initialTab={cartTab}
            onTabChange={handleCartTabChange}
            items={cartItems}
            orders={orders}
            currentUser={currentUser}
            onBack={() => closeFullPage()}
            onShopNow={() => closeFullPage('#shop')}
            onUpdateQty={handleUpdateQty}
            onRemoveItem={handleRemoveItem}
            onClearCart={handleClearCart}
            onReorder={handleReorder}
            onCheckout={handleCheckout}
            onOpenAuth={openAuth}
            onSignOut={handleSignOut}
            snowEnabled={snowEnabled}
            onToggleSnow={toggleSnow}
          />
        </Suspense>
        {sharedModals}
      </>
    );
  }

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
        ordersCount={orders.length}
        currentUser={currentUser}
        onOpenCart={() => openCartPage('bag')}
        onOpenOrders={() => openCartPage('orders')}
        onOpenAuth={openAuth}
        onSignOut={handleSignOut}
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
        {toastItem && (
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
                openCartPage('bag');
              }}
              className="px-3.5 py-2 rounded-full bg-[#1A0F0A] border border-[#D4AF37]/55 text-xs font-bold font-track uppercase tracking-[0.16em] text-[#FFF3C4] hover:border-[#D4AF37] cursor-pointer shrink-0"
            >
              View Bag
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Shared Modals: Auth & Checkout */}
      {sharedModals}
    </div>
  );
}
