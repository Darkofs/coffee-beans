import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  Package,
  ShieldCheck,
  Smartphone,
  Truck,
  X,
} from 'lucide-react';
import { getRazorpayConfig, openRazorpayCheckout } from '../utils/razorpay';
import MagneticButton from './MagneticButton';

const RAZORPAY_BANKS = ['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra'];

export default function CheckoutModal({
  isOpen,
  onClose,
  items,
  lastShipping,
  onOrderComplete,
  onViewOrders,
  onOpenPolicy,
}) {
  const rzpConfig = getRazorpayConfig();

  const [paymentMethod, setPaymentMethod] = useState('razorpay'); // 'razorpay' | 'cod'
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

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shipping = subtotal >= 1500 ? 0 : 95;
  const total = subtotal + shipping;

  const finalizeOrder = ({ orderId, paymentId = '', razorpayOrderId = '', paymentChannel = '', paymentStatus }) => {
    const orderRecord = {
      orderId,
      createdAt: new Date().toISOString(),
      customerName: formData.fullName.trim() || 'Connoisseur',
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      address: formData.address.trim(),
      city: formData.city.trim() || 'India',
      pincode: formData.pincode.trim(),
      paymentMethod,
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
    onOrderComplete?.(orderRecord);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPaymentError('');
    const orderId = `CBM-${Math.floor(100000 + Math.random() * 900000)}`;

    if (paymentMethod === 'cod') {
      finalizeOrder({
        orderId,
        paymentChannel: 'Cash / UPI on Delivery',
        paymentStatus: 'Confirmed • Pay on Delivery',
      });
      return;
    }

    // Razorpay Online Payment flow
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

    // Interactive Razorpay Test Interface when VITE_RAZORPAY_KEY_ID is not yet set
    setPendingReceiptId(orderId);
    setShowRazorpaySandbox(true);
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
    }, 950);
  };

  const handleClose = () => {
    if (isProcessing) return;
    setSubmittedOrder(null);
    setShowRazorpaySandbox(false);
    setPaymentError('');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.3 }}
            className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#1A0F0A] border border-[#D4AF37]/40 shadow-[0_30px_90px_rgba(0,0,0,0.9)] p-6 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label="Razorpay Checkout"
          >
            <button
              type="button"
              onClick={handleClose}
              className="absolute top-5 right-5 w-9 h-9 rounded-full bg-[#2E1B12] border border-[#D4AF37]/30 flex items-center justify-center text-[#F3E5AB] hover:border-[#D4AF37] cursor-pointer"
              aria-label="Close checkout modal"
            >
              <X className="w-4 h-4" />
            </button>

            {submittedOrder ? (
              <div className="py-8 text-center space-y-5">
                <div className="w-16 h-16 mx-auto rounded-full bg-[#2E1B12] border border-[#D4AF37] flex items-center justify-center text-[#D4AF37] shadow-[0_0_30px_rgba(212,175,55,0.35)]">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <span className="font-track text-xs font-bold uppercase tracking-[0.3em] text-[#FFD700] block">
                  {submittedOrder.paymentStatus}
                </span>
                <h3 className="font-serif italic font-bold text-3xl sm:text-4xl text-white">
                  Thank You, <span className="text-gold-gradient">{submittedOrder.customerName}</span>
                </h3>
                <p className="text-sm sm:text-base font-medium text-[#F5EFE6] max-w-md mx-auto leading-relaxed">
                  Your order <strong className="text-white">{submittedOrder.orderId}</strong> for{' '}
                  <strong className="text-[#F3E5AB]">
                    ₹{submittedOrder.total.toLocaleString('en-IN')}
                  </strong>{' '}
                  has been queued for fresh drum-roasting &amp; dispatch to{' '}
                  <strong className="text-white">{submittedOrder.city}</strong>.
                </p>

                {submittedOrder.paymentId && (
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#2E1B12] border border-[#D4AF37]/40 text-xs font-mono text-[#FFF3C4]">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>Razorpay Payment ID: {submittedOrder.paymentId}</span>
                  </div>
                )}

                <p className="text-xs sm:text-sm text-[#FFF3C4]/90">
                  Saved permanently to your local device purchase history for easy tracking &amp;
                  reordering.
                </p>

                <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
                  <MagneticButton
                    variant="gold"
                    onClick={() => {
                      handleClose();
                      onViewOrders?.();
                    }}
                    className="px-7 py-3.5 text-xs uppercase tracking-[0.2em]"
                  >
                    <Package className="w-4 h-4" />
                    <span>View My Purchases</span>
                  </MagneticButton>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-7 py-3.5 rounded-full bg-[#2E1B12] border border-[#D4AF37]/40 text-xs font-track font-bold uppercase tracking-[0.2em] text-[#FFF3C4] hover:border-[#D4AF37] cursor-pointer"
                  >
                    Return to Storefront
                  </button>
                </div>
              </div>
            ) : showRazorpaySandbox ? (
              /* Interactive Razorpay Payment Sheet (Test Preview when VITE_RAZORPAY_KEY_ID is not configured) */
              <form onSubmit={handleSandboxPay} className="space-y-6">
                <div className="flex items-center justify-between gap-3 pr-10 pb-4 border-b border-[#D4AF37]/25">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-[#0C2451] border border-[#3395FF]/50 flex items-center justify-center text-[#3395FF] font-extrabold text-lg shrink-0">
                      R
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-base text-white">Razorpay Checkout</span>
                        <span className="px-2 py-0.5 rounded-full bg-[#3395FF]/15 border border-[#3395FF]/40 text-[10px] font-bold uppercase tracking-wider text-[#8CC3FF]">
                          Test Mode
                        </span>
                      </div>
                      <p className="text-xs text-[#F5EFE6]/80">
                        Coffee Beans — By Millennium • {pendingReceiptId}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] uppercase tracking-widest text-[#F5EFE6]/70">
                      Payable
                    </div>
                    <div className="font-serif italic font-bold text-2xl text-gold-gradient">
                      ₹{total.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>

                {/* Channel Tabs: UPI / Card / NetBanking */}
                <div className="grid grid-cols-3 gap-2.5">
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
                            : 'bg-[#24150E] border-[#D4AF37]/25 text-[#F5EFE6]'
                        }`}
                      >
                        <Icon className={`w-4 h-4 ${active ? 'text-[#66B2FF]' : 'text-[#D4AF37]'}`} />
                        <span>{ch.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Razorpay Channel Form */}
                <div className="p-5 rounded-2xl bg-[#24150E] border border-[#D4AF37]/25 space-y-4">
                  {sandboxChannel === 'upi' && (
                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-2">
                        {['Google Pay', 'PhonePe', 'Paytm UPI', 'BHIM'].map((app) => (
                          <button
                            key={app}
                            type="button"
                            onClick={() =>
                              setSandboxUpiId(`${app.toLowerCase().replace(/\s+/g, '')}@okaxis`)
                            }
                            className="px-3 py-1.5 rounded-lg bg-[#1A0F0A] border border-[#D4AF37]/30 hover:border-[#3395FF] text-xs font-semibold text-[#FFF3C4] cursor-pointer"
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
                        className="w-full px-4 py-3 rounded-xl bg-[#1A0F0A] border border-[#D4AF37]/25 text-sm text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#3395FF]"
                      />
                    </div>
                  )}

                  {sandboxChannel === 'card' && (
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="Card Number (Test)"
                        defaultValue="4111 •••• •••• 1111"
                        className="col-span-2 px-4 py-3 rounded-xl bg-[#1A0F0A] border border-[#D4AF37]/25 text-sm text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#3395FF]"
                      />
                      <input
                        type="text"
                        placeholder="MM / YY"
                        defaultValue="12 / 29"
                        className="px-4 py-3 rounded-xl bg-[#1A0F0A] border border-[#D4AF37]/25 text-sm text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#3395FF]"
                      />
                      <input
                        type="password"
                        placeholder="CVV"
                        defaultValue="123"
                        className="px-4 py-3 rounded-xl bg-[#1A0F0A] border border-[#D4AF37]/25 text-sm text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#3395FF]"
                      />
                    </div>
                  )}

                  {sandboxChannel === 'netbanking' && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {RAZORPAY_BANKS.map((bank) => (
                        <button
                          key={bank}
                          type="button"
                          onClick={() => setSandboxBank(bank)}
                          className={`px-3 py-2.5 rounded-xl border text-xs font-bold text-left transition-colors cursor-pointer ${
                            sandboxBank === bank
                              ? 'bg-[#0C2451]/60 border-[#3395FF] text-white'
                              : 'bg-[#1A0F0A] border-[#D4AF37]/25 text-[#F5EFE6]'
                          }`}
                        >
                          {bank}
                        </button>
                      ))}
                    </div>
                  )}

                  <p className="text-[11px] text-[#F5EFE6]/75 leading-relaxed">
                    Add <code className="text-[#FFD700]">VITE_RAZORPAY_KEY_ID</code> in your{' '}
                    <code className="text-[#FFD700]">.env</code> file to automatically launch the
                    official live Razorpay Checkout SDK popup.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => setShowRazorpaySandbox(false)}
                    className="sm:w-auto px-5 py-3.5 rounded-full bg-[#24150E] border border-[#D4AF37]/30 text-xs font-track font-bold uppercase tracking-[0.16em] text-[#FFF3C4] hover:border-[#D4AF37] inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>

                  <MagneticButton
                    type="submit"
                    variant="gold"
                    disabled={isProcessing}
                    className="flex-1 py-4 px-6 text-xs uppercase tracking-[0.22em]"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Authorizing Payment...</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4" />
                        <span>Pay ₹{total.toLocaleString('en-IN')} with Razorpay</span>
                      </>
                    )}
                  </MagneticButton>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <span className="font-track text-xs font-bold uppercase tracking-[0.28em] text-[#FFD700]">
                    Razorpay Express Checkout
                  </span>
                  <h3 className="mt-1 font-serif italic font-bold text-3xl sm:text-4xl text-white">
                    Complete Your <span className="text-gold-gradient">Estate Order</span>
                  </h3>
                </div>

                {/* Order Summary Box */}
                <div className="p-4 rounded-2xl bg-[#2E1B12]/65 border border-[#D4AF37]/30 space-y-2.5">
                  {items.map((item) => (
                    <div key={item.key} className="flex justify-between text-xs sm:text-sm font-medium">
                      <span className="text-white">
                        {item.qty}× {item.name} ({item.weight}, {item.grind})
                      </span>
                      <span className="text-[#FFF3C4] font-bold">
                        ₹{(item.price * item.qty).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-[#D4AF37]/20 flex justify-between text-xs sm:text-sm font-medium text-[#F5EFE6]">
                    <span>Estate Express Delivery</span>
                    <span className="font-bold text-white">{shipping === 0 ? 'FREE' : `₹${shipping}`}</span>
                  </div>
                  <div className="flex justify-between items-baseline pt-1">
                    <span className="font-track text-xs font-bold uppercase tracking-[0.2em] text-[#FFD700]">
                      Total Payable
                    </span>
                    <span className="font-serif italic font-bold text-2xl sm:text-3xl text-gold-gradient">
                      ₹{total.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                {/* Shipping Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <input
                    required
                    type="text"
                    placeholder="Full Name"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="px-4 py-3 rounded-xl bg-[#24150E] border border-[#D4AF37]/25 text-sm text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#D4AF37]"
                  />
                  <input
                    required
                    type="email"
                    placeholder="Email Address"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="px-4 py-3 rounded-xl bg-[#24150E] border border-[#D4AF37]/25 text-sm text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#D4AF37]"
                  />
                  <input
                    required
                    type="tel"
                    placeholder="Mobile Number (+91)"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="px-4 py-3 rounded-xl bg-[#24150E] border border-[#D4AF37]/25 text-sm text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#D4AF37]"
                  />
                  <input
                    required
                    type="text"
                    placeholder="PIN Code (e.g. 685565)"
                    value={formData.pincode}
                    onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                    className="px-4 py-3 rounded-xl bg-[#24150E] border border-[#D4AF37]/25 text-sm text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#D4AF37]"
                  />
                  <input
                    required
                    type="text"
                    placeholder="Street Address & Landmark"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="sm:col-span-2 px-4 py-3 rounded-xl bg-[#24150E] border border-[#D4AF37]/25 text-sm text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#D4AF37]"
                  />
                  <input
                    required
                    type="text"
                    placeholder="City & State"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="sm:col-span-2 px-4 py-3 rounded-xl bg-[#24150E] border border-[#D4AF37]/25 text-sm text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                {/* Payment Method: Razorpay Online & Pay on Delivery */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-track text-xs font-bold uppercase tracking-[0.24em] text-[#FFD700]">
                      Payment Gateway
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#FFF3C4]">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#3395FF]" />
                      <span>256-bit Secured by Razorpay</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('razorpay')}
                      className={`p-4 rounded-2xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                        paymentMethod === 'razorpay'
                          ? 'bg-[#D4AF37]/18 border-[#D4AF37] shadow-[0_0_20px_rgba(212,175,55,0.2)]'
                          : 'bg-[#24150E] border-[#D4AF37]/25 hover:border-[#D4AF37]/55'
                      }`}
                    >
                      <div className="w-9 h-9 rounded-xl bg-[#0C2451] border border-[#3395FF]/50 flex items-center justify-center text-[#66B2FF] font-extrabold text-sm shrink-0">
                        R
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white flex items-center gap-2">
                          <span>Razorpay Online</span>
                          <span className="px-2 py-0.5 rounded-full bg-[#1A0F0A] text-[10px] font-bold text-[#FFD700] uppercase">
                            {rzpConfig.mode === 'live' ? 'Live' : 'Instant'}
                          </span>
                        </div>
                        <p className="text-xs text-[#F5EFE6]/85 mt-0.5">
                          UPI, GPay, PhonePe, Cards &amp; NetBanking
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('cod')}
                      className={`p-4 rounded-2xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                        paymentMethod === 'cod'
                          ? 'bg-[#D4AF37]/18 border-[#D4AF37] shadow-[0_0_20px_rgba(212,175,55,0.2)]'
                          : 'bg-[#24150E] border-[#D4AF37]/25 hover:border-[#D4AF37]/55'
                      }`}
                    >
                      <div className="w-9 h-9 rounded-xl bg-[#1A0F0A] border border-[#D4AF37]/35 flex items-center justify-center text-[#FFD700] shrink-0">
                        <Truck className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white">Pay on Delivery</div>
                        <p className="text-xs text-[#F5EFE6]/85 mt-0.5">
                          Cash or UPI at your doorstep
                        </p>
                      </div>
                    </button>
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
                  className="w-full py-4 px-6 text-xs uppercase tracking-[0.24em]"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Opening Razorpay Checkout...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>
                        {paymentMethod === 'razorpay'
                          ? `Pay ₹${total.toLocaleString('en-IN')} via Razorpay`
                          : `Confirm COD Order — ₹${total.toLocaleString('en-IN')}`}
                      </span>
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
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
