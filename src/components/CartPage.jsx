import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  Minus,
  Package,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Snowflake,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { getRazorpayConfig, openRazorpayCheckout } from '../utils/razorpay';
import BrandMark from './BrandMark';
import CremaScrollBar from './CremaScrollBar';
import MagneticButton from './MagneticButton';

const FREE_SHIPPING_THRESHOLD = 1500;
const RAZORPAY_BANKS = ['SBI', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak'];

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
  lastShipping,
  onBack,
  onShopNow,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onReorder,
  onOrderComplete,
  onOpenPolicy,
  snowEnabled,
  onToggleSnow,
}) {
  const rzpConfig = getRazorpayConfig();
  const activeTab = initialTab;

  const [formData, setFormData] = useState(() => ({
    fullName: lastShipping?.fullName || '',
    email: lastShipping?.email || '',
    phone: lastShipping?.phone || '',
    address: lastShipping?.address || '',
    city: lastShipping?.city || '',
    pincode: lastShipping?.pincode || '',
  }));

  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [showRazorpayStep, setShowRazorpayStep] = useState(false);
  const [sandboxChannel, setSandboxChannel] = useState('upi');
  const [sandboxUpiId, setSandboxUpiId] = useState('');
  const [sandboxBank, setSandboxBank] = useState(RAZORPAY_BANKS[0]);
  const [pendingReceiptId, setPendingReceiptId] = useState('');
  const [submittedOrder, setSubmittedOrder] = useState(null);

  useEffect(() => {
    const prevTitle = document.title;
    document.title =
      activeTab === 'orders'
        ? 'Past Orders — Coffee Beans By Millennium'
        : 'Bag & Checkout — Coffee Beans By Millennium';
    return () => {
      document.title = prevTitle;
    };
  }, [activeTab]);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalQty = items.reduce((sum, item) => sum + item.qty, 0);
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shippingCost = items.length === 0 || remainingForFreeShipping === 0 ? 0 : 95;
  const grandTotal = subtotal + shippingCost;
  const progressPct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  const switchTab = (tab) => {
    setSubmittedOrder(null);
    setShowRazorpayStep(false);
    setPaymentError('');
    onTabChange?.(tab);
  };

  const finalizeOrder = ({
    orderId,
    paymentId = '',
    razorpayOrderId = '',
    paymentChannel = '',
    paymentStatus = 'Paid via Razorpay',
  }) => {
    const orderRecord = {
      orderId,
      createdAt: new Date().toISOString(),
      customerName: formData.fullName.trim() || 'Connoisseur',
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      address: formData.address.trim(),
      city: formData.city.trim() || 'India',
      pincode: formData.pincode.trim(),
      paymentMethod: 'razorpay',
      paymentChannel,
      paymentId,
      razorpayOrderId,
      paymentStatus,
      items: items.map((item) => ({ ...item })),
      subtotal,
      shipping: shippingCost,
      total: grandTotal,
      status: 'Confirmed • Micro-Batch Queued',
    };
    setSubmittedOrder(orderRecord);
    setShowRazorpayStep(false);
    setIsProcessing(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    onOrderComplete?.(orderRecord);
  };

  const handlePaySubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0) return;
    setPaymentError('');
    const orderId = `CBM-${Math.floor(100000 + Math.random() * 900000)}`;

    if (rzpConfig.isConfigured) {
      setIsProcessing(true);
      const summary = items.map((i) => `${i.qty}x ${i.name} (${i.weight})`).join(', ');
      try {
        await openRazorpayCheckout({
          amountInInr: grandTotal,
          orderReceipt: orderId,
          customer: formData,
          itemsSummary: summary,
          onSuccess: ({ paymentId, razorpayOrderId }) => {
            finalizeOrder({
              orderId,
              paymentId,
              razorpayOrderId,
              paymentChannel: 'Razorpay Checkout',
              paymentStatus: 'Paid via Razorpay',
            });
          },
          onFailure: (message) => {
            setIsProcessing(false);
            setPaymentError(message);
          },
          onDismiss: () => {
            setIsProcessing(false);
          },
        });
      } catch (err) {
        setIsProcessing(false);
        setPaymentError(err?.message || 'Unable to launch Razorpay Checkout. Please try again.');
      }
      return;
    }

    setPendingReceiptId(orderId);
    setShowRazorpayStep(true);
  };

  const handleSandboxAuthorize = () => {
    setIsProcessing(true);
    setPaymentError('');

    const channelName =
      sandboxChannel === 'upi'
        ? sandboxUpiId.trim()
          ? `UPI (${sandboxUpiId.trim()})`
          : 'UPI / GPay'
        : sandboxChannel === 'card'
          ? 'Card'
          : `NetBanking (${sandboxBank})`;

    setTimeout(() => {
      const token = Math.random().toString(36).slice(2, 12).toUpperCase();
      finalizeOrder({
        orderId: pendingReceiptId || `CBM-${Math.floor(100000 + Math.random() * 900000)}`,
        paymentId: `pay_test_${token}`,
        paymentChannel: channelName,
        paymentStatus: 'Paid via Razorpay (Test Mode)',
      });
    }, 850);
  };

  return (
    <div className="min-h-[100dvh] bg-[#1A0F0A] text-[#F5EFE6] flex flex-col">
      <CremaScrollBar />

      {/* Compact Sticky Header */}
      <header className="sticky top-[3px] z-50 glass-espresso py-2.5 px-3 sm:px-6">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Coffee Beans By Millennium"
            className="group cursor-pointer text-left shrink-0"
          >
            <BrandMark variant="navbar" />
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleSnow}
              title={snowEnabled ? 'Turn Christmas Snow Off' : 'Turn Christmas Snow On'}
              aria-label={snowEnabled ? 'Turn Christmas snow effect off' : 'Turn Christmas snow effect on'}
              aria-pressed={snowEnabled}
              className={`inline-flex items-center justify-center w-9 h-9 rounded-full border transition-all duration-300 cursor-pointer ${
                snowEnabled
                  ? 'glass-mocha border-[#D4AF37]/60 text-[#F3E5AB]'
                  : 'bg-[#1A0F0A]/70 border-[#D4AF37]/20 text-[#F5EFE6]/50'
              }`}
            >
              <Snowflake className={`w-4 h-4 ${snowEnabled ? 'text-[#D4AF37]' : ''}`} />
            </button>

            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-5 py-2 rounded-full bg-gold-gradient text-[#1A0F0A] font-bold text-xs uppercase tracking-[0.12em] shadow-[0_6px_18px_rgba(212,175,55,0.28)] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              <span>Store</span>
            </button>
          </div>
        </div>
      </header>

      {/* Single Compact, Organized Bag & Payment Section */}
      <main className="flex-1 py-5 sm:py-8 px-3 sm:px-6 pb-14">
        <div className="max-w-5xl mx-auto">
          <section className="glass-mocha rounded-3xl p-4 sm:p-6 lg:p-7 space-y-5 shadow-[0_20px_60px_rgba(0,0,0,0.55)]">
            {/* Compact Top Title & Tab Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#D4AF37]/20">
              <div>
                <h1 className="font-serif italic font-bold text-2xl sm:text-3xl text-white leading-tight">
                  {activeTab === 'orders' ? (
                    <>
                      Saved <span className="text-gold-gradient">Orders</span>
                    </>
                  ) : (
                    <>
                      Bag &amp; <span className="text-gold-gradient">Razorpay Checkout</span>
                    </>
                  )}
                </h1>
                <p className="text-xs text-[#F5EFE6]/80 mt-0.5">
                  Automatically remembered on this device • 100% pure coffee beans &amp; powder
                </p>
              </div>

              <div className="grid grid-cols-2 sm:inline-flex gap-1.5 p-1 rounded-xl bg-[#1A0F0A]/80 border border-[#D4AF37]/25 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => switchTab('bag')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-track font-bold uppercase tracking-[0.12em] flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    activeTab === 'bag'
                      ? 'bg-gold-gradient text-[#1A0F0A]'
                      : 'text-[#F5EFE6] hover:text-[#FFF3C4]'
                  }`}
                >
                  <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                  <span>Bag ({totalQty})</span>
                </button>
                <button
                  type="button"
                  onClick={() => switchTab('orders')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-track font-bold uppercase tracking-[0.12em] flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    activeTab === 'orders'
                      ? 'bg-gold-gradient text-[#1A0F0A]'
                      : 'text-[#F5EFE6] hover:text-[#FFF3C4]'
                  }`}
                >
                  <Package className="w-3.5 h-3.5 shrink-0" />
                  <span>Orders ({orders.length})</span>
                </button>
              </div>
            </div>

            {/* ORDER CONFIRMED RECEIPT */}
            {submittedOrder ? (
              <div className="py-6 sm:py-8 text-center space-y-4 max-w-lg mx-auto">
                <div className="w-14 h-14 mx-auto rounded-full bg-[#1A0F0A] border border-[#D4AF37] flex items-center justify-center text-[#FFD700]">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <span className="font-track text-[11px] font-bold uppercase tracking-[0.24em] text-[#FFD700] block">
                  {submittedOrder.paymentStatus}
                </span>
                <h2 className="font-serif italic font-bold text-3xl text-white">
                  Thank You, <span className="text-gold-gradient">{submittedOrder.customerName}</span>
                </h2>
                <p className="text-sm text-[#F5EFE6] leading-relaxed">
                  Order <strong className="text-white">{submittedOrder.orderId}</strong> for{' '}
                  <strong className="text-[#FFF3C4]">
                    ₹{submittedOrder.total.toLocaleString('en-IN')}
                  </strong>{' '}
                  is confirmed and saved to your device order history.
                </p>
                {submittedOrder.paymentId && (
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1A0F0A]/85 border border-[#D4AF37]/35 text-xs font-mono text-[#FFF3C4] break-all">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Razorpay ID: {submittedOrder.paymentId}</span>
                  </div>
                )}
                <div className="pt-2 flex flex-col sm:flex-row justify-center gap-2.5">
                  <MagneticButton
                    variant="gold"
                    onClick={() => switchTab('orders')}
                    className="w-full sm:w-auto px-6 py-3 text-xs uppercase tracking-[0.16em]"
                  >
                    <Package className="w-4 h-4" />
                    <span>View Saved Orders</span>
                  </MagneticButton>
                  <button
                    type="button"
                    onClick={onBack}
                    className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#1A0F0A]/80 border border-[#D4AF37]/35 text-xs font-track font-bold uppercase tracking-[0.16em] text-[#FFF3C4] cursor-pointer"
                  >
                    Back to Store
                  </button>
                </div>
              </div>
            ) : activeTab === 'orders' ? (
              /* COMPACT PAST ORDERS TAB */
              orders.length === 0 ? (
                <div className="py-10 text-center space-y-4">
                  <div className="w-14 h-14 mx-auto rounded-full bg-[#1A0F0A] border border-[#D4AF37]/35 flex items-center justify-center text-[#FFD700]">
                    <Package className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="font-serif italic font-bold text-2xl text-white">
                      No Saved Orders Yet
                    </h2>
                    <p className="text-xs sm:text-sm text-[#F5EFE6]/85 max-w-sm mx-auto">
                      Completed purchases are automatically remembered here on your device.
                    </p>
                  </div>
                  <MagneticButton
                    variant="gold"
                    onClick={onShopNow}
                    className="px-6 py-3 text-xs uppercase tracking-[0.16em]"
                  >
                    <span>Shop Coffee</span>
                    <ArrowRight className="w-4 h-4" />
                  </MagneticButton>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {orders.map((order) => (
                    <article
                      key={order.orderId}
                      className="p-4 rounded-2xl bg-[#1A0F0A]/75 border border-[#D4AF37]/25 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#D4AF37]/15">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-track text-xs font-bold uppercase tracking-[0.14em] text-[#FFD700]">
                              #{order.orderId}
                            </span>
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-[11px] font-bold text-emerald-200">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>{order.paymentStatus || 'Confirmed'}</span>
                            </span>
                            {order.paymentId && (
                              <span className="text-[11px] font-mono text-[#FFF3C4]/85">
                                {order.paymentId}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-3 text-xs text-[#F5EFE6]/80">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-[#D4AF37]" />
                              {formatOrderDate(order.createdAt)}
                            </span>
                            {order.city && (
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-[#D4AF37]" />
                                {order.customerName} • {order.city}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="font-serif italic font-bold text-2xl text-gold-gradient">
                          ₹{(order.total || 0).toLocaleString('en-IN')}
                        </div>
                      </div>

                      <div className="space-y-2">
                        {(order.items || []).map((item, idx) => (
                          <div
                            key={`${order.orderId}-${item.key || idx}`}
                            className="flex items-center justify-between gap-3 text-xs sm:text-sm"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              {item.image && (
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="w-10 h-10 rounded-lg object-cover border border-[#D4AF37]/25 shrink-0"
                                />
                              )}
                              <div className="min-w-0">
                                <div className="font-bold text-white truncate">{item.name}</div>
                                <div className="text-[11px] text-[#FFD700]">
                                  {item.qty}× {item.weight} • {item.grind}
                                </div>
                              </div>
                            </div>
                            <span className="font-bold text-[#FFF3C4] shrink-0">
                              ₹{((item.price || 0) * (item.qty || 1)).toLocaleString('en-IN')}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="pt-2 border-t border-[#D4AF37]/15 flex items-center justify-between gap-2">
                        <span className="text-[11px] text-[#F5EFE6]/75 truncate">
                          {order.paymentChannel ? `Razorpay • ${order.paymentChannel}` : 'Razorpay'}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            onReorder?.(order.items || []);
                            switchTab('bag');
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gold-gradient text-[#1A0F0A] font-track text-[11px] font-bold uppercase tracking-[0.14em] cursor-pointer shrink-0"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Order Again</span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )
            ) : items.length === 0 ? (
              /* EMPTY BAG */
              <div className="py-10 text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-[#1A0F0A] border border-[#D4AF37]/35 flex items-center justify-center text-[#FFD700]">
                  <ShoppingBag className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h2 className="font-serif italic font-bold text-2xl sm:text-3xl text-white">
                    Your Bag Is Empty
                  </h2>
                  <p className="text-xs sm:text-sm text-[#F5EFE6]/85 max-w-sm mx-auto">
                    Add Millennium Royal Coffee Beans or Millennium Parchment Coffee Powder to check
                    out with Razorpay.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2.5 pt-1">
                  <MagneticButton
                    variant="gold"
                    onClick={onShopNow}
                    className="px-6 py-3 text-xs uppercase tracking-[0.16em]"
                  >
                    <span>Shop Coffee</span>
                    <ArrowRight className="w-4 h-4" />
                  </MagneticButton>
                  {orders.length > 0 && (
                    <button
                      type="button"
                      onClick={() => switchTab('orders')}
                      className="px-5 py-3 rounded-full bg-[#1A0F0A]/80 border border-[#D4AF37]/40 text-xs font-track font-bold uppercase tracking-[0.14em] text-[#FFF3C4] cursor-pointer"
                    >
                      Past Orders ({orders.length})
                    </button>
                  )}
                </div>
              </div>
            ) : (
              /* UNIFIED SINGLE-SECTION CART + DELIVERY + RAZORPAY PAYMENT */
              <form
                onSubmit={handlePaySubmit}
                className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start"
              >
                {/* Left Column: Compact Items List + Delivery Form */}
                <div className="lg:col-span-7 space-y-5">
                  {/* Slim Free Shipping Bar */}
                  <div className="p-3.5 rounded-2xl bg-[#1A0F0A]/75 border border-[#D4AF37]/20 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs font-medium">
                      {remainingForFreeShipping > 0 ? (
                        <span className="text-white">
                          Add{' '}
                          <strong className="text-[#FFD700]">
                            ₹{remainingForFreeShipping.toLocaleString('en-IN')}
                          </strong>{' '}
                          more for free express shipping
                        </span>
                      ) : (
                        <span className="text-[#FFF3C4] font-bold flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-[#FFD700]" />
                          Free Express Shipping Unlocked
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={onClearCart}
                        className="text-[11px] text-[#F5EFE6]/70 hover:text-red-300 cursor-pointer shrink-0"
                      >
                        Clear
                      </button>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#2E1B12] overflow-hidden">
                      <div
                        className="h-full bg-gold-gradient rounded-full transition-all duration-500"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Compact Bag Items */}
                  <div className="space-y-2.5">
                    <div className="font-track text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFD700]">
                      1. Your Items ({totalQty})
                    </div>
                    {items.map((item) => (
                      <div
                        key={item.key}
                        className="p-3 sm:p-3.5 rounded-2xl bg-[#1A0F0A]/75 border border-[#D4AF37]/25 flex items-center gap-3"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-16 h-16 rounded-xl object-cover border border-[#D4AF37]/25 shrink-0"
                        />

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h2 className="font-serif italic font-bold text-lg sm:text-xl text-white truncate leading-tight">
                                {item.name}
                              </h2>
                              <p className="text-[11px] font-semibold text-[#FFD700] truncate">
                                {item.weight} • {item.grind}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.key)}
                              className="text-[#F5EFE6]/60 hover:text-red-400 p-1 cursor-pointer shrink-0"
                              aria-label={`Remove ${item.name}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="mt-2 flex items-center justify-between gap-2">
                            <div className="inline-flex items-center rounded-full bg-[#24150E] border border-[#D4AF37]/30">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, item.qty - 1)}
                                className="w-7 h-7 flex items-center justify-center text-[#F3E5AB] hover:text-white cursor-pointer"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="px-2.5 text-xs font-bold text-white">
                                {item.qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, item.qty + 1)}
                                className="w-7 h-7 flex items-center justify-center text-[#F3E5AB] hover:text-white cursor-pointer"
                                aria-label="Increase quantity"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            <span className="font-serif italic font-bold text-xl text-[#FFF3C4]">
                              ₹{(item.price * item.qty).toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Compact Delivery Details */}
                  <div className="space-y-2.5">
                    <div className="font-track text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFD700]">
                      2. Delivery Address
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        required
                        type="text"
                        autoComplete="name"
                        placeholder="Full Name"
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0F0A]/80 border border-[#D4AF37]/25 text-sm text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#D4AF37]"
                      />
                      <input
                        required
                        type="tel"
                        autoComplete="tel"
                        placeholder="Mobile (+91)"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0F0A]/80 border border-[#D4AF37]/25 text-sm text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#D4AF37]"
                      />
                      <input
                        required
                        type="email"
                        autoComplete="email"
                        placeholder="Email Address"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0F0A]/80 border border-[#D4AF37]/25 text-sm text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#D4AF37]"
                      />
                      <input
                        required
                        type="text"
                        inputMode="numeric"
                        autoComplete="postal-code"
                        placeholder="PIN Code (e.g. 685565)"
                        value={formData.pincode}
                        onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#1A0F0A]/80 border border-[#D4AF37]/25 text-sm text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#D4AF37]"
                      />
                      <input
                        required
                        type="text"
                        autoComplete="street-address"
                        placeholder="House / Street Address & Landmark"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        className="sm:col-span-2 w-full px-3.5 py-2.5 rounded-xl bg-[#1A0F0A]/80 border border-[#D4AF37]/25 text-sm text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#D4AF37]"
                      />
                      <input
                        required
                        type="text"
                        autoComplete="address-level2"
                        placeholder="City & State"
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        className="sm:col-span-2 w-full px-3.5 py-2.5 rounded-xl bg-[#1A0F0A]/80 border border-[#D4AF37]/25 text-sm text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                  </div>
                </div>

                {/* Right Column: Compact Summary & Inline Razorpay Payment */}
                <div className="lg:col-span-5 lg:sticky lg:top-24 p-4 sm:p-5 rounded-2xl bg-[#1A0F0A]/80 border border-[#D4AF37]/30 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-track text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFD700]">
                      3. Payment Summary
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#FFF3C4]">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#3395FF]" />
                      <span>Razorpay</span>
                    </span>
                  </div>

                  {/* Compact Price Breakdown */}
                  <div className="space-y-2 text-xs sm:text-sm pb-3 border-b border-[#D4AF37]/20">
                    <div className="flex justify-between text-[#F5EFE6]">
                      <span>Subtotal ({totalQty} {totalQty === 1 ? 'pack' : 'packs'})</span>
                      <span className="font-bold text-white">
                        ₹{subtotal.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#F5EFE6]">
                      <span>Express Delivery</span>
                      <span className="font-bold text-[#FFF3C4]">
                        {shippingCost === 0 ? 'FREE' : `₹${shippingCost}`}
                      </span>
                    </div>
                    <div className="flex justify-between items-baseline pt-2 border-t border-[#D4AF37]/15">
                      <span className="font-track text-xs font-bold uppercase tracking-[0.16em] text-[#FFD700]">
                        Total Payable
                      </span>
                      <span className="font-serif italic font-bold text-3xl text-gold-gradient">
                        ₹{grandTotal.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  {/* Razorpay Badge or Inline Test Selector */}
                  {!showRazorpayStep ? (
                    <div className="p-3.5 rounded-xl bg-[#24150E]/90 border border-[#D4AF37]/30 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-[#0C2451] border border-[#3395FF]/50 flex items-center justify-center text-[#66B2FF] font-extrabold text-sm shrink-0">
                        R
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-bold text-white">
                          Razorpay Online Payment
                        </div>
                        <div className="text-[11px] text-[#F5EFE6]/80">
                          UPI, GPay, PhonePe, Cards &amp; NetBanking
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-xl bg-[#24150E] border border-[#3395FF]/45 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-white flex items-center gap-1.5">
                          <span className="w-5 h-5 rounded bg-[#0C2451] text-[#66B2FF] inline-flex items-center justify-center text-[10px] font-extrabold">
                            R
                          </span>
                          Razorpay Test Mode
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowRazorpayStep(false)}
                          className="text-[11px] text-[#F5EFE6]/75 hover:text-white cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>

                      <div className="grid grid-cols-3 gap-1.5">
                        {[
                          { id: 'upi', label: 'UPI', icon: Smartphone },
                          { id: 'card', label: 'Card', icon: CreditCard },
                          { id: 'netbanking', label: 'Bank', icon: Building2 },
                        ].map((ch) => {
                          const Icon = ch.icon;
                          const active = sandboxChannel === ch.id;
                          return (
                            <button
                              key={ch.id}
                              type="button"
                              onClick={() => setSandboxChannel(ch.id)}
                              className={`py-2 px-2 rounded-lg border text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer ${
                                active
                                  ? 'bg-[#0C2451]/70 border-[#3395FF] text-white'
                                  : 'bg-[#1A0F0A] border-[#D4AF37]/20 text-[#F5EFE6]'
                              }`}
                            >
                              <Icon className="w-3.5 h-3.5" />
                              <span>{ch.label}</span>
                            </button>
                          );
                        })}
                      </div>

                      {sandboxChannel === 'upi' && (
                        <div className="space-y-2">
                          <div className="flex flex-wrap gap-1.5">
                            {['GPay', 'PhonePe', 'Paytm'].map((app) => (
                              <button
                                key={app}
                                type="button"
                                onClick={() => setSandboxUpiId(`${app.toLowerCase()}@okaxis`)}
                                className="px-2.5 py-1 rounded-md bg-[#1A0F0A] border border-[#D4AF37]/25 text-[11px] font-semibold text-[#FFF3C4] cursor-pointer"
                              >
                                {app}
                              </button>
                            ))}
                          </div>
                          <input
                            type="text"
                            placeholder="UPI ID (e.g. name@okaxis)"
                            value={sandboxUpiId}
                            onChange={(e) => setSandboxUpiId(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg bg-[#1A0F0A] border border-[#D4AF37]/25 text-xs text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#3395FF]"
                          />
                        </div>
                      )}

                      {sandboxChannel === 'card' && (
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            defaultValue="4111 •••• •••• 1111"
                            className="col-span-2 px-3 py-2 rounded-lg bg-[#1A0F0A] border border-[#D4AF37]/25 text-xs text-white focus:outline-none"
                          />
                          <input
                            type="text"
                            defaultValue="12 / 29"
                            className="px-3 py-2 rounded-lg bg-[#1A0F0A] border border-[#D4AF37]/25 text-xs text-white focus:outline-none"
                          />
                          <input
                            type="password"
                            defaultValue="123"
                            className="px-3 py-2 rounded-lg bg-[#1A0F0A] border border-[#D4AF37]/25 text-xs text-white focus:outline-none"
                          />
                        </div>
                      )}

                      {sandboxChannel === 'netbanking' && (
                        <div className="flex flex-wrap gap-1.5">
                          {RAZORPAY_BANKS.map((bank) => (
                            <button
                              key={bank}
                              type="button"
                              onClick={() => setSandboxBank(bank)}
                              className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer ${
                                sandboxBank === bank
                                  ? 'bg-[#0C2451]/70 border-[#3395FF] text-white'
                                  : 'bg-[#1A0F0A] border-[#D4AF37]/20 text-[#F5EFE6]'
                              }`}
                            >
                              {bank}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {paymentError && (
                    <div className="p-3 rounded-xl bg-red-500/15 border border-red-400/40 text-xs text-red-100 flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-red-300 shrink-0 mt-0.5" />
                      <span>{paymentError}</span>
                    </div>
                  )}

                  {showRazorpayStep ? (
                    <MagneticButton
                      type="button"
                      variant="gold"
                      disabled={isProcessing}
                      onClick={handleSandboxAuthorize}
                      className="w-full py-3.5 px-5 text-xs uppercase tracking-[0.18em]"
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Authorizing...</span>
                        </>
                      ) : (
                        <>
                          <Lock className="w-4 h-4" />
                          <span>Confirm ₹{grandTotal.toLocaleString('en-IN')} Payment</span>
                        </>
                      )}
                    </MagneticButton>
                  ) : (
                    <MagneticButton
                      type="submit"
                      variant="gold"
                      wiggle
                      disabled={isProcessing}
                      className="w-full py-3.5 px-5 text-xs uppercase tracking-[0.18em]"
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Opening Razorpay...</span>
                        </>
                      ) : (
                        <>
                          <Lock className="w-4 h-4" />
                          <span>Pay ₹{grandTotal.toLocaleString('en-IN')} via Razorpay</span>
                        </>
                      )}
                    </MagneticButton>
                  )}

                  <p className="text-[11px] text-center text-[#F5EFE6]/75 leading-relaxed">
                    By paying, you agree to our{' '}
                    <a
                      href="/?policy=terms-of-service"
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenPolicy?.('terms-of-service');
                      }}
                      className="text-[#FFF3C4] font-semibold hover:underline"
                    >
                      Terms
                    </a>
                    ,{' '}
                    <a
                      href="/?policy=privacy-policy"
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenPolicy?.('privacy-policy');
                      }}
                      className="text-[#FFF3C4] font-semibold hover:underline"
                    >
                      Privacy
                    </a>{' '}
                    &amp;{' '}
                    <a
                      href="/?policy=refund-policy"
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenPolicy?.('refund-policy');
                      }}
                      className="text-[#FFF3C4] font-semibold hover:underline"
                    >
                      Refund Policy
                    </a>
                    . Support: +91 8089406346
                  </p>
                </div>
              </form>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
