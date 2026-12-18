import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Download,
  Loader2,
  Lock,
  MapPin,
  MessageCircle,
  Minus,
  Package,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Snowflake,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import { downloadOrderInvoicePdf } from '../utils/invoicePdf';
import { openRazorpayCheckout } from '../utils/razorpay';
import { buildOrderWhatsAppUrl, WHATSAPP_STORE_LINK } from '../utils/whatsapp';
import BrandMark from './BrandMark';
import CremaScrollBar from './CremaScrollBar';
import MagneticButton from './MagneticButton';

const FREE_SHIPPING_THRESHOLD = 1500;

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
  const activeTab = initialTab;

  const [formData, setFormData] = useState(() => ({
    fullName: lastShipping?.fullName || '',
    email: lastShipping?.email || '',
    phone: lastShipping?.phone || '',
    address: lastShipping?.address || '',
    city: lastShipping?.city || '',
    pincode: lastShipping?.pincode || '',
  }));

  // Payment analysis state machine: 'idle' | 'opening' | 'verifying' | 'cancelled' | 'failed'
  const [paymentState, setPaymentState] = useState('idle');
  const [paymentNotice, setPaymentNotice] = useState('');
  const [submittedOrder, setSubmittedOrder] = useState(null);
  const [waCountdown, setWaCountdown] = useState(0);
  const [downloadingOrderId, setDownloadingOrderId] = useState(null);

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

  // Smooth auto-redirect to WhatsApp with full order details after payment confirmation
  useEffect(() => {
    if (!submittedOrder || waCountdown <= 0) return undefined;

    const timer = setTimeout(() => {
      if (waCountdown === 1) {
        setWaCountdown(0);
        const waUrl = buildOrderWhatsAppUrl(submittedOrder);
        window.location.href = waUrl;
      } else {
        setWaCountdown((prev) => prev - 1);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [submittedOrder, waCountdown]);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalQty = items.reduce((sum, item) => sum + item.qty, 0);
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shippingCost = items.length === 0 || remainingForFreeShipping === 0 ? 0 : 95;
  const grandTotal = subtotal + shippingCost;
  const progressPct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const isBusy = paymentState === 'opening' || paymentState === 'verifying';

  const switchTab = (tab) => {
    setSubmittedOrder(null);
    setWaCountdown(0);
    setPaymentState('idle');
    setPaymentNotice('');
    onTabChange?.(tab);
  };

  const handleDownloadPdf = async (order) => {
    if (!order || downloadingOrderId) return;
    setDownloadingOrderId(order.orderId);
    try {
      await downloadOrderInvoicePdf(order);
    } finally {
      setDownloadingOrderId(null);
    }
  };

  const finalizeConfirmedOrder = ({
    orderId,
    paymentId,
    razorpayOrderId = '',
    paymentChannel = 'Razorpay Checkout',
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
      paymentStatus: 'Payment Confirmed • Razorpay',
      items: items.map((item) => ({ ...item })),
      subtotal,
      shipping: shippingCost,
      total: grandTotal,
      status: 'Confirmed • Micro-Batch Queued',
    };
    setSubmittedOrder(orderRecord);
    setPaymentState('idle');
    setPaymentNotice('');
    setWaCountdown(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    onOrderComplete?.(orderRecord);

    // Automatically generate & download the Kraft-Paper Coffee Invoice PDF
    downloadOrderInvoicePdf(orderRecord).catch(() => {});
  };

  const handlePaySubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0 || isBusy) return;

    setPaymentState('opening');
    setPaymentNotice('');

    const orderId = `CBM-${Math.floor(100000 + Math.random() * 900000)}`;
    const summary = items.map((i) => `${i.qty}x ${i.name} (${i.weight})`).join(', ');

    try {
      await openRazorpayCheckout({
        amountInInr: grandTotal,
        orderReceipt: orderId,
        customer: formData,
        itemsSummary: summary,
        onVerifying: () => {
          setPaymentState('verifying');
          setPaymentNotice('Analyzing & confirming your payment with Razorpay...');
        },
        onSuccess: ({ paymentId, razorpayOrderId, paymentChannel }) => {
          finalizeConfirmedOrder({
            orderId,
            paymentId,
            razorpayOrderId,
            paymentChannel,
          });
        },
        onCancelled: (message) => {
          setPaymentState('cancelled');
          setPaymentNotice(
            message ||
              'Payment Cancelled — You closed Razorpay before completing payment. Your order was not placed and your items are still in your bag.'
          );
        },
        onFailure: (message) => {
          setPaymentState('failed');
          setPaymentNotice(
            message || 'Payment Failed — Your order was not confirmed. Please try again.'
          );
        },
      });
    } catch (err) {
      setPaymentState('failed');
      setPaymentNotice(
        err?.message || 'Unable to open Razorpay Checkout. Please check your connection and retry.'
      );
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#1A0F0A] text-[#F5EFE6] flex flex-col">
      <CremaScrollBar />

      {/* Compact Sticky Header with WhatsApp Chat & Back to Store */}
      <header className="sticky top-[3px] z-50 glass-espresso py-2.5 px-3 sm:px-6">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Coffee Beans By Millennium"
            className="group cursor-pointer text-left shrink-0"
          >
            <BrandMark variant="navbar" />
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <a
              href={WHATSAPP_STORE_LINK}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat with Millennium Coffee on WhatsApp"
              className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-full bg-[#25D366]/15 border border-[#25D366]/55 text-[#86EFAC] hover:bg-[#25D366]/25 font-track text-[11px] font-bold uppercase tracking-[0.1em] transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#25D366] shrink-0" />
              <span className="hidden xs:inline sm:inline">WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={onToggleSnow}
              title={snowEnabled ? 'Turn Christmas Snow Off' : 'Turn Christmas Snow On'}
              aria-label={snowEnabled ? 'Turn Christmas snow effect off' : 'Turn Christmas snow effect on'}
              aria-pressed={snowEnabled}
              className={`inline-flex items-center justify-center w-9 h-9 rounded-full border transition-all duration-300 cursor-pointer shrink-0 ${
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
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-5 py-2 rounded-full bg-gold-gradient text-[#1A0F0A] font-bold text-xs uppercase tracking-[0.12em] shadow-[0_6px_18px_rgba(212,175,55,0.28)] cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              <span>Store</span>
            </button>
          </div>
        </div>
      </header>

      {/* Single Compact, Organized Bag & Payment Section */}
      <main className="flex-1 py-5 sm:py-8 px-3 sm:px-6 pb-16">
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
                  className={`px-3.5 py-2 rounded-lg text-xs font-track font-bold uppercase tracking-[0.12em] flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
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
                  className={`px-3.5 py-2 rounded-lg text-xs font-track font-bold uppercase tracking-[0.12em] flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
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

            {/* ORDER CONFIRMED RECEIPT (Shown ONLY after Razorpay payment is confirmed) */}
            {submittedOrder ? (
              <div className="py-5 sm:py-8 text-center space-y-5 max-w-xl mx-auto">
                <div className="w-14 h-14 mx-auto rounded-full bg-emerald-500/15 border border-emerald-400 flex items-center justify-center text-emerald-300 shadow-[0_0_28px_rgba(16,185,129,0.28)]">
                  <CheckCircle2 className="w-7 h-7" />
                </div>

                <div className="space-y-1.5">
                  <span className="font-track text-[11px] font-bold uppercase tracking-[0.24em] text-emerald-300 block">
                    {submittedOrder.paymentStatus}
                  </span>
                  <h2 className="font-serif italic font-bold text-3xl sm:text-4xl text-white">
                    Order Confirmed,{' '}
                    <span className="text-gold-gradient">{submittedOrder.customerName}</span>
                  </h2>
                  <p className="text-sm text-[#F5EFE6] leading-relaxed">
                    Your payment of{' '}
                    <strong className="text-[#FFF3C4]">
                      ₹{submittedOrder.total.toLocaleString('en-IN')}
                    </strong>{' '}
                    is verified. Order{' '}
                    <strong className="text-white">{submittedOrder.orderId}</strong> is confirmed
                    and your invoice PDF has been prepared automatically.
                  </p>
                </div>

                {submittedOrder.paymentId && (
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1A0F0A]/85 border border-[#D4AF37]/35 text-xs font-mono text-[#FFF3C4] break-all">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Razorpay Payment ID: {submittedOrder.paymentId}</span>
                  </div>
                )}

                {/* WhatsApp Auto-Redirect Banner */}
                {waCountdown > 0 && (
                  <div className="p-3.5 rounded-2xl bg-[#25D366]/12 border border-[#25D366]/45 text-xs sm:text-sm text-[#DCFCE7] flex flex-col sm:flex-row items-center justify-between gap-2.5 text-left">
                    <div className="flex items-center gap-2.5">
                      <Loader2 className="w-4 h-4 text-[#25D366] animate-spin shrink-0" />
                      <span>
                        Opening WhatsApp with your full order &amp; payment details in{' '}
                        <strong className="text-white">{waCountdown}s</strong>...
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setWaCountdown(0)}
                      className="text-xs font-bold text-[#86EFAC] hover:underline cursor-pointer shrink-0"
                    >
                      Stay on page
                    </button>
                  </div>
                )}

                {/* Primary Actions: Send on WhatsApp + Download PDF Invoice */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <a
                    href={buildOrderWhatsAppUrl(submittedOrder)}
                    onClick={() => setWaCountdown(0)}
                    className="w-full py-3.5 px-5 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-[#072613] font-track text-xs font-extrabold uppercase tracking-[0.14em] shadow-[0_8px_24px_rgba(37,211,102,0.3)] flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>Send Order on WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    disabled={downloadingOrderId === submittedOrder.orderId}
                    onClick={() => handleDownloadPdf(submittedOrder)}
                    className="w-full py-3.5 px-5 rounded-full bg-gold-gradient text-[#1A0F0A] font-track text-xs font-extrabold uppercase tracking-[0.14em] shadow-[0_8px_24px_rgba(212,175,55,0.3)] flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-65"
                  >
                    {downloadingOrderId === submittedOrder.orderId ? (
                      <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    ) : (
                      <Download className="w-4 h-4 shrink-0" />
                    )}
                    <span>Download Invoice PDF</span>
                  </button>
                </div>

                {/* Secondary Actions: Direct WA Store Link, Saved Orders, Back to Store */}
                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                  <a
                    href={WHATSAPP_STORE_LINK}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 rounded-full bg-[#1A0F0A]/80 border border-[#25D366]/45 text-xs font-track font-bold uppercase tracking-[0.14em] text-[#86EFAC] hover:border-[#25D366] inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>WhatsApp Chat</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => switchTab('orders')}
                    className="px-5 py-2.5 rounded-full bg-[#1A0F0A]/80 border border-[#D4AF37]/40 text-xs font-track font-bold uppercase tracking-[0.14em] text-[#FFF3C4] hover:border-[#D4AF37] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Package className="w-3.5 h-3.5 text-[#FFD700] shrink-0" />
                    <span>View Saved Orders</span>
                  </button>
                  <button
                    type="button"
                    onClick={onBack}
                    className="px-5 py-2.5 rounded-full bg-[#1A0F0A]/80 border border-[#D4AF37]/30 text-xs font-track font-bold uppercase tracking-[0.14em] text-[#F5EFE6] hover:border-[#D4AF37] cursor-pointer whitespace-nowrap"
                  >
                    Back to Store
                  </button>
                </div>
              </div>
            ) : activeTab === 'orders' ? (
              /* COMPACT PAST ORDERS TAB WITH INVOICE PDF & WHATSAPP */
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
                      Confirmed purchases are automatically remembered here on your device.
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
                              <span className="text-[11px] font-mono text-[#FFF3C4]/85 break-all">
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

                      <div className="pt-2.5 border-t border-[#D4AF37]/15 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] text-[#F5EFE6]/75 truncate">
                          {order.paymentChannel ? `Razorpay • ${order.paymentChannel}` : 'Razorpay'}
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={downloadingOrderId === order.orderId}
                            onClick={() => handleDownloadPdf(order)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#24150E] border border-[#D4AF37]/40 text-[#FFF3C4] hover:border-[#D4AF37] font-track text-[11px] font-bold uppercase tracking-[0.12em] cursor-pointer whitespace-nowrap"
                          >
                            {downloadingOrderId === order.orderId ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <Download className="w-3 h-3 text-[#FFD700]" />
                            )}
                            <span>Invoice PDF</span>
                          </button>

                          <a
                            href={buildOrderWhatsAppUrl(order)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#25D366]/15 border border-[#25D366]/50 text-[#86EFAC] hover:bg-[#25D366]/25 font-track text-[11px] font-bold uppercase tracking-[0.12em] whitespace-nowrap"
                          >
                            <MessageCircle className="w-3 h-3 text-[#25D366]" />
                            <span>WhatsApp</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => {
                              onReorder?.(order.items || []);
                              switchTab('bag');
                            }}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gold-gradient text-[#1A0F0A] font-track text-[11px] font-bold uppercase tracking-[0.12em] cursor-pointer whitespace-nowrap"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Order Again</span>
                          </button>
                        </div>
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
                    Add Millennium Royal Coffee Beans or Millennium Parchment Coffee Powder to pay
                    securely with Razorpay.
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
                      className="px-5 py-3 rounded-full bg-[#1A0F0A]/80 border border-[#D4AF37]/40 text-xs font-track font-bold uppercase tracking-[0.14em] text-[#FFF3C4] cursor-pointer whitespace-nowrap"
                    >
                      Past Orders ({orders.length})
                    </button>
                  )}
                  <a
                    href={WHATSAPP_STORE_LINK}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-3 rounded-full bg-[#25D366]/15 border border-[#25D366]/50 text-xs font-track font-bold uppercase tracking-[0.14em] text-[#86EFAC] inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                    <span>WhatsApp Chat</span>
                  </a>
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
                              className="text-[#F5EFE6]/60 hover:text-red-400 p-1.5 cursor-pointer shrink-0"
                              aria-label={`Remove ${item.name}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="mt-2 flex items-center justify-between gap-2">
                            <div className="inline-flex items-center rounded-full bg-[#24150E] border border-[#D4AF37]/30">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, item.qty - 1)}
                                className="w-8 h-8 flex items-center justify-center text-[#F3E5AB] hover:text-white cursor-pointer"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="px-2.5 text-xs font-bold text-white">
                                {item.qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, item.qty + 1)}
                                className="w-8 h-8 flex items-center justify-center text-[#F3E5AB] hover:text-white cursor-pointer"
                                aria-label="Increase quantity"
                              >
                                <Plus className="w-3.5 h-3.5" />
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
                        placeholder="Mobile / WhatsApp (+91)"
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

                {/* Right Column: Compact Summary & Live Razorpay Payment */}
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
                      <span>
                        Subtotal ({totalQty} {totalQty === 1 ? 'pack' : 'packs'})
                      </span>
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

                  {/* Razorpay Gateway Card */}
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

                  {/* Automatic Payment Analysis Status Alerts */}
                  {paymentState === 'verifying' && (
                    <div
                      role="status"
                      className="p-3.5 rounded-xl bg-[#0C2451]/55 border border-[#3395FF]/55 text-xs text-[#D6EAFF] flex items-start gap-2.5"
                    >
                      <Loader2 className="w-4 h-4 text-[#66B2FF] animate-spin shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold text-white">Analyzing Payment Status</div>
                        <p className="mt-0.5 leading-relaxed">
                          {paymentNotice || 'Confirming your transaction with Razorpay...'}
                        </p>
                      </div>
                    </div>
                  )}

                  {paymentState === 'cancelled' && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-xl bg-amber-500/15 border border-amber-400/50 text-xs text-amber-100 flex items-start gap-2.5"
                    >
                      <XCircle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold text-amber-200 uppercase tracking-wide text-[11px]">
                          Payment Cancelled
                        </div>
                        <p className="mt-0.5 leading-relaxed">{paymentNotice}</p>
                      </div>
                    </div>
                  )}

                  {paymentState === 'failed' && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-xl bg-red-500/15 border border-red-400/50 text-xs text-red-100 flex items-start gap-2.5"
                    >
                      <AlertCircle className="w-4 h-4 text-red-300 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold text-red-200 uppercase tracking-wide text-[11px]">
                          Payment Not Confirmed
                        </div>
                        <p className="mt-0.5 leading-relaxed">{paymentNotice}</p>
                      </div>
                    </div>
                  )}

                  <MagneticButton
                    type="submit"
                    variant="gold"
                    wiggle
                    disabled={isBusy}
                    className="w-full py-3.5 px-5 text-xs uppercase tracking-[0.18em]"
                  >
                    {paymentState === 'opening' ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Opening Razorpay...</span>
                      </>
                    ) : paymentState === 'verifying' ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Verifying Payment...</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4" />
                        <span>
                          {paymentState === 'cancelled' || paymentState === 'failed'
                            ? `Retry ₹${grandTotal.toLocaleString('en-IN')} via Razorpay`
                            : `Pay ₹${grandTotal.toLocaleString('en-IN')} via Razorpay`}
                        </span>
                      </>
                    )}
                  </MagneticButton>

                  <a
                    href={WHATSAPP_STORE_LINK}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 px-4 rounded-full bg-[#25D366]/14 border border-[#25D366]/50 hover:bg-[#25D366]/24 text-[#86EFAC] font-track text-xs font-bold uppercase tracking-[0.14em] flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0" />
                    <span>Need Help? Chat on WhatsApp</span>
                  </a>

                  <p className="text-[11px] text-center text-[#F5EFE6]/75 leading-relaxed">
                    After payment confirmation, your invoice PDF downloads automatically and opens
                    WhatsApp with your full order details.{' '}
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
                    .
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
