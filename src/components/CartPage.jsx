import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  CreditCard,
  HardDrive,
  LogIn,
  LogOut,
  MapPin,
  Minus,
  Package,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Snowflake,
  Sparkles,
  Trash2,
  Truck,
  User,
  UserPlus,
} from 'lucide-react';
import BrandMark from './BrandMark';
import CremaScrollBar from './CremaScrollBar';
import MagneticButton from './MagneticButton';

const FREE_SHIPPING_THRESHOLD = 1500;

const PAYMENT_LABELS = {
  upi: 'UPI / GPay',
  card: 'Card',
  cod: 'Pay on Delivery',
};

function formatOrderDate(iso) {
  try {
    return new Date(iso).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso || '';
  }
}

export default function CartPage({
  initialTab = 'bag',
  onTabChange,
  items,
  orders = [],
  currentUser,
  onBack,
  onShopNow,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onReorder,
  onCheckout,
  onOpenAuth,
  onSignOut,
  snowEnabled,
  onToggleSnow,
}) {
  const [showAllDeviceOrders, setShowAllDeviceOrders] = useState(false);
  const activeTab = initialTab;

  useEffect(() => {
    const prevTitle = document.title;
    document.title =
      activeTab === 'orders'
        ? 'Purchase History — Coffee Beans By Millennium'
        : 'Your Roast Bag — Coffee Beans By Millennium';
    return () => {
      document.title = prevTitle;
    };
  }, [activeTab]);

  const switchTab = (tab) => {
    onTabChange?.(tab);
  };

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalQty = items.reduce((sum, item) => sum + item.qty, 0);
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shippingCost = items.length === 0 || remainingForFreeShipping === 0 ? 0 : 95;
  const grandTotal = subtotal + shippingCost;
  const progressPct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  // Filter purchases for signed-in user (with option to view all orders on this device)
  const userOrders = currentUser
    ? orders.filter((o) => {
        const matchKey = o.userKey && currentUser.key && o.userKey === currentUser.key;
        const matchEmail =
          o.email &&
          currentUser.email &&
          o.email.trim().toLowerCase() === currentUser.email.trim().toLowerCase();
        return matchKey || matchEmail;
      })
    : orders;

  const displayedOrders =
    currentUser && !showAllDeviceOrders && userOrders.length > 0 ? userOrders : orders;

  const totalOrdersCount = displayedOrders.length;
  const totalPurchasedPacks = displayedOrders.reduce(
    (sum, o) => sum + (o.items || []).reduce((s, i) => s + (i.qty || 1), 0),
    0
  );
  const totalPurchasedAmount = displayedOrders.reduce((sum, o) => sum + (o.total || 0), 0);

  return (
    <div className="min-h-screen bg-[#1A0F0A] text-[#F5EFE6] flex flex-col">
      <CremaScrollBar />

      {/* Top Sticky Bar with Back to Store, Account & Sign Out */}
      <header className="sticky top-[3px] z-50 glass-espresso py-3 px-4 sm:px-6 lg:px-10">
        <div className="max-w-[1520px] mx-auto flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Coffee Beans By Millennium"
            className="group cursor-pointer text-left shrink-0"
          >
            <BrandMark variant="navbar" />
          </button>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onToggleSnow}
              title={snowEnabled ? 'Turn Christmas Snow Off' : 'Turn Christmas Snow On'}
              aria-label={snowEnabled ? 'Turn Christmas snow effect off' : 'Turn Christmas snow effect on'}
              aria-pressed={snowEnabled}
              className={`inline-flex items-center justify-center w-10 h-10 rounded-full border transition-all duration-300 cursor-pointer ${
                snowEnabled
                  ? 'glass-mocha border-[#D4AF37]/60 text-[#F3E5AB] shadow-[0_0_16px_rgba(212,175,55,0.28)]'
                  : 'bg-[#1A0F0A]/70 border-[#D4AF37]/20 text-[#F5EFE6]/50 hover:text-[#F3E5AB] hover:border-[#D4AF37]/45'
              }`}
            >
              <Snowflake className={`w-4 h-4 ${snowEnabled ? 'text-[#D4AF37]' : ''}`} />
            </button>

            {currentUser ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full glass-mocha border-[#D4AF37]/45 text-xs font-bold text-[#FFF3C4] hover:border-[#D4AF37] cursor-pointer"
                >
                  <span className="w-6 h-6 rounded-full bg-gold-gradient text-[#1A0F0A] flex items-center justify-center font-serif italic font-bold text-sm shrink-0">
                    {(currentUser.name || 'C').charAt(0).toUpperCase()}
                  </span>
                  <span className="hidden sm:inline max-w-[120px] truncate">
                    {currentUser.name.split(' ')[0]}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full border border-red-400/35 bg-red-500/10 text-red-200 hover:bg-red-500/20 text-xs font-track font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer"
                  title="Sign Out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenAuth?.('signin')}
                  className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2.5 rounded-full glass-mocha border-[#D4AF37]/45 text-[#FFF3C4] hover:border-[#D4AF37] font-track text-xs font-bold uppercase tracking-[0.14em] cursor-pointer"
                >
                  <LogIn className="w-4 h-4 text-[#FFD700]" />
                  <span className="hidden sm:inline">Sign In</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth?.('signup')}
                  className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-[#2E1B12]/90 border border-[#D4AF37]/55 text-[#FFD700] hover:border-[#FFD700] font-track text-xs font-bold uppercase tracking-[0.14em] cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Create Account</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-full bg-gold-gradient text-[#1A0F0A] font-bold text-xs sm:text-sm uppercase tracking-[0.14em] shadow-[0_8px_24px_rgba(212,175,55,0.3)] hover:shadow-[0_12px_32px_rgba(212,175,55,0.5)] transition-shadow cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden xs:inline sm:inline">Back to Store</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Full-Page Cart & Purchases Workspace */}
      <main className="flex-1 py-8 sm:py-12 px-4 sm:px-6 lg:px-10">
        <div className="max-w-[1520px] mx-auto space-y-7">
          {/* Editorial Header + Account Memory Banner + Big Tabs */}
          <div className="glass-mocha rounded-3xl p-6 sm:p-9 space-y-6 relative overflow-hidden">
            <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-[#D4AF37]/10 blur-3xl pointer-events-none" />

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 relative z-10">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-track font-bold uppercase tracking-[0.26em] text-[#FFD700]">
                  <ShoppingBag className="w-4 h-4" />
                  <span>Coffee Beans • By Millennium</span>
                </div>
                <h1 className="mt-2 font-serif italic font-bold text-4xl sm:text-5xl lg:text-6xl text-white leading-tight">
                  {activeTab === 'bag' ? (
                    <>
                      Your Roast <span className="text-gold-gradient">Shopping Bag</span>
                    </>
                  ) : (
                    <>
                      Saved <span className="text-gold-gradient">Purchase History</span>
                    </>
                  )}
                </h1>
              </div>

              {/* Big Tab Switcher */}
              <div className="inline-flex flex-wrap gap-2.5 p-1.5 rounded-2xl bg-[#1A0F0A]/75 border border-[#D4AF37]/30 self-start lg:self-auto">
                <button
                  type="button"
                  onClick={() => switchTab('bag')}
                  className={`px-5 py-3 rounded-xl text-xs sm:text-sm font-track font-bold uppercase tracking-[0.16em] flex items-center gap-2 transition-all cursor-pointer ${
                    activeTab === 'bag'
                      ? 'bg-gold-gradient text-[#1A0F0A] shadow-[0_6px_20px_rgba(212,175,55,0.35)]'
                      : 'text-[#F5EFE6] hover:text-[#FFF3C4]'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Shopping Bag</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-sans font-bold ${
                      activeTab === 'bag'
                        ? 'bg-[#1A0F0A] text-[#FFD700]'
                        : 'bg-[#2E1B12] text-[#FFF3C4]'
                    }`}
                  >
                    {totalQty}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => switchTab('orders')}
                  className={`px-5 py-3 rounded-xl text-xs sm:text-sm font-track font-bold uppercase tracking-[0.16em] flex items-center gap-2 transition-all cursor-pointer ${
                    activeTab === 'orders'
                      ? 'bg-gold-gradient text-[#1A0F0A] shadow-[0_6px_20px_rgba(212,175,55,0.35)]'
                      : 'text-[#F5EFE6] hover:text-[#FFF3C4]'
                  }`}
                >
                  <Package className="w-4 h-4" />
                  <span>My Purchases</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-sans font-bold ${
                      activeTab === 'orders'
                        ? 'bg-[#1A0F0A] text-[#FFD700]'
                        : 'bg-[#2E1B12] text-[#FFF3C4]'
                    }`}
                  >
                    {orders.length}
                  </span>
                </button>
              </div>
            </div>

            {/* Signed-in / Local Device Memory Strip */}
            <div className="relative z-10 p-4 rounded-2xl bg-[#1A0F0A]/75 border border-[#D4AF37]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start sm:items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#2E1B12] border border-[#D4AF37]/35 flex items-center justify-center text-[#FFD700] shrink-0">
                  {currentUser ? <User className="w-4 h-4" /> : <HardDrive className="w-4 h-4" />}
                </div>
                <div className="text-xs sm:text-sm">
                  {currentUser ? (
                    <>
                      <span className="font-bold text-white">
                        Signed in as {currentUser.name}
                      </span>{' '}
                      {currentUser.email && (
                        <span className="text-[#FFF3C4]">({currentUser.email})</span>
                      )}
                      <span className="block sm:inline sm:ml-2 text-[#F5EFE6]/85">
                        • Bag, delivery info &amp; purchases automatically remembered on this device.
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="font-bold text-white">Local Device Memory Active:</span>{' '}
                      <span className="text-[#F5EFE6]">
                        Your bag and all completed orders are remembered on this device. Sign in to
                        save your profile &amp; auto-fill checkout.
                      </span>
                    </>
                  )}
                </div>
              </div>

              {currentUser ? (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={onOpenAuth}
                    className="px-3.5 py-2 rounded-full bg-[#2E1B12] border border-[#D4AF37]/40 text-xs font-bold text-[#FFF3C4] hover:border-[#D4AF37] cursor-pointer"
                  >
                    Account
                  </button>
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="px-3.5 py-2 rounded-full bg-red-500/15 border border-red-400/40 text-xs font-bold text-red-200 hover:bg-red-500/25 cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => onOpenAuth?.('signin')}
                    className="px-4 py-2 rounded-full bg-[#2E1B12] border border-[#D4AF37]/50 text-xs font-track font-bold uppercase tracking-[0.14em] text-[#FFF3C4] hover:border-[#D4AF37] cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <LogIn className="w-3.5 h-3.5 text-[#FFD700]" />
                    <span>Sign In</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenAuth?.('signup')}
                    className="px-4 py-2 rounded-full bg-gold-gradient text-[#1A0F0A] text-xs font-track font-bold uppercase tracking-[0.14em] cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Create Account</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* TAB 1: FULL-PAGE SHOPPING BAG */}
          {activeTab === 'bag' ? (
            items.length === 0 ? (
              <div className="glass-mocha rounded-3xl p-10 sm:p-16 text-center space-y-6">
                <div className="w-20 h-20 mx-auto rounded-full bg-[#1A0F0A] border border-[#D4AF37]/40 flex items-center justify-center text-[#FFD700] shadow-[0_0_32px_rgba(212,175,55,0.2)]">
                  <ShoppingBag className="w-9 h-9" />
                </div>
                <div className="space-y-2 max-w-md mx-auto">
                  <h2 className="font-serif italic font-bold text-3xl sm:text-4xl text-white">
                    Your Roast Bag Is Empty
                  </h2>
                  <p className="text-sm sm:text-base text-[#F5EFE6] leading-relaxed">
                    Explore Millennium Royal Coffee Beans or Millennium Parchment Coffee Powder to
                    start your fresh micro-batch order.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
                  <MagneticButton
                    variant="gold"
                    onClick={onShopNow}
                    className="px-8 py-4 text-xs sm:text-sm uppercase tracking-[0.2em]"
                  >
                    <span>Shop Coffee Beans &amp; Powder</span>
                    <ArrowRight className="w-4 h-4" />
                  </MagneticButton>
                  {orders.length > 0 && (
                    <button
                      type="button"
                      onClick={() => switchTab('orders')}
                      className="px-7 py-4 rounded-full bg-[#1A0F0A]/80 border border-[#D4AF37]/45 text-xs sm:text-sm font-track font-bold uppercase tracking-[0.18em] text-[#FFF3C4] hover:border-[#D4AF37] cursor-pointer inline-flex items-center gap-2"
                    >
                      <Package className="w-4 h-4 text-[#FFD700]" />
                      <span>View {orders.length} Past Purchase{orders.length === 1 ? '' : 's'}</span>
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-start">
                {/* Left Column: Shipping Bar + Spacious Item Cards */}
                <div className="lg:col-span-8 space-y-5">
                  {/* Free Shipping Progress Banner */}
                  <div className="glass-mocha rounded-2xl p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm sm:text-base font-medium mb-3">
                      {remainingForFreeShipping > 0 ? (
                        <span className="text-white">
                          Add{' '}
                          <strong className="text-[#FFD700] font-bold">
                            ₹{remainingForFreeShipping.toLocaleString('en-IN')}
                          </strong>{' '}
                          more for complimentary Pan-India express delivery
                        </span>
                      ) : (
                        <span className="text-[#FFF3C4] font-bold flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-[#FFD700]" />
                          Complimentary Estate Express Delivery Unlocked
                        </span>
                      )}
                      <span className="font-track text-xs font-bold uppercase tracking-[0.16em] text-[#FFD700]">
                        {Math.round(progressPct)}%
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#1A0F0A] overflow-hidden">
                      <div
                        className="h-full bg-gold-gradient transition-all duration-500 rounded-full"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Items Header */}
                  <div className="flex items-center justify-between px-1">
                    <span className="font-track text-xs font-bold uppercase tracking-[0.22em] text-[#FFD700]">
                      Selected Roasts ({totalQty} {totalQty === 1 ? 'Pack' : 'Packs'})
                    </span>
                    <button
                      type="button"
                      onClick={onClearCart}
                      className="text-xs font-semibold text-[#F5EFE6]/75 hover:text-red-300 transition-colors cursor-pointer"
                    >
                      Clear Bag
                    </button>
                  </div>

                  {/* Big Item Cards */}
                  <div className="space-y-4">
                    {items.map((item) => (
                      <motion.div
                        layout
                        key={item.key}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-5 sm:p-6 rounded-3xl glass-mocha flex flex-col sm:flex-row gap-5 items-start sm:items-center"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full sm:w-28 md:w-32 h-44 sm:h-28 md:h-32 rounded-2xl object-cover border border-[#D4AF37]/30 shrink-0"
                        />

                        <div className="flex-1 min-w-0 w-full space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <h3 className="font-serif italic font-bold text-2xl sm:text-3xl text-white leading-tight">
                                {item.name}
                              </h3>
                              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                                <span className="px-3 py-1 rounded-full bg-[#1A0F0A]/85 border border-[#D4AF37]/40 text-xs font-bold text-[#FFD700]">
                                  {item.weight}
                                </span>
                                <span className="px-3 py-1 rounded-full bg-[#1A0F0A]/85 border border-[#D4AF37]/30 text-xs font-semibold text-[#FFF3C4]">
                                  {item.grind}
                                </span>
                                <span className="text-xs font-medium text-[#F5EFE6]/80">
                                  ₹{item.price.toLocaleString('en-IN')} / pack
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.key)}
                              className="w-9 h-9 rounded-full bg-[#1A0F0A]/75 border border-[#D4AF37]/20 flex items-center justify-center text-[#F5EFE6]/75 hover:text-red-400 hover:border-red-400/50 transition-colors cursor-pointer shrink-0"
                              aria-label={`Remove ${item.name}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="pt-2 border-t border-[#D4AF37]/15 flex items-center justify-between gap-4">
                            <div className="inline-flex items-center rounded-full bg-[#1A0F0A]/85 border border-[#D4AF37]/35 p-1">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, item.qty - 1)}
                                className="w-9 h-9 rounded-full flex items-center justify-center text-[#F3E5AB] hover:bg-[#2E1B12] hover:text-white cursor-pointer"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <span className="px-4 text-sm sm:text-base font-bold text-white">
                                {item.qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, item.qty + 1)}
                                className="w-9 h-9 rounded-full flex items-center justify-center text-[#F3E5AB] hover:bg-[#2E1B12] hover:text-white cursor-pointer"
                                aria-label="Increase quantity"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>

                            <div className="text-right">
                              <div className="font-track text-[10px] font-bold uppercase tracking-[0.18em] text-[#F5EFE6]/75">
                                Line Total
                              </div>
                              <div className="font-serif italic font-bold text-2xl sm:text-3xl text-gold-gradient leading-none mt-0.5">
                                ₹{(item.price * item.qty).toLocaleString('en-IN')}
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Right Column: Sticky Order Summary Panel */}
                <aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-5">
                  <div className="glass-mocha rounded-3xl p-6 sm:p-7 space-y-5 shadow-[0_24px_70px_rgba(0,0,0,0.55)]">
                    <div>
                      <span className="font-track text-xs font-bold uppercase tracking-[0.24em] text-[#FFD700]">
                        Order Summary
                      </span>
                      <h2 className="mt-1 font-serif italic font-bold text-3xl text-white">
                        Roast Dispatch
                      </h2>
                    </div>

                    <div className="space-y-3 text-sm sm:text-base border-y border-[#D4AF37]/20 py-4">
                      <div className="flex justify-between text-[#F5EFE6]">
                        <span>Items ({totalQty})</span>
                        <span className="font-bold text-white">
                          ₹{subtotal.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="flex justify-between text-[#F5EFE6]">
                        <span>Estate Express Delivery</span>
                        <span className="font-bold text-[#FFF3C4]">
                          {shippingCost === 0 ? 'Complimentary' : `₹${shippingCost}`}
                        </span>
                      </div>
                      <div className="flex justify-between items-baseline pt-2 border-t border-[#D4AF37]/15">
                        <span className="font-track text-xs font-bold uppercase tracking-[0.2em] text-[#FFD700]">
                          Total Payable
                        </span>
                        <span className="font-serif italic font-bold text-3xl sm:text-4xl text-gold-gradient">
                          ₹{grandTotal.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <MagneticButton
                        variant="gold"
                        wiggle
                        onClick={onCheckout}
                        className="w-full py-4 px-6 text-xs sm:text-sm uppercase tracking-[0.2em]"
                      >
                        <span>Proceed to Checkout</span>
                        <ArrowRight className="w-4 h-4" />
                      </MagneticButton>

                      <button
                        type="button"
                        onClick={onShopNow}
                        className="w-full py-3.5 px-5 rounded-full bg-[#1A0F0A]/75 border border-[#D4AF37]/35 text-xs font-track font-bold uppercase tracking-[0.2em] text-[#FFF3C4] hover:border-[#D4AF37] transition-colors cursor-pointer"
                      >
                        Continue Shopping
                      </button>
                    </div>

                    <div className="pt-2 space-y-2.5 text-xs text-[#F5EFE6]/90">
                      <div className="flex items-center gap-2.5">
                        <Truck className="w-4 h-4 text-[#FFD700] shrink-0" />
                        <span>Freshly roasted &amp; dispatched within 24–48 hours from Munnar</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <ShieldCheck className="w-4 h-4 text-[#FFD700] shrink-0" />
                        <span>100% pure coffee beans &amp; powder — zero added ingredients</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <HardDrive className="w-4 h-4 text-[#FFD700] shrink-0" />
                        <span>Automatically saved in your device memory</span>
                      </div>
                    </div>
                  </div>
                </aside>
              </div>
            )
          ) : (
            /* TAB 2: PURCHASE HISTORY REMEMBERED IN LOCAL DEVICE MEMORY */
            <div className="space-y-6">
              {/* Stats Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="glass-mocha rounded-2xl p-5 sm:p-6">
                  <div className="font-track text-xs font-bold uppercase tracking-[0.2em] text-[#FFD700]">
                    Remembered Orders
                  </div>
                  <div className="mt-1.5 font-serif italic font-bold text-3xl sm:text-4xl text-white">
                    {totalOrdersCount}
                  </div>
                </div>
                <div className="glass-mocha rounded-2xl p-5 sm:p-6">
                  <div className="font-track text-xs font-bold uppercase tracking-[0.2em] text-[#FFD700]">
                    Total Coffee Packs
                  </div>
                  <div className="mt-1.5 font-serif italic font-bold text-3xl sm:text-4xl text-white">
                    {totalPurchasedPacks}
                  </div>
                </div>
                <div className="glass-mocha rounded-2xl p-5 sm:p-6">
                  <div className="font-track text-xs font-bold uppercase tracking-[0.2em] text-[#FFD700]">
                    Total Purchased
                  </div>
                  <div className="mt-1.5 font-serif italic font-bold text-3xl sm:text-4xl text-gold-gradient">
                    ₹{totalPurchasedAmount.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              {currentUser && orders.length > userOrders.length && userOrders.length > 0 && (
                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => setShowAllDeviceOrders((prev) => !prev)}
                    className="px-4 py-2 rounded-full bg-[#2E1B12] border border-[#D4AF37]/35 text-xs font-bold text-[#FFF3C4] hover:border-[#D4AF37] cursor-pointer"
                  >
                    {showAllDeviceOrders
                      ? `Show Only ${currentUser.name.split(' ')[0]}'s Orders (${userOrders.length})`
                      : `Show All Device Purchases (${orders.length})`}
                  </button>
                </div>
              )}

              {displayedOrders.length === 0 ? (
                <div className="glass-mocha rounded-3xl p-10 sm:p-16 text-center space-y-5">
                  <div className="w-20 h-20 mx-auto rounded-full bg-[#1A0F0A] border border-[#D4AF37]/40 flex items-center justify-center text-[#FFD700]">
                    <Package className="w-9 h-9" />
                  </div>
                  <div className="space-y-2 max-w-md mx-auto">
                    <h2 className="font-serif italic font-bold text-3xl sm:text-4xl text-white">
                      No Saved Purchases Yet
                    </h2>
                    <p className="text-sm sm:text-base text-[#F5EFE6] leading-relaxed">
                      Every order you place is automatically remembered right here in your
                      device&apos;s local memory for effortless tracking and one-click reordering.
                    </p>
                  </div>
                  <MagneticButton
                    variant="gold"
                    onClick={onShopNow}
                    className="px-8 py-4 text-xs sm:text-sm uppercase tracking-[0.2em]"
                  >
                    <span>Start Your First Order</span>
                    <ArrowRight className="w-4 h-4" />
                  </MagneticButton>
                </div>
              ) : (
                <div className="space-y-5">
                  {displayedOrders.map((order) => (
                    <article
                      key={order.orderId}
                      className="glass-mocha rounded-3xl p-6 sm:p-7 space-y-5"
                    >
                      {/* Order Header */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#D4AF37]/20">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="font-track text-xs sm:text-sm font-bold uppercase tracking-[0.18em] text-[#FFD700]">
                              Order #{order.orderId}
                            </span>
                            <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-xs font-bold text-emerald-200">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{order.status || 'Confirmed • Micro-Batch Queued'}</span>
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-[#F5EFE6]/85">
                            <span className="inline-flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
                              {formatOrderDate(order.createdAt)}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <CreditCard className="w-3.5 h-3.5 text-[#D4AF37]" />
                              {PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod || 'UPI'}
                            </span>
                            {order.city && (
                              <span className="inline-flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" />
                                {order.customerName} • {order.city}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="text-left sm:text-right">
                          <div className="font-track text-[10px] font-bold uppercase tracking-[0.18em] text-[#F5EFE6]/75">
                            Order Total
                          </div>
                          <div className="font-serif italic font-bold text-3xl text-gold-gradient leading-none mt-0.5">
                            ₹{(order.total || 0).toLocaleString('en-IN')}
                          </div>
                        </div>
                      </div>

                      {/* Purchased Items */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        {(order.items || []).map((item, idx) => (
                          <div
                            key={`${order.orderId}-${item.key || idx}`}
                            className="p-3.5 rounded-2xl bg-[#1A0F0A]/70 border border-[#D4AF37]/20 flex items-center gap-3.5"
                          >
                            {item.image && (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-16 h-16 rounded-xl object-cover border border-[#D4AF37]/25 shrink-0"
                              />
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="font-serif italic font-bold text-xl text-white truncate">
                                {item.name}
                              </div>
                              <div className="text-xs font-bold text-[#FFD700] mt-0.5">
                                {item.qty}× {item.weight} • {item.grind}
                              </div>
                            </div>
                            <div className="font-bold text-sm text-[#FFF3C4] shrink-0">
                              ₹{((item.price || 0) * (item.qty || 1)).toLocaleString('en-IN')}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Reorder Footer */}
                      <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                        <div className="text-xs text-[#F5EFE6]/80">
                          {order.address ? `Ship to: ${order.address}` : 'Saved on this device'}
                          {order.pincode ? ` (${order.pincode})` : ''}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onReorder?.(order.items || []);
                            switchTab('bag');
                          }}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gold-gradient text-[#1A0F0A] font-track text-xs font-bold uppercase tracking-[0.16em] shadow-[0_6px_18px_rgba(212,175,55,0.3)] hover:shadow-[0_8px_24px_rgba(212,175,55,0.5)] transition-shadow cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Order Again</span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
