import React, { Suspense, lazy, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Flame, Globe2, Mountain, Sparkles, Zap } from 'lucide-react';
import { FLAVOR_WHEEL_NOTES, ROBUSTA_PILLARS } from '../data/coffeeData';
import MaskedReveal from './MaskedReveal';

const GrinderHopper3D = lazy(() => import('./GrinderHopper3D'));

const PILLAR_ICONS = [Globe2, Zap, Sparkles, Mountain];

export default function WhyRobustaSection({ hopperMouthRef, impactCount = 0 }) {
  const [activePillar, setActivePillar] = useState(0);
  const [selectedFlavor, setSelectedFlavor] = useState('roast');
  const [robustaRatio, setRobustaRatio] = useState(100);
  const [visualMode, setVisualMode] = useState('hopper'); // 'hopper' | 'gallery'

  const current = ROBUSTA_PILLARS[activePillar];
  const activeFlavorObj =
    FLAVOR_WHEEL_NOTES.find((f) => f.id === selectedFlavor) || FLAVOR_WHEEL_NOTES[1];

  const blendLabel =
    robustaRatio === 100
      ? 'Pure Single-Origin Robusta — Maximum Crema & Caffeine Punch'
      : robustaRatio >= 60
        ? `${robustaRatio}% Robusta / ${100 - robustaRatio}% Arabica — Bold Espresso & Thick Tiger Striping`
        : `${robustaRatio}% Robusta / ${100 - robustaRatio}% Arabica — Balanced Café Blend with Caramelized Sweetness`;

  return (
    <section
      id="why-robusta"
      className="relative bg-gradient-to-b from-[#1A0F0A] via-[#24150E] to-[#1A0F0A] py-16 lg:py-24 overflow-hidden"
    >
      {/* Subtle Ambient Gold Aura */}
      <div className="absolute top-1/4 right-0 w-[480px] h-[480px] rounded-full bg-[#D4AF37]/5 blur-[150px] pointer-events-none" />

      {/* Split-Screen Showcase (Click-driven Pillars) */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 relative z-20">
        <div className="mb-8 lg:mb-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#D4AF37]/15">
          <div>
            <MaskedReveal>
              <span className="font-track text-xs sm:text-sm font-bold uppercase tracking-[0.35em] text-[#FFD700]">
                01 • The Anatomy of Strength
              </span>
            </MaskedReveal>
            <MaskedReveal delay={0.08}>
              <h2 className="mt-2 font-serif italic font-bold text-4xl sm:text-5xl lg:text-6xl text-white">
                Why <span className="text-gold-gradient">Indian Robusta?</span>
              </h2>
            </MaskedReveal>
          </div>
          <MaskedReveal delay={0.14}>
            <p className="max-w-2xl text-[#F5EFE6] font-medium text-base sm:text-lg leading-relaxed">
              Revered by master roasters across Milan and Bengaluru alike—explore the four
              defining pillars that elevate our single-origin Robusta into an unapologetic daily ritual.
            </p>
          </MaskedReveal>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
          {/* Left Column: Interactive Stepper + Active Specification Copy */}
          <div className="lg:col-span-6 space-y-5">
            {/* Stepper Pills */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
              {ROBUSTA_PILLARS.map((pillar, idx) => {
                const Icon = PILLAR_ICONS[idx];
                const isActive = activePillar === idx;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    onClick={() => setActivePillar(idx)}
                    className={`text-left px-4 py-3.5 rounded-2xl border transition-all duration-300 cursor-pointer flex items-center gap-3 ${
                      isActive
                        ? 'glass-mocha border-[#D4AF37] shadow-[0_0_24px_rgba(212,175,55,0.22)]'
                        : 'bg-[#2E1B12]/30 border-[#D4AF37]/15 hover:border-[#D4AF37]/40'
                    }`}
                  >
                    <span
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        isActive
                          ? 'bg-gold-gradient text-[#1A0F0A]'
                          : 'bg-[#1A0F0A]/60 text-[#D4AF37]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="font-track text-[11px] font-bold tracking-[0.2em] text-[#FFD700]">
                        {pillar.index}
                      </div>
                      <div className="text-sm font-bold text-white truncate">
                        {pillar.title.split('&')[0].trim()}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Pillar Detail Card */}
            <div className="glass-mocha rounded-3xl p-6 sm:p-8 min-h-[280px] flex flex-col justify-between relative overflow-hidden">
              <div className="absolute -right-12 -top-12 w-40 h-40 rounded-full bg-[#D4AF37]/10 blur-3xl pointer-events-none" />

              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-track text-xs font-bold uppercase tracking-[0.24em] text-[#FFD700]">
                      {current.index} — {current.eyebrow}
                    </span>
                    <span className="font-track text-xs font-bold px-3 py-1 rounded-full bg-[#1A0F0A]/80 border border-[#D4AF37]/35 text-[#FFF3C4] whitespace-nowrap shrink-0">
                      {activePillar + 1} / {ROBUSTA_PILLARS.length}
                    </span>
                  </div>

                  <h3 className="mt-2.5 font-serif italic font-bold text-3xl sm:text-4xl text-white leading-tight">
                    {current.title}
                  </h3>
                  <p className="mt-1.5 text-base sm:text-lg font-bold text-[#FFF3C4]">
                    {current.subtitle}
                  </p>
                  <p className="mt-3 text-sm sm:text-base font-medium text-[#F5EFE6] leading-relaxed">
                    {current.description}
                  </p>

                  {/* Metrics Grid */}
                  <div className="mt-5 pt-4 border-t border-[#D4AF37]/20 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                    {current.metrics.map((m) => (
                      <div key={m.label}>
                        <div className="font-serif italic font-bold text-xl sm:text-2xl text-gold-gradient">
                          {m.value}
                        </div>
                        <div className="font-track text-[11px] font-bold uppercase tracking-[0.12em] text-[#F5EFE6] mt-0.5">
                          {m.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Right Column: Interactive 3D Grinder Hopper (Bean Landing Target) + Estate Gallery Toggle */}
          <div className="lg:col-span-6 flex flex-col items-center">
            {visualMode === 'hopper' ? (
              <div className="relative w-full max-w-[460px] flex flex-col items-center justify-center py-2">
                <div className="relative w-full">
                  <div
                    ref={hopperMouthRef}
                    className="pointer-events-none absolute top-[15%] left-1/2 -translate-x-1/2 h-[22%] w-[52%]"
                    aria-hidden="true"
                  />
                  <Suspense fallback={<div className="w-full max-w-[440px] aspect-[10/11] mx-auto" />}>
                    <GrinderHopper3D impactTrigger={impactCount} />
                  </Suspense>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5">
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/30 bg-[#1A0F0A]/80 px-4 py-2 text-[11px] font-track font-bold tracking-[0.16em] uppercase text-[#FFF3C4]">
                    <span className="h-2 w-2 rounded-full bg-[#FFD700] shadow-[0_0_8px_#FFD700]" />
                    <span>Smoked Glass &amp; Brushed Brass Hopper</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setVisualMode('gallery')}
                    className="rounded-full border border-[#D4AF37]/35 bg-[#2E1B12]/70 px-3.5 py-2 text-[11px] font-track font-bold uppercase tracking-[0.14em] text-[#FFD700] hover:border-[#D4AF37] cursor-pointer"
                  >
                    View Estate Photos
                  </button>
                </div>
              </div>
            ) : (
              <div className="w-full space-y-3">
                <div className="relative rounded-3xl overflow-hidden border border-[#D4AF37]/30 bg-[#1A0F0A] shadow-[0_24px_70px_rgba(0,0,0,0.75)] aspect-[4/3] lg:aspect-[16/11]">
                  <div
                    ref={hopperMouthRef}
                    className="pointer-events-none absolute top-[15%] left-1/2 -translate-x-1/2 h-[22%] w-[52%]"
                    aria-hidden="true"
                  />
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={current.image}
                      src={current.image}
                      alt={current.title}
                      loading="lazy"
                      decoding="async"
                      initial={{ opacity: 0, scale: 1.05 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.45, ease: 'easeOut' }}
                      className="w-full h-full object-cover"
                    />
                  </AnimatePresence>

                  <div className="absolute inset-0 bg-gradient-to-t from-[#1A0F0A] via-[#1A0F0A]/20 to-transparent" />

                  <div className="absolute bottom-0 inset-x-0 p-6 flex items-end justify-between gap-4">
                    <div>
                      <div className="font-track text-xs font-bold uppercase tracking-[0.26em] text-[#FFD700]">
                        Millennium Roast Standard
                      </div>
                      <div className="font-serif italic font-bold text-2xl sm:text-3xl text-white mt-0.5">
                        {current.title}
                      </div>
                    </div>
                    <div className="flex gap-2 pb-1">
                      {ROBUSTA_PILLARS.map((p, idx) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setActivePillar(idx)}
                          aria-label={`Select pillar ${idx + 1}`}
                          className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                            idx === activePillar
                              ? 'w-8 bg-[#D4AF37]'
                              : 'w-2.5 bg-[#F5EFE6]/30 hover:bg-[#F5EFE6]/60'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisualMode('hopper')}
                    className="rounded-full border border-[#D4AF37]/40 bg-[#2E1B12]/70 px-4 py-2 text-[11px] font-track font-bold uppercase tracking-[0.14em] text-[#FFD700] hover:border-[#D4AF37] cursor-pointer"
                  >
                    Switch to 3D Grinder Animation
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Wide Interactive Flavor Profile & Arabica Blend Synergy */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 mt-14 lg:mt-18 relative z-20">
        <div className="glass-mocha rounded-3xl p-6 sm:p-8 lg:p-10 relative overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.5)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
            {/* Left: Interactive Flavor Notes Wheel / Cards */}
            <div className="lg:col-span-7">
              <div className="flex items-center gap-2 text-[#FFD700] font-track text-xs font-bold uppercase tracking-[0.26em]">
                <Flame className="w-4 h-4" />
                <span>Interactive Flavor Architecture</span>
              </div>
              <h3 className="mt-2 font-serif italic font-bold text-3xl sm:text-4xl text-white">
                Taste the <span className="text-gold-gradient">Robusta Signature</span>
              </h3>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {FLAVOR_WHEEL_NOTES.map((note) => {
                  const active = note.id === selectedFlavor;
                  return (
                    <button
                      key={note.id}
                      type="button"
                      onClick={() => setSelectedFlavor(note.id)}
                      className={`p-4 rounded-2xl border text-left transition-all duration-300 cursor-pointer ${
                        active
                          ? 'bg-[#1A0F0A]/90 border-[#D4AF37] shadow-[0_0_24px_rgba(212,175,55,0.22)]'
                          : 'bg-[#1A0F0A]/45 border-[#D4AF37]/15 hover:border-[#D4AF37]/45'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-track text-[11px] font-bold uppercase tracking-[0.18em] text-[#FFD700]">
                          Intensity
                        </span>
                        <span className="font-serif italic font-bold text-lg sm:text-xl text-[#FFF3C4]">
                          {note.intensity}%
                        </span>
                      </div>
                      <div className="mt-2 font-serif italic font-bold text-lg sm:text-xl text-white leading-snug">
                        {note.title}
                      </div>
                      <div className="mt-3 h-1.5 w-full rounded-full bg-[#2E1B12] overflow-hidden">
                        <div
                          className="h-full bg-gold-gradient rounded-full"
                          style={{ width: `${note.intensity}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Selected Flavor Description & Sub-notes */}
              <motion.div
                key={activeFlavorObj.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-4 sm:p-5 rounded-2xl bg-[#1A0F0A]/75 border border-[#D4AF37]/25"
              >
                <p className="text-sm sm:text-base font-medium text-white leading-relaxed">
                  {activeFlavorObj.description}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {activeFlavorObj.notes.map((tag) => (
                    <span
                      key={tag}
                      className="px-3.5 py-1 rounded-full text-xs sm:text-sm font-semibold bg-[#2E1B12] border border-[#D4AF37]/40 text-[#FFF3C4]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Right: Arabica Blend Synergy Interactive Dial */}
            <div className="lg:col-span-5 bg-[#1A0F0A]/80 border border-[#D4AF37]/30 rounded-2xl p-6 sm:p-7">
              <span className="font-track text-xs font-bold uppercase tracking-[0.24em] text-[#FFD700]">
                Master Roaster Synergy
              </span>
              <h4 className="mt-2 font-serif italic font-bold text-2xl sm:text-3xl text-white">
                Pairing with Arabica
              </h4>
              <p className="mt-2 text-sm sm:text-base font-medium text-[#F5EFE6] leading-relaxed">
                Slide to explore how adding Indian Robusta transforms an Arabica blend into a
                velvety, high-crema espresso powerhouse.
              </p>

              <div className="mt-5">
                <div className="flex justify-between text-xs font-track font-bold uppercase tracking-[0.14em] text-[#FFF3C4] mb-2">
                  <span>20% Robusta</span>
                  <span className="text-[#FFD700]">{robustaRatio}% Robusta</span>
                  <span>100% Pure</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={100}
                  step={10}
                  value={robustaRatio}
                  onChange={(e) => setRobustaRatio(Number(e.target.value))}
                  aria-label="Robusta to Arabica blend percentage"
                  className="w-full accent-[#D4AF37] cursor-pointer"
                />
              </div>

              <div className="mt-5 p-4 rounded-xl bg-[#2E1B12]/80 border border-[#D4AF37]/25">
                <div className="text-sm font-bold text-[#FFF3C4]">{blendLabel}</div>
                <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-[#F5EFE6] block text-xs font-semibold">Crema Volume</span>
                    <span className="text-white font-bold">
                      {Math.round(55 + robustaRatio * 0.43)}% Richness
                    </span>
                  </div>
                  <div>
                    <span className="text-[#F5EFE6] block text-xs font-semibold">Caffeine Kick</span>
                    <span className="text-gold-gradient font-bold">
                      {(1.35 + (robustaRatio / 100) * 1.35).toFixed(2)}% Natural
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
