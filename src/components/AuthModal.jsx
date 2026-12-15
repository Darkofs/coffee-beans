import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  HardDrive,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  Package,
  Phone,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import MagneticButton from './MagneticButton';

export default function AuthModal({
  isOpen,
  onClose,
  currentUser,
  savedAccounts = [],
  ordersCount = 0,
  totalSpent = 0,
  onSignIn,
  onSignOut,
  onOpenOrders,
  onOpenBag,
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() && !email.trim()) return;
    onSignIn?.({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      city: city.trim(),
    });
    setName('');
    setEmail('');
    setPhone('');
    setCity('');
    onClose();
  };

  const handleQuickSignIn = (account) => {
    onSignIn?.(account);
    onClose();
  };

  const handleSignOutClick = () => {
    onSignOut?.();
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[105] flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.28 }}
            className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-[#1A0F0A] border border-[#D4AF37]/40 shadow-[0_30px_90px_rgba(0,0,0,0.9)] p-6 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={currentUser ? 'Customer Account' : 'Sign In'}
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute top-5 right-5 w-9 h-9 rounded-full bg-[#2E1B12] border border-[#D4AF37]/30 flex items-center justify-center text-[#F3E5AB] hover:border-[#D4AF37] cursor-pointer"
              aria-label="Close account modal"
            >
              <X className="w-4 h-4" />
            </button>

            {currentUser ? (
              <div className="space-y-6">
                <div className="flex items-center gap-4 pr-8">
                  <div className="w-14 h-14 rounded-2xl bg-gold-gradient text-[#1A0F0A] flex items-center justify-center font-serif italic font-bold text-2xl shrink-0 shadow-[0_8px_24px_rgba(212,175,55,0.35)]">
                    {(currentUser.name || 'C').charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <span className="font-track text-[11px] font-bold uppercase tracking-[0.24em] text-[#FFD700]">
                      Signed In • Local Device Account
                    </span>
                    <h3 className="font-serif italic font-bold text-3xl text-white truncate">
                      {currentUser.name}
                    </h3>
                  </div>
                </div>

                {/* Saved Customer Details */}
                <div className="p-4 sm:p-5 rounded-2xl bg-[#2E1B12]/65 border border-[#D4AF37]/25 space-y-2.5 text-sm">
                  {currentUser.email && (
                    <div className="flex items-center gap-2.5 text-[#F5EFE6]">
                      <Mail className="w-4 h-4 text-[#FFD700] shrink-0" />
                      <span className="truncate font-medium">{currentUser.email}</span>
                    </div>
                  )}
                  {currentUser.phone && (
                    <div className="flex items-center gap-2.5 text-[#F5EFE6]">
                      <Phone className="w-4 h-4 text-[#FFD700] shrink-0" />
                      <span className="font-medium">{currentUser.phone}</span>
                    </div>
                  )}
                  {(currentUser.address || currentUser.city) && (
                    <div className="flex items-start gap-2.5 text-[#F5EFE6]">
                      <MapPin className="w-4 h-4 text-[#FFD700] shrink-0 mt-0.5" />
                      <span className="font-medium">
                        {[currentUser.address, currentUser.city, currentUser.pincode]
                          .filter(Boolean)
                          .join(', ')}
                      </span>
                    </div>
                  )}
                </div>

                {/* Device Purchase Summary */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-4 rounded-2xl bg-[#24150E] border border-[#D4AF37]/20">
                    <div className="font-track text-[10px] font-bold uppercase tracking-[0.2em] text-[#FFD700]">
                      Saved Orders
                    </div>
                    <div className="mt-1 font-serif italic font-bold text-3xl text-white">
                      {ordersCount}
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#24150E] border border-[#D4AF37]/20">
                    <div className="font-track text-[10px] font-bold uppercase tracking-[0.2em] text-[#FFD700]">
                      Total Purchased
                    </div>
                    <div className="mt-1 font-serif italic font-bold text-3xl text-gold-gradient">
                      ₹{totalSpent.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenOrders?.();
                    }}
                    className="py-3 px-4 rounded-xl bg-[#2E1B12] border border-[#D4AF37]/40 text-[#FFF3C4] hover:border-[#D4AF37] font-bold text-xs uppercase font-track tracking-[0.16em] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Package className="w-4 h-4 text-[#FFD700]" />
                    <span>My Purchases</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenBag?.();
                    }}
                    className="py-3 px-4 rounded-xl bg-[#2E1B12] border border-[#D4AF37]/40 text-[#FFF3C4] hover:border-[#D4AF37] font-bold text-xs uppercase font-track tracking-[0.16em] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4 text-[#FFD700]" />
                    <span>Open Full Bag</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleSignOutClick}
                  className="w-full py-3.5 px-5 rounded-full border border-red-400/40 bg-red-500/10 text-red-200 hover:bg-red-500/20 hover:border-red-400 font-track text-xs font-bold uppercase tracking-[0.22em] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="pr-8">
                  <span className="font-track text-xs font-bold uppercase tracking-[0.26em] text-[#FFD700]">
                    Millennium Member Access
                  </span>
                  <h3 className="mt-1 font-serif italic font-bold text-3xl sm:text-4xl text-white">
                    Sign In to <span className="text-gold-gradient">Your Account</span>
                  </h3>
                  <p className="mt-2 text-sm text-[#F5EFE6] leading-relaxed">
                    Save your delivery details, keep your shopping bag, and remember every coffee
                    order right on this device.
                  </p>
                </div>

                {/* One-tap Returning Profiles remembered on this device */}
                {savedAccounts.length > 0 && (
                  <div className="space-y-2.5">
                    <div className="font-track text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFD700]">
                      Remembered on This Device
                    </div>
                    <div className="space-y-2">
                      {savedAccounts.slice(0, 3).map((acc) => (
                        <button
                          key={acc.key}
                          type="button"
                          onClick={() => handleQuickSignIn(acc)}
                          className="w-full p-3.5 rounded-2xl bg-[#2E1B12]/70 border border-[#D4AF37]/30 hover:border-[#D4AF37] text-left flex items-center justify-between gap-3 transition-all cursor-pointer group"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-full bg-gold-gradient text-[#1A0F0A] flex items-center justify-center font-serif italic font-bold text-lg shrink-0">
                              {(acc.name || 'C').charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-white truncate">{acc.name}</div>
                              <div className="text-xs text-[#FFF3C4]/85 truncate">
                                {acc.email || acc.phone}
                              </div>
                            </div>
                          </div>
                          <span className="text-xs font-track font-bold uppercase tracking-[0.14em] text-[#FFD700] shrink-0 group-hover:translate-x-0.5 transition-transform">
                            Continue →
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-3">
                    <div className="relative">
                      <User className="w-4 h-4 text-[#D4AF37] absolute left-4 top-1/2 -translate-y-1/2" />
                      <input
                        required
                        type="text"
                        placeholder="Full Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 rounded-xl bg-[#24150E] border border-[#D4AF37]/25 text-sm text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#D4AF37] absolute left-4 top-1/2 -translate-y-1/2" />
                      <input
                        required
                        type="email"
                        placeholder="Email Address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 rounded-xl bg-[#24150E] border border-[#D4AF37]/25 text-sm text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="relative">
                        <Phone className="w-4 h-4 text-[#D4AF37] absolute left-4 top-1/2 -translate-y-1/2" />
                        <input
                          type="tel"
                          placeholder="Mobile (+91, optional)"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full pl-11 pr-4 py-3 rounded-xl bg-[#24150E] border border-[#D4AF37]/25 text-sm text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#D4AF37]"
                        />
                      </div>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-[#D4AF37] absolute left-4 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          placeholder="City / State (optional)"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full pl-11 pr-4 py-3 rounded-xl bg-[#24150E] border border-[#D4AF37]/25 text-sm text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#D4AF37]"
                        />
                      </div>
                    </div>
                  </div>

                  <MagneticButton
                    type="submit"
                    variant="gold"
                    className="w-full py-3.5 px-6 text-xs uppercase tracking-[0.22em]"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Sign In &amp; Remember on Device</span>
                  </MagneticButton>
                </form>

                <div className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-[#2E1B12]/45 border border-[#D4AF37]/20 text-xs text-[#F5EFE6]">
                  <HardDrive className="w-4 h-4 text-[#FFD700] shrink-0" />
                  <span>
                    Stored locally in this browser&apos;s device memory—no external password
                    required.
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-[#FFD700] shrink-0 hidden sm:block" />
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
