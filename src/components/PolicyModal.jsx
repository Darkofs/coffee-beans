import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FileText, Mail, MapPin, Phone, X } from 'lucide-react';
import { POLICIES, POLICY_CONTACT } from '../data/policiesData';

export default function PolicyModal({ activePolicyId, onSelectPolicy, onClose }) {
  const isOpen = Boolean(activePolicyId);
  const current = POLICIES.find((p) => p.id === activePolicyId) || POLICIES[0];

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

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
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.25 }}
            className="relative z-10 w-full max-w-3xl max-h-[88vh] flex flex-col rounded-3xl bg-[#1A0F0A] border border-[#D4AF37]/40 shadow-[0_30px_90px_rgba(0,0,0,0.9)] overflow-hidden"
            role="dialog"
            aria-modal="true"
            aria-label={current.title}
          >
            {/* Header + Policy Switcher Tabs */}
            <div className="px-5 sm:px-8 pt-5 pb-4 border-b border-[#D4AF37]/20 bg-[#24150E]/85">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#2E1B12] border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37] shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-track text-[10px] uppercase tracking-[0.26em] text-[#D4AF37]">
                      Millennium Coffee • Legal &amp; Store Policies
                    </span>
                    <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-white leading-tight mt-0.5">
                      {current.title}
                    </h2>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="w-9 h-9 rounded-full bg-[#2E1B12] border border-[#D4AF37]/30 flex items-center justify-center text-[#F3E5AB] hover:border-[#D4AF37] cursor-pointer shrink-0"
                  aria-label="Close policy dialog"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Tabs */}
              <div className="mt-4 flex flex-wrap gap-2">
                {POLICIES.map((policy) => {
                  const active = policy.id === current.id;
                  return (
                    <button
                      key={policy.id}
                      type="button"
                      onClick={() => onSelectPolicy(policy.id)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                        active
                          ? 'bg-gold-gradient text-[#1A0F0A] border-[#D4AF37] font-semibold'
                          : 'bg-[#1A0F0A]/70 border-[#D4AF37]/25 text-[#F5EFE6]/80 hover:border-[#D4AF37]/60 hover:text-[#F3E5AB]'
                      }`}
                    >
                      {policy.title}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scrollable Policy Body */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-6 space-y-5 text-sm sm:text-base text-[#F5EFE6]/85 leading-relaxed">
              <div className="inline-block px-3 py-1 rounded-full bg-[#2E1B12] border border-[#D4AF37]/25 text-xs text-[#F3E5AB]">
                Last Updated: {current.lastUpdated}
              </div>

              <p>{current.intro}</p>

              <div className="space-y-4">
                {current.sections.map((section) => (
                  <div
                    key={section.heading}
                    className="p-4 sm:p-5 rounded-2xl bg-[#24150E]/75 border border-[#D4AF37]/15 space-y-2"
                  >
                    <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#F3E5AB]">
                      {section.heading}
                    </h3>
                    {section.body && <p className="text-sm sm:text-base">{section.body}</p>}
                    {section.bullets && (
                      <ul className="space-y-2 text-sm sm:text-base list-disc pl-5 marker:text-[#D4AF37]">
                        {section.bullets.map((item, idx) => (
                          <li key={idx}>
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
                  </div>
                ))}
              </div>

              {/* Contact Information Box */}
              <div className="p-4 sm:p-5 rounded-2xl glass-mocha space-y-2.5">
                <div className="font-track text-[10px] uppercase tracking-[0.24em] text-[#D4AF37]">
                  Contact Information
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm">
                  <a
                    href={`mailto:${POLICY_CONTACT.email}`}
                    className="flex items-center gap-2 text-[#F3E5AB] hover:underline break-all"
                  >
                    <Mail className="w-4 h-4 text-[#D4AF37] shrink-0" />
                    <span>{POLICY_CONTACT.email}</span>
                  </a>
                  <a
                    href="tel:+918089406346"
                    className="flex items-center gap-2 text-[#F3E5AB] hover:underline"
                  >
                    <Phone className="w-4 h-4 text-[#D4AF37] shrink-0" />
                    <span>{POLICY_CONTACT.phone}</span>
                  </a>
                  <div className="flex items-start gap-2 text-[#F5EFE6]/90">
                    <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                    <span>{POLICY_CONTACT.address}</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
