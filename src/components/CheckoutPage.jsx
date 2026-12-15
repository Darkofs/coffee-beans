import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  CreditCard,
  HardDrive,
  Loader2,
  Lock,
  Package,
  ShieldCheck,
  Smartphone,
  Snowflake,
  Truck,
} from 'lucide-react';
import { getRazorpayConfig, openRazorpayCheckout } from '../utils/razorpay';
import BrandMark from './BrandMark';
import CremaScrollBar from './CremaScrollBar';
import MagneticButton from './MagneticButton';

const RAZORPAY_BANKS = [
  'State Bank of India',
  'HDFC Bank',
  'ICICI Bank',
  'Axis Bank',
  'Kotak Mahindra',
];

export default function CheckoutPage({
  items,
  lastShipping,
  onBackToBag,
  onBackToStore,
  onOrderComplete,
  onViewOrders,
  onOpenPolicy,
  snowEnabled,
  onToggleSnow,
}) {
  const rzpConfig = getRazorpayConfig();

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
  const [showRazorpaySandbox, setShowRazorpaySandbox] = useState(false);
  const [sandboxChannel, setSandboxChannel] = useState('upi'); // 'upi' | 'card' | 'netbanking'
  const [sandboxUpiId, setSandboxUpiId] = useState('');
  const [sandboxBank, setSandboxBank] = useState(RAZORPAY_BANKS[0]);
  const [pendingReceiptId, setPendingReceiptId] = useState('');
  const [submittedOrder, setSubmittedOrder] = useState(null);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Razorpay Checkout — Coffee Beans By Millennium';
    return () => {
      document.title = prevTitle;
    };
  }, []);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalQty = items.reduce((sum, item) => sum + item.qty, 0);
  const shipping = items.length === 0 || subtotal >= 1500 ? 0 : 95;
  const total = subtotal + shipping;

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
      shipping,
      total,
      status: 'Confirmed • Micro-Batch Queued',
    };
    setSubmittedOrder(orderRecord);
    setShowRazorpaySandbox(false);
    setIsProcessing(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    onOrderComplete?.(orderRecord);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0) return;
    setPaymentError('');
    const orderId = `CBM-${Math.floor(100000 + Math.random() * 900000)}`;

    if (rzpConfig.isConfigured) {
      setIsProcessing(true);
      const summary = items.map((i) => `${i.qty}x ${i.name} (${i.weight})`).join(', ');
      try {
        await openRazorpayCheckout({
          amountInInr: total,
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
    setShowRazorpaySandbox(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSandboxPay = (e) => {
    e.preventDefault();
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
      const randomToken = Math.random().toString(36).slice(2, 12).toUpperCase();
      finalizeOrder({
        orderId: pendingReceiptId || `CBM-${Math.floor(100000 + Math.random() * 900000)}`,
        paymentId: `pay_test_${randomToken}`,
        paymentChannel: channelName,
        paymentStatus: 'Paid via Razorpay (Test Mode)',
      });
    }, 900);
  };

  return (
    <div className="min-h-[100dvh] bg-[#1A0F0A] text-[#F5EFE6] flex flex-col">
      <CremaScrollBar />

      {/* Top Sticky Bar */}
      <header className="sticky top-[3px] z-50 glass-espresso py-2.5 sm:py-3 px-3 sm:px-6 lg:px-10">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={onBackToStore}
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
              className={`inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border transition-all duration-300 cursor-pointer ${
                snowEnabled
                  ? 'glass-mocha border-[#D4AF37]/60 text-[#F3E5AB] shadow-[0_0_16px_rgba(212,175,55,0.28)]'
                  : 'bg-[#1A0F0A]/70 border-[#D4AF37]/20 text-[#F5EFE6]/50 hover:text-[#F3E5AB] hover:border-[#D4AF37]/45'
              }`}
            >
              <Snowflake className={`w-4 h-4 ${snowEnabled ? 'text-[#D4AF37]' : ''}`} />
            </button>

            <button
              type="button"
              onClick={submittedOrder ? onBackToStore : onBackToBag}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-6 py-2.5 sm:py-3 rounded-full bg-gold-gradient text-[#1A0F0A] font-bold text-xs sm:text-sm uppercase tracking-[0.12em] sm:tracking-[0.14em] shadow-[0_8px_24px_rgba(212,175,55,0.3)] hover:shadow-[0_12px_32px_rgba(212,175,55,0.5)] transition-shadow cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>{submittedOrder ? 'Back to Store' : 'Back to Bag'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Free-Scrolling Full-Page Payment Workspace */}
      <main className="flex-1 py-6 sm:py-10 lg:py-12 px-3 sm:px-6 lg:px-10 pb-16">
        <div className="max-w-[1440px] mx-auto">
          {submittedOrder ? (
            <div className="max-w-2xl mx-auto glass-mocha rounded-3xl p-6 sm:p-10 text-center space-y-5 shadow-[0_24px_70px_rgba(0,0,0,0.6)]">
              <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-full bg-[#1A0F0A] border border-[#D4AF37] flex items-center justify-center text-[#FFD700] shadow-[0_0_30px_rgba(212,175,55,0.35)]">
                <CheckCircle2 className="w-8 h-8 sm:w-10 sm:h-10" />
              </div>

              <span className="font-track text-xs font-bold uppercase tracking-[0.26em] text-[#FFD700] block">
                {submittedOrder.paymentStatus}
              </span>

              <h1 className="font-serif italic font-bold text-3xl sm:text-5xl text-white">
                Thank You,{' '}
                <span className="text-gold-gradient">{submittedOrder.customerName}</span>
              </h1>

              <p className="text-sm sm:text-base font-medium text-[#F5EFE6] max-w-lg mx-auto leading-relaxed">
                Your order <strong className="text-white">{submittedOrder.orderId}</strong> for{' '}
                <strong className="text-[#FFF3C4]">
                  ₹{submittedOrder.total.toLocaleString('en-IN')}
                </strong>{' '}
                has been queued for fresh drum-roasting &amp; dispatch to{' '}
                <strong className="text-white">{submittedOrder.city}</strong>.
              </p>

              {submittedOrder.paymentId && (
                <div className="inline-flex flex-wrap items-center justify-center gap-2 px-4 py-2 rounded-2xl bg-[#1A0F0A]/85 border border-[#D4AF37]/40 text-xs font-mono text-[#FFF3C4] break-all">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Razorpay Payment ID: {submittedOrder.paymentId}</span>
                </div>
              )}

              <p className="text-xs sm:text-sm text-[#FFF3C4]/90">
                Saved permanently to your local device purchase history for easy tracking &amp;
                reordering.
              </p>

              <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3">
                <MagneticButton
                  variant="gold"
                  onClick={onViewOrders}
                  className="w-full sm:w-auto px-7 py-3.5 text-xs uppercase tracking-[0.2em]"
                >
                  <Package className="w-4 h-4" />
                  <span>View My Purchases</span>
                </MagneticButton>
                <button
                  type="button"
                  onClick={onBackToStore}
                  className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-[#1A0F0A]/80 border border-[#D4AF37]/40 text-xs font-track font-bold uppercase tracking-[0.2em] text-[#FFF3C4] hover:border-[#D4AF37] cursor-pointer"
                >
                  Return to Storefront
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="max-w-xl mx-auto glass-mocha rounded-3xl p-8 sm:p-12 text-center space-y-5">
              <h1 className="font-serif italic font-bold text-3xl sm:text-4xl text-white">
                No Items Ready for Payment
              </h1>
              <p className="text-sm sm:text-base text-[#F5EFE6]">
                Add Millennium Royal Coffee Beans or Millennium Parchment Coffee Powder to your bag
                before proceeding to Razorpay Checkout.
              </p>
              <MagneticButton
                variant="gold"
                onClick={onBackToStore}
                className="px-8 py-3.5 text-xs uppercase tracking-[0.2em]"
              >
                <span>Browse Estate Roasts</span>
              </MagneticButton>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-9 items-start">
              {/* Left Column: Delivery Form OR Razorpay Interactive Payment Sheet */}
              <div className="lg:col-span-7 glass-mocha rounded-3xl p-5 sm:p-8 shadow-[0_24px_70px_rgba(0,0,0,0.55)]">
                {showRazorpaySandbox ? (
                  <form onSubmit={handleSandboxPay} className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#D4AF37]/25">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-2xl bg-[#0C2451] border border-[#3395FF]/50 flex items-center justify-center text-[#66B2FF] font-extrabold text-lg shrink-0">
                          R
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-base text-white">Razorpay Checkout</span>
                            <span className="px-2 py-0.5 rounded-full bg-[#3395FF]/15 border border-[#3395FF]/40 text-[10px] font-bold uppercase tracking-wider text-[#8CC3FF]">
                              Test Mode
                            </span>
                          </div>
                          <p className="text-xs text-[#F5EFE6]/80 truncate">
                            Coffee Beans — By Millennium • {pendingReceiptId}
                          </p>
                        </div>
                      </div>
                      <div className="text-left sm:text-right">
                        <div className="text-[10px] uppercase tracking-widest text-[#F5EFE6]/70">
                          Payable
                        </div>
                        <div className="font-serif italic font-bold text-2xl sm:text-3xl text-gold-gradient">
                          ₹{total.toLocaleString('en-IN')}
                        </div>
                      </div>
                    </div>

                    {/* Razorpay Channel Selector: UPI / Card / NetBanking */}
                    <div className="grid grid-cols-3 gap-2 sm:gap-3">
                      {[
                        { id: 'upi', label: 'UPI / QR', icon: Smartphone },
                        { id: 'card', label: 'Card', icon: CreditCard },
                        { id: 'netbanking', label: 'NetBanking', icon: Building2 },
                      ].map((ch) => {
                        const Icon = ch.icon;
                        const active = sandboxChannel === ch.id;
                        return (
                          <button
                            key={ch.id}
                            type="button"
                            onClick={() => setSandboxChannel(ch.id)}
                            className={`p-3 rounded-xl border text-xs sm:text-sm font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                              active
                                ? 'bg-[#0C2451]/60 border-[#3395FF] text-white shadow-[0_0_18px_rgba(51,149,255,0.22)]'
                                : 'bg-[#1A0F0A]/70 border-[#D4AF37]/25 text-[#F5EFE6]'
                            }`}
                          >
                            <Icon
                              className={`w-4 h-4 ${active ? 'text-[#66B2FF]' : 'text-[#D4AF37]'}`}
                            />
                            <span>{ch.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Channel Details */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-[#1A0F0A]/75 border border-[#D4AF37]/25 space-y-4">
                      {sandboxChannel === 'upi' && (
                        <div className="space-y-3">
                          <div className="flex flex-wrap gap-2">
                            {['Google Pay', 'PhonePe', 'Paytm UPI', 'BHIM'].map((app) => (
                              <button
                                key={app}
                                type="button"
                                onClick={() =>
                                  setSandboxUpiId(
                                    `${app.toLowerCase().replace(/\s+/g, '')}@okaxis`
                                  )
                                }
                                className="px-3 py-2 rounded-lg bg-[#24150E] border border-[#D4AF37]/30 hover:border-[#3395FF] text-xs font-semibold text-[#FFF3C4] cursor-pointer"
                              >
                                {app}
                              </button>
                            ))}
                          </div>
                          <input
                            type="text"
                            placeholder="Enter UPI ID (e.g. name@okhdfcbank)"
                            value={sandboxUpiId}
                            onChange={(e) => setSandboxUpiId(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl bg-[#24150E] border border-[#D4AF37]/25 text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#3395FF]"
                          />
                        </div>
                      )}

                      {sandboxChannel === 'card' && (
                        <div className="grid grid-cols-2 gap-3">
                          <input
                            type="text"
                            placeholder="Card Number (Test)"
                            defaultValue="4111 •••• •••• 1111"
                            className="col-span-2 px-4 py-3 rounded-xl bg-[#24150E] border border-[#D4AF37]/25 text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#3395FF]"
                          />
                          <input
                            type="text"
                            placeholder="MM / YY"
                            defaultValue="12 / 29"
                            className="px-4 py-3 rounded-xl bg-[#24150E] border border-[#D4AF37]/25 text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#3395FF]"
                          />
                          <input
                            type="password"
                            placeholder="CVV"
                            defaultValue="123"
                            className="px-4 py-3 rounded-xl bg-[#24150E] border border-[#D4AF37]/25 text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#3395FF]"
                          />
                        </div>
                      )}

                      {sandboxChannel === 'netbanking' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {RAZORPAY_BANKS.map((bank) => (
                            <button
                              key={bank}
                              type="button"
                              onClick={() => setSandboxBank(bank)}
                              className={`px-3.5 py-3 rounded-xl border text-xs sm:text-sm font-bold text-left transition-colors cursor-pointer ${
                                sandboxBank === bank
                                  ? 'bg-[#0C2451]/60 border-[#3395FF] text-white'
                                  : 'bg-[#24150E] border-[#D4AF37]/25 text-[#F5EFE6]'
                              }`}
                            >
                              {bank}
                            </button>
                          ))}
                        </div>
                      )}

                      <p className="text-xs text-[#F5EFE6]/75 leading-relaxed">
                        Add <code className="text-[#FFD700]">VITE_RAZORPAY_KEY_ID</code> in your{' '}
                        <code className="text-[#FFD700]">.env</code> file to automatically launch
                        the official live Razorpay Checkout SDK popup.
                      </p>
                    </div>

                    <div className="flex flex-col-reverse sm:flex-row gap-3">
                      <button
                        type="button"
                        disabled={isProcessing}
                        onClick={() => setShowRazorpaySandbox(false)}
                        className="w-full sm:w-auto px-6 py-3.5 rounded-full bg-[#1A0F0A]/80 border border-[#D4AF37]/35 text-xs font-track font-bold uppercase tracking-[0.16em] text-[#FFF3C4] hover:border-[#D4AF37] inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Edit Shipping</span>
                      </button>

                      <MagneticButton
                        type="submit"
                        variant="gold"
                        disabled={isProcessing}
                        className="w-full sm:flex-1 py-4 px-6 text-xs sm:text-sm uppercase tracking-[0.2em]"
                      >
                        {isProcessing ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Authorizing Payment...</span>
                          </>
                        ) : (
                          <>
                            <Lock className="w-4 h-4" />
                            <span>Pay ₹{total.toLocaleString('en-IN')} via Razorpay</span>
                          </>
                        )}
                      </MagneticButton>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                      <span className="font-track text-xs font-bold uppercase tracking-[0.26em] text-[#FFD700]">
                        Razorpay Secure Checkout
                      </span>
                      <h1 className="mt-1.5 font-serif italic font-bold text-3xl sm:text-5xl text-white leading-tight">
                        Delivery &amp; <span className="text-gold-gradient">Payment</span>
                      </h1>
                    </div>

                    {/* Shipping Details */}
                    <div className="space-y-3">
                      <div className="font-track text-xs font-bold uppercase tracking-[0.22em] text-[#FFD700]">
                        Shipping Details
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <input
                          required
                          type="text"
                          autoComplete="name"
                          placeholder="Full Name"
                          value={formData.fullName}
                          onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                          className="w-full px-4 py-3.5 rounded-xl bg-[#1A0F0A]/80 border border-[#D4AF37]/25 text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#D4AF37]"
                        />
                        <input
                          required
                          type="email"
                          autoComplete="email"
                          placeholder="Email Address"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="w-full px-4 py-3.5 rounded-xl bg-[#1A0F0A]/80 border border-[#D4AF37]/25 text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#D4AF37]"
                        />
                        <input
                          required
                          type="tel"
                          autoComplete="tel"
                          placeholder="Mobile Number (+91)"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          className="w-full px-4 py-3.5 rounded-xl bg-[#1A0F0A]/80 border border-[#D4AF37]/25 text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#D4AF37]"
                        />
                        <input
                          required
                          type="text"
                          inputMode="numeric"
                          autoComplete="postal-code"
                          placeholder="PIN Code (e.g. 685565)"
                          value={formData.pincode}
                          onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                          className="w-full px-4 py-3.5 rounded-xl bg-[#1A0F0A]/80 border border-[#D4AF37]/25 text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#D4AF37]"
                        />
                        <input
                          required
                          type="text"
                          autoComplete="street-address"
                          placeholder="Street Address & Landmark"
                          value={formData.address}
                          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                          className="sm:col-span-2 w-full px-4 py-3.5 rounded-xl bg-[#1A0F0A]/80 border border-[#D4AF37]/25 text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#D4AF37]"
                        />
                        <input
                          required
                          type="text"
                          autoComplete="address-level2"
                          placeholder="City & State"
                          value={formData.city}
                          onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                          className="sm:col-span-2 w-full px-4 py-3.5 rounded-xl bg-[#1A0F0A]/80 border border-[#D4AF37]/25 text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#D4AF37]"
                        />
                      </div>
                    </div>

                    {/* Dedicated Razorpay Payment Gateway Card (No Pay on Delivery) */}
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-track text-xs font-bold uppercase tracking-[0.22em] text-[#FFD700]">
                          Payment Gateway
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFF3C4]">
                          <ShieldCheck className="w-4 h-4 text-[#3395FF]" />
                          <span>256-bit Secured by Razorpay</span>
                        </span>
                      </div>

                      <div className="p-4 sm:p-5 rounded-2xl border bg-[#D4AF37]/15 border-[#D4AF37] shadow-[0_0_24px_rgba(212,175,55,0.16)] flex items-start gap-3.5">
                        <div className="w-11 h-11 rounded-xl bg-[#0C2451] border border-[#3395FF]/50 flex items-center justify-center text-[#66B2FF] font-extrabold text-base shrink-0">
                          R
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm sm:text-base font-bold text-white">
                              Razorpay Online Payment
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full bg-[#1A0F0A] border border-[#D4AF37]/40 text-[10px] font-bold text-[#FFD700] uppercase tracking-wider">
                              {rzpConfig.mode === 'live' ? 'Live' : 'Instant'}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm text-[#F5EFE6] mt-1">
                            Pay securely using UPI (GPay, PhonePe, Paytm), Credit / Debit Cards,
                            NetBanking, or Wallets.
                          </p>
                        </div>
                      </div>
                    </div>

                    {paymentError && (
                      <div className="p-3.5 rounded-2xl bg-red-500/15 border border-red-400/40 text-xs sm:text-sm text-red-100 flex items-start gap-2.5">
                        <AlertCircle className="w-4 h-4 text-red-300 shrink-0 mt-0.5" />
                        <span>{paymentError}</span>
                      </div>
                    )}

                    <MagneticButton
                      type="submit"
                      variant="gold"
                      wiggle
                      disabled={isProcessing}
                      className="w-full py-4 px-6 text-xs sm:text-sm uppercase tracking-[0.2em]"
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Opening Razorpay Checkout...</span>
                        </>
                      ) : (
                        <>
                          <Lock className="w-4 h-4" />
                          <span>Pay ₹{total.toLocaleString('en-IN')} via Razorpay</span>
                        </>
                      )}
                    </MagneticButton>

                    <p className="text-center text-xs sm:text-sm font-medium text-[#F5EFE6] leading-relaxed">
                      By placing an order, you agree to our{' '}
                      <a
                        href="/?policy=terms-of-service"
                        onClick={(e) => {
                          e.preventDefault();
                          onOpenPolicy?.('terms-of-service');
                        }}
                        className="text-[#FFF3C4] font-bold hover:underline"
                      >
                        Terms of Service
                      </a>
                      ,{' '}
                      <a
                        href="/?policy=privacy-policy"
                        onClick={(e) => {
                          e.preventDefault();
                          onOpenPolicy?.('privacy-policy');
                        }}
                        className="text-[#FFF3C4] font-bold hover:underline"
                      >
                        Privacy Policy
                      </a>
                      , &amp;{' '}
                      <a
                        href="/?policy=refund-policy"
                        onClick={(e) => {
                          e.preventDefault();
                          onOpenPolicy?.('refund-policy');
                        }}
                        className="text-[#FFF3C4] font-bold hover:underline"
                      >
                        Refund Policy
                      </a>
                      . Need help? Call{' '}
                      <a
                        href="tel:+918089406346"
                        className="text-[#FFF3C4] font-bold hover:underline"
                      >
                        +91 8089406346
                      </a>
                      .
                    </p>
                  </form>
                )}
              </div>

              {/* Right Column: Order Summary */}
              <aside className="lg:col-span-5 lg:sticky lg:top-28 glass-mocha rounded-3xl p-5 sm:p-7 space-y-5 shadow-[0_24px_70px_rgba(0,0,0,0.55)]">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="font-track text-xs font-bold uppercase tracking-[0.24em] text-[#FFD700]">
                      Order Summary
                    </span>
                    <h2 className="mt-1 font-serif italic font-bold text-3xl text-white">
                      {totalQty} {totalQty === 1 ? 'Pack' : 'Packs'}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={onBackToBag}
                    className="text-xs font-bold text-[#FFD700] hover:underline cursor-pointer"
                  >
                    Edit Bag
                  </button>
                </div>

                <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
                  {items.map((item) => (
                    <div
                      key={item.key}
                      className="p-3 rounded-2xl bg-[#1A0F0A]/75 border border-[#D4AF37]/20 flex items-center gap-3"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-14 h-14 rounded-xl object-cover border border-[#D4AF37]/25 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-serif italic font-bold text-lg text-white truncate">
                          {item.name}
                        </div>
                        <div className="text-xs font-bold text-[#FFD700]">
                          {item.qty}× {item.weight} • {item.grind}
                        </div>
                      </div>
                      <div className="text-sm font-bold text-[#FFF3C4] shrink-0">
                        ₹{(item.price * item.qty).toLocaleString('en-IN')}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-2.5 pt-4 border-t border-[#D4AF37]/20 text-sm sm:text-base">
                  <div className="flex justify-between text-[#F5EFE6]">
                    <span>Subtotal</span>
                    <span className="font-bold text-white">
                      ₹{subtotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#F5EFE6]">
                    <span>Estate Express Delivery</span>
                    <span className="font-bold text-[#FFF3C4]">
                      {shipping === 0 ? 'Complimentary' : `₹${shipping}`}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline pt-2 border-t border-[#D4AF37]/15">
                    <span className="font-track text-xs font-bold uppercase tracking-[0.2em] text-[#FFD700]">
                      Total Payable
                    </span>
                    <span className="font-serif italic font-bold text-3xl sm:text-4xl text-gold-gradient">
                      ₹{total.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <div className="pt-2 space-y-2.5 text-xs text-[#F5EFE6]/90">
                  <div className="flex items-center gap-2.5">
                    <Truck className="w-4 h-4 text-[#FFD700] shrink-0" />
                    <span>Freshly roasted &amp; dispatched within 24–48 hours from Munnar</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <HardDrive className="w-4 h-4 text-[#FFD700] shrink-0" />
                    <span>Order receipt saved automatically in your device purchase history</span>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
