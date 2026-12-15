import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, CreditCard, Lock, Package, Smartphone, Truck, X } from 'lucide-react';
import { normalizeUserKey } from '../utils/localStore';
import MagneticButton from './MagneticButton';

export default function CheckoutModal({
  isOpen,
  onClose,
  items,
  currentUser,
  onOrderComplete,
  onViewOrders,
  onOpenPolicy,
}) {
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    pincode: '',
  });
  const [submittedOrder, setSubmittedOrder] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    if (currentUser) {
      setFormData({
        fullName: currentUser.name || '',
        email: currentUser.email || '',
        phone: currentUser.phone || '',
        address: currentUser.address || '',
        city: currentUser.city || '',
        pincode: currentUser.pincode || '',
      });
    } else {
      setFormData({
        fullName: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        pincode: '',
      });
    }
  }, [isOpen, currentUser]);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shipping = subtotal >= 1500 ? 0 : 95;
  const total = subtotal + shipping;

  const handleSubmit = (e) => {
    e.preventDefault();
    const orderId = `CBM-${Math.floor(100000 + Math.random() * 900000)}`;
    const orderRecord = {
      orderId,
      createdAt: new Date().toISOString(),
      userKey: currentUser?.key || normalizeUserKey(formData.email, formData.phone),
      customerName: formData.fullName.trim() || currentUser?.name || 'Connoisseur',
      email: formData.email.trim() || currentUser?.email || '',
      phone: formData.phone.trim() || currentUser?.phone || '',
      address: formData.address.trim(),
      city: formData.city.trim() || 'India',
      pincode: formData.pincode.trim(),
      paymentMethod,
      items: items.map((item) => ({ ...item })),
      subtotal,
      shipping,
      total,
      status: 'Confirmed • Micro-Batch Queued',
    };
    setSubmittedOrder(orderRecord);
    onOrderComplete?.(orderRecord);
  };

  const handleClose = () => {
    setSubmittedOrder(null);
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
            aria-label="Checkout Preview"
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
                <span className="font-track text-xs uppercase tracking-[0.3em] text-[#D4AF37] block">
                  Micro-Batch Reserved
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
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <span className="font-track text-xs font-bold uppercase tracking-[0.28em] text-[#FFD700]">
                    Express Checkout Preview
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
                    placeholder="PIN Code (e.g. 560001)"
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

                {/* Payment Method */}
                <div>
                  <div className="font-track text-xs font-bold uppercase tracking-[0.24em] text-[#FFD700] mb-2.5">
                    Payment Method
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    {[
                      { id: 'upi', label: 'UPI / GPay', icon: Smartphone },
                      { id: 'card', label: 'Card', icon: CreditCard },
                      { id: 'cod', label: 'Pay on Delivery', icon: Truck },
                    ].map((pm) => {
                      const Icon = pm.icon;
                      const active = paymentMethod === pm.id;
                      return (
                        <button
                          key={pm.id}
                          type="button"
                          onClick={() => setPaymentMethod(pm.id)}
                          className={`p-3 rounded-xl border text-xs sm:text-sm font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                            active
                              ? 'bg-[#D4AF37]/22 border-[#D4AF37] text-[#FFF3C4]'
                              : 'bg-[#24150E] border-[#D4AF37]/25 text-[#F5EFE6]'
                          }`}
                        >
                          <Icon className="w-4 h-4 text-[#D4AF37]" />
                          <span>{pm.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <MagneticButton
                  type="submit"
                  variant="gold"
                  wiggle
                  className="w-full py-4 px-6 text-xs uppercase tracking-[0.24em]"
                >
                  <Lock className="w-4 h-4" />
                  <span>Confirm Roast Order — ₹{total.toLocaleString('en-IN')}</span>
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
                  .
                </p>

                <p className="text-center text-xs sm:text-sm font-medium text-[#F5EFE6] leading-relaxed">
                  Millennium Store, Meencut Po, Munnar 685565 •{' '}
                  <a href="tel:+918089406346" className="text-[#FFF3C4] font-bold hover:underline">
                    +91 8089406346
                  </a>{' '}
                  •{' '}
                  <a
                    href="mailto:millenniumstore2025@gmail.com"
                    className="text-[#FFF3C4] font-bold hover:underline"
                  >
                    millenniumstore2025@gmail.com
                  </a>
                </p>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
