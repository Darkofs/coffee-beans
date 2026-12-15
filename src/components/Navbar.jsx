import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Package, ShoppingBag, Snowflake, X } from 'lucide-react';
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
  onOpenCart,
  onOpenOrders,
  onScrollTo,
  snowEnabled,
  onToggleSnow,
}) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-4">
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
        <nav className="hidden md:flex items-center gap-7 lg:gap-10 xl:gap-12" aria-label="Primary Navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => handleLinkClick(e, link.href)}
              className="relative font-track text-xs lg:text-[13px] font-bold uppercase tracking-[0.2em] text-white hover:text-[#FFF3C4] transition-colors py-1 group"
            >
              {link.label}
              <span className="absolute left-0 -bottom-0.5 h-[1.5px] w-0 bg-gradient-to-r from-[#D4AF37] to-[#F3E5AB] transition-all duration-300 group-hover:w-full" />
            </a>
          ))}
        </nav>

        {/* Right: Snow Toggle, Orders shortcut, Full-Page Bag trigger & mobile menu */}
        <div className="flex items-center gap-2.5 sm:gap-3">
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

          {ordersCount > 0 && (
            <button
              type="button"
              onClick={onOpenOrders}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 sm:py-2.5 rounded-full glass-mocha border-[#D4AF37]/35 hover:border-[#D4AF37] text-[#FFF3C4] transition-all cursor-pointer"
              aria-label={`View ${ordersCount} saved purchases`}
            >
              <Package className="w-4 h-4 text-[#D4AF37]" />
              <span className="font-track text-xs font-bold uppercase tracking-[0.16em]">
                Orders
              </span>
              <span className="px-1.5 py-0.5 rounded-full bg-[#1A0F0A] border border-[#D4AF37]/40 text-[11px] font-bold text-[#FFD700]">
                {ordersCount}
              </span>
            </button>
          )}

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
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full glass-mocha text-[#F3E5AB] cursor-pointer"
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
            className="md:hidden mx-4 mt-3 rounded-2xl glass-mocha p-5 shadow-2xl space-y-3"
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

            <div className="pt-2.5 border-t border-[#D4AF37]/20">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenOrders?.();
                }}
                className="w-full py-2.5 px-3 rounded-xl bg-[#1A0F0A]/80 border border-[#D4AF37]/35 text-xs font-bold text-[#FFF3C4] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Package className="w-4 h-4 text-[#FFD700]" />
                <span>Saved Purchases ({ordersCount})</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
