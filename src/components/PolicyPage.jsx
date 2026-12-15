import React, { useEffect } from 'react';
import { ArrowLeft, FileText, Mail, MapPin, Phone, Snowflake } from 'lucide-react';
import { POLICIES, POLICY_CONTACT } from '../data/policiesData';
import BrandMark from './BrandMark';
import CremaScrollBar from './CremaScrollBar';

export default function PolicyPage({
  initialPolicyId,
  onSelectPolicy,
  onBack,
  onScrollToTop,
  snowEnabled,
  onToggleSnow,
}) {
  const current = POLICIES.find((p) => p.id === initialPolicyId) || POLICIES[0];

  useEffect(() => {
    const prevTitle = document.title;
    document.title = `${current.title} — Coffee Beans By Millennium`;
    return () => {
      document.title = prevTitle;
    };
  }, [current.title]);

  const handleSelectPolicy = (policyId) => {
    onSelectPolicy?.(policyId);
    onScrollToTop?.();
  };

  return (
    <div className="min-h-[100dvh] bg-[#1A0F0A] text-[#F5EFE6] flex flex-col">
      <CremaScrollBar />

      {/* Top Sticky Bar with Prominent Back Button */}
      <header className="sticky top-[3px] z-50 glass-espresso py-2.5 sm:py-3 px-3 sm:px-6 lg:px-10">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2.5">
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
              onClick={onBack}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-6 py-2.5 sm:py-3 rounded-full bg-gold-gradient text-[#1A0F0A] font-semibold text-xs sm:text-sm uppercase tracking-[0.12em] sm:tracking-[0.16em] shadow-[0_8px_24px_rgba(212,175,55,0.3)] hover:shadow-[0_12px_32px_rgba(212,175,55,0.5)] transition-shadow cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>Back to Store</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Full-Screen Policy Reading Layout */}
      <main className="flex-1 py-8 sm:py-14 px-4 sm:px-6 lg:px-10">
        <div className="max-w-5xl mx-auto space-y-7">
          {/* Header & Policy Switcher */}
          <div className="glass-mocha rounded-3xl p-6 sm:p-10 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2.5 text-xs font-track font-bold uppercase tracking-[0.26em] text-[#FFD700]">
                <FileText className="w-4 h-4" />
                <span>Millennium Coffee • Legal &amp; Store Policies</span>
              </div>
              <span className="px-3.5 py-1 rounded-full bg-[#1A0F0A]/85 border border-[#D4AF37]/40 text-xs font-bold text-[#FFF3C4]">
                Last Updated: {current.lastUpdated}
              </span>
            </div>

            <h1 className="font-serif italic font-bold text-4xl sm:text-5xl lg:text-6xl text-white">
              {current.title}
            </h1>

            <p className="text-base sm:text-lg font-medium text-[#F5EFE6] leading-relaxed">
              {current.intro}
            </p>

            {/* Policy Tabs */}
            <div className="pt-2 flex flex-wrap gap-2.5">
              {POLICIES.map((policy) => {
                const active = policy.id === current.id;
                return (
                  <button
                    key={policy.id}
                    type="button"
                    onClick={() => handleSelectPolicy(policy.id)}
                    className={`px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
                      active
                        ? 'bg-gold-gradient text-[#1A0F0A] border-[#D4AF37] shadow-[0_0_20px_rgba(212,175,55,0.3)]'
                        : 'bg-[#1A0F0A]/75 border-[#D4AF37]/30 text-white hover:border-[#D4AF37]/65 hover:text-[#FFF3C4]'
                    }`}
                  >
                    {policy.title}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Policy Sections */}
          <div className="space-y-5">
            {current.sections.map((section, idx) => (
              <section
                key={section.heading}
                className="glass-mocha rounded-3xl p-6 sm:p-8 space-y-3"
              >
                <div className="flex items-baseline gap-3">
                  <span className="font-track text-xs text-[#D4AF37]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h2 className="font-serif italic font-bold text-2xl sm:text-3xl text-[#FFF3C4]">
                    {section.heading}
                  </h2>
                </div>

                {section.body && (
                  <p className="text-sm sm:text-base font-medium text-[#F5EFE6] leading-relaxed">
                    {section.body}
                  </p>
                )}

                {section.bullets && (
                  <ul className="space-y-2.5 text-sm sm:text-base font-medium text-[#F5EFE6] leading-relaxed list-disc pl-5 marker:text-[#D4AF37]">
                    {section.bullets.map((item, bIdx) => (
                      <li key={bIdx}>
                        {item.label ? (
                          <>
                            <strong className="text-white">{item.label}:</strong> {item.text}
                          </>
                        ) : (
                          item.text
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          {/* Contact Information */}
          <div className="glass-mocha rounded-3xl p-6 sm:p-8 space-y-4">
            <div className="font-track text-xs font-bold uppercase tracking-[0.26em] text-[#FFD700]">
              Contact Information
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm sm:text-base font-semibold">
              <a
                href={`mailto:${POLICY_CONTACT.email}`}
                className="flex items-center gap-3 p-4 rounded-2xl bg-[#1A0F0A]/75 border border-[#D4AF37]/25 text-[#FFF3C4] hover:border-[#D4AF37] transition-colors break-all"
              >
                <Mail className="w-4 h-4 text-[#FFD700] shrink-0" />
                <span>{POLICY_CONTACT.email}</span>
              </a>
              <a
                href="tel:+918089406346"
                className="flex items-center gap-3 p-4 rounded-2xl bg-[#1A0F0A]/75 border border-[#D4AF37]/25 text-[#FFF3C4] hover:border-[#D4AF37] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#FFD700] shrink-0" />
                <span>{POLICY_CONTACT.phone}</span>
              </a>
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#1A0F0A]/75 border border-[#D4AF37]/25 text-white">
                <MapPin className="w-4 h-4 text-[#FFD700] shrink-0 mt-1" />
                <span>{POLICY_CONTACT.address}</span>
              </div>
            </div>
          </div>

          {/* Bottom Back Button for convenient return after reading */}
          <div className="pt-2 pb-6 flex justify-center">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full glass-mocha gold-glow-hover text-sm font-semibold uppercase tracking-[0.2em] text-[#F3E5AB] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-[#D4AF37]" />
              <span>Return to Storefront</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
