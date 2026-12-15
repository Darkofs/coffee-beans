import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  HardDrive,
  Lock,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  Package,
  Phone,
  ShoppingBag,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import MagneticButton from './MagneticButton';

export default function AuthModal({
  isOpen,
  initialMode = 'signin',
  onClose,
  currentUser,
  savedAccounts = [],
  ordersCount = 0,
  totalSpent = 0,
  onSignIn,
  onCreateAccount,
  onQuickSignIn,
  onSignOut,
  onOpenOrders,
  onOpenBag,
}) {
  const [mode, setMode] = useState(initialMode); // 'signin' | 'signup'
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Sign In fields
  const [identifier, setIdentifier] = useState('');
  const [signInPassword, setSignInPassword] = useState('');

  // Create Account fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setShowPassword(false);
  };

  const handleSignInSubmit = (e) => {
    e.preventDefault();
    setError('');
    const result = onSignIn?.({
      identifier: identifier.trim(),
      password: signInPassword,
    });
    if (result && !result.ok) {
      setError(result.error || 'Unable to sign in.');
      return;
    }
    onClose();
  };

  const handleCreateAccountSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 4) {
      setError('Please choose a password with at least 4 characters.');
      return;
    }
    const result = onCreateAccount?.({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      password,
      address: address.trim(),
      city: city.trim(),
      pincode: pincode.trim(),
    });
    if (result && !result.ok) {
      setError(result.error || 'Unable to create account.');
      return;
    }
    onClose();
  };

  const handleQuickAccountClick = (account) => {
    setError('');
    onQuickSignIn?.(account);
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
            aria-label={
              currentUser
                ? 'Customer Account'
                : mode === 'signup'
                  ? 'Create Account'
                  : 'Sign In'
            }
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
              <div className="space-y-5">
                <div className="pr-8">
                  <span className="font-track text-xs font-bold uppercase tracking-[0.26em] text-[#FFD700]">
                    Millennium Member Access
                  </span>
                  <h3 className="mt-1 font-serif italic font-bold text-3xl sm:text-4xl text-white">
                    {mode === 'signup' ? (
                      <>
                        Create Your <span className="text-gold-gradient">Account</span>
                      </>
                    ) : (
                      <>
                        Sign In to <span className="text-gold-gradient">Your Account</span>
                      </>
                    )}
                  </h3>
                </div>

                {/* Sign In / Create Account Tab Switcher */}
                <div className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-[#24150E] border border-[#D4AF37]/30">
                  <button
                    type="button"
                    onClick={() => switchMode('signin')}
                    className={`py-2.5 px-3 rounded-xl font-track text-xs font-bold uppercase tracking-[0.16em] flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      mode === 'signin'
                        ? 'bg-gold-gradient text-[#1A0F0A] shadow-[0_4px_16px_rgba(212,175,55,0.3)]'
                        : 'text-[#F5EFE6] hover:text-[#FFF3C4]'
                    }`}
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Sign In</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className={`py-2.5 px-3 rounded-xl font-track text-xs font-bold uppercase tracking-[0.16em] flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      mode === 'signup'
                        ? 'bg-gold-gradient text-[#1A0F0A] shadow-[0_4px_16px_rgba(212,175,55,0.3)]'
                        : 'text-[#F5EFE6] hover:text-[#FFF3C4]'
                    }`}
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Create Account</span>
                  </button>
                </div>

                {/* Inline Error Alert */}
                {error && (
                  <div className="p-3.5 rounded-2xl bg-red-500/15 border border-red-400/40 text-xs sm:text-sm text-red-100 flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-red-300 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p>{error}</p>
                      {mode === 'signin' && (
                        <button
                          type="button"
                          onClick={() => switchMode('signup')}
                          className="text-[#FFD700] font-bold hover:underline cursor-pointer"
                        >
                          Create a new account now →
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {mode === 'signin' ? (
                  <div className="space-y-5">
                    {/* Quick One-Tap Sign In for Returning Profiles on This Device */}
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
                              onClick={() => handleQuickAccountClick(acc)}
                              className="w-full p-3.5 rounded-2xl bg-[#2E1B12]/70 border border-[#D4AF37]/30 hover:border-[#D4AF37] text-left flex items-center justify-between gap-3 transition-all cursor-pointer group"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="w-9 h-9 rounded-full bg-gold-gradient text-[#1A0F0A] flex items-center justify-center font-serif italic font-bold text-lg shrink-0">
                                  {(acc.name || 'C').charAt(0).toUpperCase()}
                                </div>
                                <div className="min-w-0">
                                  <div className="text-sm font-bold text-white truncate">
                                    {acc.name}
                                  </div>
                                  <div className="text-xs text-[#FFF3C4]/85 truncate">
                                    {acc.email || acc.phone}
                                  </div>
                                </div>
                              </div>
                              <span className="text-xs font-track font-bold uppercase tracking-[0.14em] text-[#FFD700] shrink-0 group-hover:translate-x-0.5 transition-transform">
                                Sign In →
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <form onSubmit={handleSignInSubmit} className="space-y-3.5">
                      <div className="relative">
                        <Mail className="w-4 h-4 text-[#D4AF37] absolute left-4 top-1/2 -translate-y-1/2" />
                        <input
                          required
                          type="text"
                          placeholder="Email Address or Mobile Number"
                          value={identifier}
                          onChange={(e) => setIdentifier(e.target.value)}
                          className="w-full pl-11 pr-4 py-3 rounded-xl bg-[#24150E] border border-[#D4AF37]/25 text-sm text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#D4AF37]"
                        />
                      </div>

                      <div className="relative">
                        <Lock className="w-4 h-4 text-[#D4AF37] absolute left-4 top-1/2 -translate-y-1/2" />
                        <input
                          required
                          type={showPassword ? 'text' : 'password'}
                          placeholder="Password"
                          value={signInPassword}
                          onChange={(e) => setSignInPassword(e.target.value)}
                          className="w-full pl-11 pr-11 py-3 rounded-xl bg-[#24150E] border border-[#D4AF37]/25 text-sm text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#D4AF37]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#F5EFE6]/65 hover:text-[#FFF3C4] cursor-pointer"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>

                      <MagneticButton
                        type="submit"
                        variant="gold"
                        className="w-full py-3.5 px-6 text-xs uppercase tracking-[0.22em]"
                      >
                        <LogIn className="w-4 h-4" />
                        <span>Sign In</span>
                      </MagneticButton>
                    </form>

                    <p className="text-center text-xs sm:text-sm text-[#F5EFE6]">
                      New to Coffee Beans By Millennium?{' '}
                      <button
                        type="button"
                        onClick={() => switchMode('signup')}
                        className="text-[#FFD700] font-bold hover:underline cursor-pointer"
                      >
                        Create Account
                      </button>
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <form onSubmit={handleCreateAccountSubmit} className="space-y-3">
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

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                        <div className="relative">
                          <Phone className="w-4 h-4 text-[#D4AF37] absolute left-4 top-1/2 -translate-y-1/2" />
                          <input
                            required
                            type="tel"
                            placeholder="Mobile (+91)"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="w-full pl-11 pr-4 py-3 rounded-xl bg-[#24150E] border border-[#D4AF37]/25 text-sm text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#D4AF37]"
                          />
                        </div>
                      </div>

                      <div className="relative">
                        <Lock className="w-4 h-4 text-[#D4AF37] absolute left-4 top-1/2 -translate-y-1/2" />
                        <input
                          required
                          minLength={4}
                          type={showPassword ? 'text' : 'password'}
                          placeholder="Create Password (min 4 characters)"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full pl-11 pr-11 py-3 rounded-xl bg-[#24150E] border border-[#D4AF37]/25 text-sm text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#D4AF37]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#F5EFE6]/65 hover:text-[#FFF3C4] cursor-pointer"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>

                      <div className="relative">
                        <MapPin className="w-4 h-4 text-[#D4AF37] absolute left-4 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          placeholder="Delivery Address (optional, auto-fills checkout)"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          className="w-full pl-11 pr-4 py-3 rounded-xl bg-[#24150E] border border-[#D4AF37]/25 text-sm text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#D4AF37]"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <input
                          type="text"
                          placeholder="City & State (optional)"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl bg-[#24150E] border border-[#D4AF37]/25 text-sm text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#D4AF37]"
                        />
                        <input
                          type="text"
                          placeholder="PIN Code (optional)"
                          value={pincode}
                          onChange={(e) => setPincode(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl bg-[#24150E] border border-[#D4AF37]/25 text-sm text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#D4AF37]"
                        />
                      </div>

                      <MagneticButton
                        type="submit"
                        variant="gold"
                        className="w-full py-3.5 px-6 text-xs uppercase tracking-[0.22em] mt-1"
                      >
                        <UserPlus className="w-4 h-4" />
                        <span>Create Account &amp; Sign In</span>
                      </MagneticButton>
                    </form>

                    <p className="text-center text-xs sm:text-sm text-[#F5EFE6]">
                      Already have an account on this device?{' '}
                      <button
                        type="button"
                        onClick={() => switchMode('signin')}
                        className="text-[#FFD700] font-bold hover:underline cursor-pointer"
                      >
                        Sign In
                      </button>
                    </p>
                  </div>
                )}

                <div className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-[#2E1B12]/45 border border-[#D4AF37]/20 text-xs text-[#F5EFE6]">
                  <HardDrive className="w-4 h-4 text-[#FFD700] shrink-0" />
                  <span>
                    Saved locally in your device memory—remembers your profile, bag, and purchase
                    history automatically.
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
