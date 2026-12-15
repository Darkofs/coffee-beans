import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  LogIn,
  LogOut,
  Menu,
  Package,
  ShoppingBag,
  Snowflake,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import BrandMark from './BrandMark';

const NAV_LINKS = [
  { label: 'Our Robusta', href: '#why-robusta' },
  { label: 'Origin & Terroir', href: '#origin-terroir' },
  { label: 'Varieties', href: '#varieties' },
  { label: 'Shop', href: '#shop' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar({
  cartCount,
  ordersCount = 0,
  currentUser,
  onOpenCart,
  onOpenOrders,
  onOpenAuth,
  onSignOut,
  onScrollTo,
  snowEnabled,
  onToggleSnow,
}) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!accountMenuOpen) return;
    const handleClickOutside = (e) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target)) {
        setAccountMenuOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setAccountMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [accountMenuOpen]);

  const handleLinkClick = (e, href) => {
    e.preventDefault();
    setMobileOpen(false);
    onScrollTo?.(href);
  };

  return (
    <header
      className={`fixed top-[3px] left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'glass-espresso py-2.5 shadow-[0_12px_40px_rgba(0,0,0,0.55)]'
          : 'bg-gradient-to-b from-[#1A0F0A]/90 via-[#1A0F0A]/45 to-transparent py-3.5 border-b border-transparent'
      }`}
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-3">
        {/* Left: Highlighted BrandMark */}
        <a
          href="#hero"
          onClick={(e) => handleLinkClick(e, '#hero')}
          className="group focus:outline-none shrink-0"
          aria-label="Coffee Beans By Millennium Home"
        >
          <BrandMark variant="navbar" />
        </a>

        {/* Center: Smooth-scroll nav links */}
        <nav className="hidden lg:flex items-center gap-7 xl:gap-11" aria-label="Primary Navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => handleLinkClick(e, link.href)}
              className="relative font-track text-xs xl:text-[13px] font-bold uppercase tracking-[0.2em] text-white hover:text-[#FFF3C4] transition-colors py-1 group"
            >
              {link.label}
              <span className="absolute left-0 -bottom-0.5 h-[1.5px] w-0 bg-gradient-to-r from-[#D4AF37] to-[#F3E5AB] transition-all duration-300 group-hover:w-full" />
            </a>
          ))}
        </nav>

        {/* Right: Snow Toggle, Sign In / Account, Full-Page Bag trigger & mobile menu */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={onToggleSnow}
            title={snowEnabled ? 'Turn Christmas Snow Off' : 'Turn Christmas Snow On'}
            aria-label={snowEnabled ? 'Turn Christmas snow effect off' : 'Turn Christmas snow effect on'}
            aria-pressed={snowEnabled}
            className={`relative inline-flex items-center justify-center w-10 h-10 rounded-full border transition-all duration-300 cursor-pointer ${
              snowEnabled
                ? 'glass-mocha border-[#D4AF37]/60 text-[#F3E5AB] shadow-[0_0_16px_rgba(212,175,55,0.28)]'
                : 'bg-[#1A0F0A]/70 border-[#D4AF37]/20 text-[#F5EFE6]/50 hover:text-[#F3E5AB] hover:border-[#D4AF37]/45'
            }`}
          >
            <Snowflake className={`w-4 h-4 ${snowEnabled ? 'text-[#D4AF37]' : ''}`} />
          </button>

          {/* Desktop / Tablet Sign In or Signed-In Account Dropdown */}
          <div className="relative hidden sm:block" ref={accountMenuRef}>
            {currentUser ? (
              <>
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((prev) => !prev)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full glass-mocha border-[#D4AF37]/50 text-[#FFF3C4] hover:border-[#D4AF37] transition-all cursor-pointer"
                  aria-expanded={accountMenuOpen}
                  aria-label="Customer account menu"
                >
                  <span className="w-6 h-6 rounded-full bg-gold-gradient text-[#1A0F0A] flex items-center justify-center font-serif italic font-bold text-sm shrink-0">
                    {(currentUser.name || 'C').charAt(0).toUpperCase()}
                  </span>
                  <span className="font-track text-xs font-bold uppercase tracking-[0.14em] max-w-[96px] truncate">
                    {currentUser.name.split(' ')[0]}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#D4AF37] transition-transform ${
                      accountMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {accountMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.96 }}
                      transition={{ duration: 0.18 }}
                      className="absolute right-0 mt-2.5 w-64 rounded-2xl bg-[#1A0F0A] border border-[#D4AF37]/40 shadow-[0_24px_60px_rgba(0,0,0,0.85)] p-2 z-50"
                    >
                      <div className="px-3.5 py-2.5 border-b border-[#D4AF37]/20">
                        <div className="text-sm font-bold text-white truncate">
                          {currentUser.name}
                        </div>
                        <div className="text-xs text-[#FFF3C4]/80 truncate">
                          {currentUser.email || currentUser.phone}
                        </div>
                      </div>
                      <div className="py-1.5 space-y-1">
                        <button
                          type="button"
                          onClick={() => {
                            setAccountMenuOpen(false);
                            onOpenOrders?.();
                          }}
                          className="w-full px-3.5 py-2.5 rounded-xl text-left text-xs font-bold text-[#F5EFE6] hover:bg-[#2E1B12] hover:text-[#FFF3C4] flex items-center justify-between cursor-pointer"
                        >
                          <span className="inline-flex items-center gap-2.5">
                            <Package className="w-4 h-4 text-[#FFD700]" />
                            <span>My Purchases</span>
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-[#2E1B12] border border-[#D4AF37]/30 text-[11px] text-[#FFD700]">
                            {ordersCount}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAccountMenuOpen(false);
                            onOpenAuth?.();
                          }}
                          className="w-full px-3.5 py-2.5 rounded-xl text-left text-xs font-bold text-[#F5EFE6] hover:bg-[#2E1B12] hover:text-[#FFF3C4] flex items-center gap-2.5 cursor-pointer"
                        >
                          <User className="w-4 h-4 text-[#FFD700]" />
                          <span>Account Details</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAccountMenuOpen(false);
                            onSignOut?.();
                          }}
                          className="w-full px-3.5 py-2.5 rounded-xl text-left text-xs font-bold text-red-300 hover:bg-red-500/15 flex items-center gap-2.5 cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenAuth?.('signin')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full glass-mocha border-[#D4AF37]/40 hover:border-[#D4AF37] text-[#FFF3C4] transition-all cursor-pointer"
                  aria-label="Sign in to customer account"
                >
                  <LogIn className="w-4 h-4 text-[#D4AF37]" />
                  <span className="font-track text-xs font-bold uppercase tracking-[0.14em]">
                    Sign In
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth?.('signup')}
                  className="hidden xl:inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-[#2E1B12]/90 border border-[#D4AF37]/55 hover:border-[#FFD700] text-[#FFD700] transition-all cursor-pointer"
                  aria-label="Create customer account"
                >
                  <UserPlus className="w-4 h-4" />
                  <span className="font-track text-xs font-bold uppercase tracking-[0.14em]">
                    Create Account
                  </span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenCart}
            className="relative inline-flex items-center gap-2.5 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full glass-mocha gold-glow-hover text-[#F5EFE6] cursor-pointer"
            aria-label={`Open full shopping bag with ${cartCount} items`}
          >
            <ShoppingBag className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-[#D4AF37]" />
            <span className="hidden sm:inline font-track text-xs uppercase tracking-[0.2em] text-[#F3E5AB]">
              Bag
            </span>
            <motion.span
              key={cartCount}
              initial={{ scale: 0.75 }}
              animate={{ scale: 1 }}
              className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full bg-gold-gradient text-[#1A0F0A] font-sans text-xs font-bold shadow-[0_0_12px_rgba(212,175,55,0.55)]"
            >
              {cartCount}
            </motion.span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full glass-mocha text-[#F3E5AB] cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="lg:hidden mx-4 mt-3 rounded-2xl glass-mocha p-5 shadow-2xl space-y-4"
          >
            <nav className="flex flex-col gap-2">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleLinkClick(e, link.href)}
                  className="py-2.5 px-3 rounded-xl font-track text-xs font-bold uppercase tracking-[0.22em] text-[#F5EFE6] hover:bg-[#D4AF37]/10 hover:text-[#F3E5AB] transition-colors flex items-center justify-between"
                >
                  <span>{link.label}</span>
                  <span className="text-[#D4AF37] text-sm">→</span>
                </a>
              ))}
            </nav>

            {/* Mobile Account & Purchases Block */}
            <div className="pt-3 border-t border-[#D4AF37]/25 space-y-2.5">
              {currentUser ? (
                <>
                  <div className="px-3 py-2 rounded-xl bg-[#1A0F0A]/70 border border-[#D4AF37]/25 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white truncate">
                        {currentUser.name}
                      </div>
                      <div className="text-xs text-[#FFF3C4]/80 truncate">
                        {currentUser.email || currentUser.phone}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        onOpenAuth?.();
                      }}
                      className="text-xs font-bold text-[#FFD700] shrink-0 cursor-pointer"
                    >
                      Profile
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        onOpenOrders?.();
                      }}
                      className="py-2.5 px-3 rounded-xl bg-[#1A0F0A]/80 border border-[#D4AF37]/35 text-xs font-bold text-[#FFF3C4] flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Package className="w-4 h-4 text-[#FFD700]" />
                      <span>Purchases ({ordersCount})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        onSignOut?.();
                      }}
                      className="py-2.5 px-3 rounded-xl bg-red-500/15 border border-red-400/35 text-xs font-bold text-red-200 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        onOpenAuth?.('signin');
                      }}
                      className="py-2.5 px-3 rounded-xl bg-gold-gradient text-[#1A0F0A] text-xs font-track font-bold uppercase tracking-[0.14em] flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>Sign In</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        onOpenAuth?.('signup');
                      }}
                      className="py-2.5 px-3 rounded-xl bg-[#2E1B12] border border-[#D4AF37]/50 text-[#FFD700] text-xs font-track font-bold uppercase tracking-[0.12em] flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>Create Account</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenOrders?.();
                    }}
                    className="w-full py-2.5 px-3 rounded-xl bg-[#1A0F0A]/80 border border-[#D4AF37]/35 text-xs font-bold text-[#FFF3C4] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Package className="w-4 h-4 text-[#FFD700]" />
                    <span>Saved Orders ({ordersCount})</span>
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
