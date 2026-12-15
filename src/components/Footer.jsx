import React, { useState } from 'react';
import { ArrowRight, Award, Check, Mail, MapPin, Phone } from 'lucide-react';
import { POLICIES } from '../data/policiesData';
import BrandMark from './BrandMark';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer({ onScrollTo, onOpenPolicy }) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer
      id="contact"
      className="relative bg-[#130A06] border-t border-[#D4AF37]/30 pt-16 pb-10 px-4 sm:px-6 lg:px-10 overflow-hidden"
    >
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[560px] h-[180px] rounded-full bg-[#D4AF37]/6 blur-[120px] pointer-events-none" />
      <div className="max-w-[1600px] mx-auto relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-14 border-b border-[#D4AF37]/15">
          {/* Column 1: BrandMark + Estate Sourcing Badge */}
          <div className="lg:col-span-4 space-y-5">
            <BrandMark variant="footer" />
            <p className="text-base font-medium text-[#F5EFE6] max-w-md leading-relaxed">
              Celebrating the bold soul of Southern India. 100% pure single-origin Robusta coffee
              beans and freshly milled coffee powder crafted for lovers of thick golden crema and
              bold natural caffeine.
            </p>

            {/* Estate Sourcing Badge */}
            <div className="inline-flex items-center gap-3.5 px-5 py-3.5 rounded-2xl glass-mocha">
              <div className="w-10 h-10 rounded-full bg-gold-gradient text-[#1A0F0A] flex items-center justify-center shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <div className="font-track text-xs font-bold uppercase tracking-[0.2em] text-[#FFD700]">
                  Verified Estate Sourcing
                </div>
                <div className="text-sm font-semibold text-[#FFF3C4] flex items-center gap-1.5 mt-0.5">
                  <MapPin className="w-4 h-4 text-[#FFD700] shrink-0" />
                  <span>Wayanad &amp; Travancore (Kerala) • Tamil Nadu</span>
                </div>
              </div>
            </div>
          </div>

          {/* Column 2: Navigation & Policies */}
          <div className="lg:col-span-2 space-y-6">
            <div className="space-y-4">
              <h3 className="font-track text-xs sm:text-sm font-bold uppercase tracking-[0.26em] text-[#FFD700]">
                Explore
              </h3>
              <ul className="space-y-2.5 text-base font-semibold text-white">
                {[
                  { label: 'Our Robusta', href: '#why-robusta' },
                  { label: 'Origin & Terroir', href: '#origin-terroir' },
                  { label: 'Flagship Varieties', href: '#varieties' },
                  { label: 'Quick-Shop', href: '#shop' },
                ].map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={(e) => {
                        e.preventDefault();
                        onScrollTo?.(item.href);
                      }}
                      className="hover:text-[#FFF3C4] transition-colors inline-flex items-center gap-2 group"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] group-hover:bg-[#FFF3C4]" />
                      <span>{item.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3 pt-3 border-t border-[#D4AF37]/20">
              <h3 className="font-track text-xs sm:text-sm font-bold uppercase tracking-[0.24em] text-[#FFD700]">
                Policies
              </h3>
              <ul className="space-y-2.5 text-sm sm:text-base font-semibold text-white">
                {POLICIES.map((policy) => (
                  <li key={policy.id}>
                    <a
                      href={`/?policy=${policy.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenPolicy?.(policy.id);
                      }}
                      className="hover:text-[#FFF3C4] transition-colors inline-flex items-center gap-2 group"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] group-hover:bg-[#FFF3C4]" />
                      <span>{policy.title}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Column 3: Contact Info */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-track text-xs sm:text-sm font-bold uppercase tracking-[0.26em] text-[#FFD700]">
              Contact Us
            </h3>
            <div className="space-y-3">
              <a
                href="mailto:millenniumstore2025@gmail.com"
                className="flex items-start gap-3 p-3.5 rounded-2xl glass-mocha gold-glow-hover group"
              >
                <span className="w-9 h-9 rounded-xl bg-[#1A0F0A]/80 border border-[#D4AF37]/35 flex items-center justify-center text-[#FFD700] shrink-0">
                  <Mail className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="font-track text-[11px] font-bold uppercase tracking-[0.18em] text-[#FFD700]">
                    Email
                  </div>
                  <div className="text-sm sm:text-[15px] font-semibold text-white group-hover:text-[#FFF3C4] transition-colors break-all">
                    millenniumstore2025@gmail.com
                  </div>
                </div>
              </a>

              <a
                href="tel:+918089406346"
                className="flex items-start gap-3 p-3.5 rounded-2xl glass-mocha gold-glow-hover group"
              >
                <span className="w-9 h-9 rounded-xl bg-[#1A0F0A]/80 border border-[#D4AF37]/35 flex items-center justify-center text-[#FFD700] shrink-0">
                  <Phone className="w-4 h-4" />
                </span>
                <div>
                  <div className="font-track text-[11px] font-bold uppercase tracking-[0.18em] text-[#FFD700]">
                    Phone
                  </div>
                  <div className="text-sm sm:text-base font-bold text-white group-hover:text-[#FFF3C4] transition-colors">
                    +91 8089406346
                  </div>
                </div>
              </a>

              <div className="flex items-start gap-3 p-3.5 rounded-2xl glass-mocha">
                <span className="w-9 h-9 rounded-xl bg-[#1A0F0A]/80 border border-[#D4AF37]/35 flex items-center justify-center text-[#FFD700] shrink-0">
                  <MapPin className="w-4 h-4" />
                </span>
                <div>
                  <div className="font-track text-[11px] font-bold uppercase tracking-[0.18em] text-[#FFD700]">
                    Store Address
                  </div>
                  <address className="not-italic text-sm sm:text-[15px] font-semibold text-white leading-snug mt-0.5">
                    Millennium Store, Meencut Po,
                    <br />
                    Munnar 685565
                  </address>
                </div>
              </div>
            </div>
          </div>

          {/* Column 4: Newsletter Signup */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-track text-xs sm:text-sm font-bold uppercase tracking-[0.26em] text-[#FFD700]">
              The Roaster’s Dispatch
            </h3>
            <p className="text-sm sm:text-base font-medium text-[#F5EFE6] leading-relaxed">
              Receive harvest alerts from Wayanad, small-lot Parchment AB releases, and brewing
              ratios directly from our head roaster.
            </p>

            {subscribed ? (
              <div className="p-4 rounded-2xl glass-mocha flex items-center gap-3 text-sm sm:text-base text-[#F3E5AB]">
                <span className="w-7 h-7 rounded-full bg-[#D4AF37]/25 flex items-center justify-center text-[#D4AF37] shrink-0">
                  <Check className="w-4 h-4" />
                </span>
                <span>Welcome to the Millennium Reserve list. Fresh harvest updates await.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col gap-2.5">
                <input
                  id="newsletter-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  aria-label="Email address for newsletter"
                  className="w-full px-5 py-3.5 rounded-full bg-[#24150E] border border-[#D4AF37]/30 text-sm sm:text-base text-white placeholder-[#F5EFE6]/45 focus:outline-none focus:border-[#D4AF37]"
                />
                <button
                  type="submit"
                  className="w-full px-7 py-3.5 rounded-full bg-gold-gradient text-[#1A0F0A] font-semibold text-xs sm:text-sm uppercase tracking-[0.2em] inline-flex items-center justify-center gap-2 hover:shadow-[0_0_24px_rgba(212,175,55,0.45)] transition-shadow cursor-pointer"
                >
                  <span>Join Dispatch</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Bottom Copyright & Legal Links */}
        <div className="pt-8 flex flex-col lg:flex-row items-center justify-between gap-4 text-sm font-semibold text-[#F5EFE6]">
          <div>
            © {CURRENT_YEAR} <strong className="text-[#FFF3C4] font-bold">Coffee Beans</strong> By
            Millennium. All rights reserved.
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs sm:text-sm font-semibold text-[#F5EFE6]">
            {POLICIES.map((policy) => (
              <a
                key={policy.id}
                href={`/?policy=${policy.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onOpenPolicy?.(policy.id);
                }}
                className="hover:text-[#FFF3C4] transition-colors"
              >
                {policy.title}
              </a>
            ))}
          </div>
          <div className="font-track text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFD700]">
            Single-Origin Indian Robusta • Roasted in Small Batches
          </div>
        </div>
      </div>
    </footer>
  );
}
