import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Minus, Plus, ShoppingBag, Sparkles, Trash2, X } from 'lucide-react';
import MagneticButton from './MagneticButton';

const FREE_SHIPPING_THRESHOLD = 1500;

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
}) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressPct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[80] bg-black/75 backdrop-blur-sm"
          />

          {/* Slide-over Golden-Bordered Shopping Bag Drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 280 }}
            className="fixed top-0 right-0 bottom-0 z-[90] w-full max-w-md bg-[#1A0F0A] border-l border-[#D4AF37]/35 shadow-[-20px_0_60px_rgba(0,0,0,0.85)] flex flex-col"
            aria-label="Shopping Bag"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#D4AF37]/20 flex items-center justify-between bg-[#24150E]/80">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#2E1B12] border border-[#D4AF37]/35 flex items-center justify-center text-[#D4AF37]">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-serif italic font-bold text-2xl sm:text-3xl text-white leading-none">
                    Your Roast Bag
                  </h2>
                  <p className="font-track text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFD700] mt-1">
                    Coffee Beans • By Millennium
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-[#2E1B12] border border-[#D4AF37]/25 flex items-center justify-center text-[#F3E5AB] hover:border-[#D4AF37] transition-colors cursor-pointer"
                aria-label="Close shopping bag"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Free Shipping Progress */}
            <div className="px-6 py-3.5 bg-[#2E1B12]/45 border-b border-[#D4AF37]/15">
              <div className="flex items-center justify-between text-xs sm:text-sm font-medium mb-2">
                {remainingForFreeShipping > 0 ? (
                  <span className="text-white">
                    Add{' '}
                    <strong className="text-[#FFF3C4] font-bold">
                      ₹{remainingForFreeShipping.toLocaleString('en-IN')}
                    </strong>{' '}
                    more for complimentary express delivery
                  </span>
                ) : (
                  <span className="text-[#FFF3C4] font-bold flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#FFD700]" />
                    Complimentary Estate Express Shipping unlocked
                  </span>
                )}
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#1A0F0A] overflow-hidden">
                <div
                  className="h-full bg-gold-gradient transition-all duration-500 rounded-full"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-[#2E1B12] border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37] mb-4">
                    <ShoppingBag className="w-7 h-7" />
                  </div>
                  <h3 className="font-serif italic font-bold text-2xl sm:text-3xl text-white">Your bag is empty</h3>
                  <p className="mt-2 text-sm sm:text-base font-medium text-[#F5EFE6] max-w-xs">
                    Select Millennium Royal Coffee Beans or Millennium Parchment Coffee Powder to start your roast
                    order.
                  </p>
                </div>
              ) : (
                items.map((item) => (
                  <motion.div
                    layout
                    key={item.key}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: 40 }}
                    className="p-4 rounded-2xl glass-mocha flex gap-4"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-20 h-20 rounded-xl object-cover border border-[#D4AF37]/25 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="font-serif italic font-bold text-xl text-white leading-tight">
                            {item.name}
                          </h4>
                          <p className="text-xs font-bold text-[#FFD700] mt-0.5">
                            {item.weight} • {item.grind}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          className="text-[#F5EFE6]/75 hover:text-red-400 transition-colors cursor-pointer"
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-full bg-[#1A0F0A]/80 border border-[#D4AF37]/25">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, item.qty - 1)}
                            className="w-7 h-7 flex items-center justify-center text-[#F3E5AB] hover:text-white cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold text-white">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, item.qty + 1)}
                            className="w-7 h-7 flex items-center justify-center text-[#F3E5AB] hover:text-white cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="font-serif italic font-bold text-xl text-[#FFF3C4]">
                          ₹{(item.price * item.qty).toLocaleString('en-IN')}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            {/* Footer & Subtotal */}
            {items.length > 0 && (
              <div className="p-6 border-t border-[#D4AF37]/25 bg-[#24150E]/90 space-y-4">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between font-medium text-[#F5EFE6]">
                    <span>Estate Shipping</span>
                    <span className="font-bold text-white">{remainingForFreeShipping === 0 ? 'Complimentary' : '₹95'}</span>
                  </div>
                  <div className="flex justify-between items-baseline pt-1">
                    <span className="font-track text-xs font-bold uppercase tracking-[0.2em] text-[#FFF3C4]">
                      Subtotal (INR)
                    </span>
                    <span className="font-serif italic font-bold text-3xl text-gold-gradient">
                      ₹{subtotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <MagneticButton
                  variant="gold"
                  wiggle
                  onClick={onCheckout}
                  className="w-full py-4 px-6 text-xs uppercase tracking-[0.24em]"
                >
                  <span>Proceed to Checkout Preview</span>
                  <ArrowRight className="w-4 h-4" />
                </MagneticButton>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
