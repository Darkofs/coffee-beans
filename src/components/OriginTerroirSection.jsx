import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Compass, Droplets, Flame, MapPin, Mountain, Zap } from 'lucide-react';
import { TERROIR_REGIONS } from '../data/coffeeData';
import MaskedReveal from './MaskedReveal';

gsap.registerPlugin(ScrollTrigger);

export default function OriginTerroirSection() {
  const sectionRef = useRef(null);
  const [selectedRegion, setSelectedRegion] = useState(TERROIR_REGIONS[0]);
  const [counters, setCounters] = useState({
    altitude: 0,
    roastTemp: 0,
    caffeineMg: 0,
  });

  useEffect(() => {
    const targetObj = { altitude: 0, roastTemp: 0, caffeineMg: 0 };

    const ctx = gsap.context(() => {
      gsap.to(targetObj, {
        altitude: 900,
        roastTemp: 228,
        caffeineMg: 195,
        duration: 1.5,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
        onUpdate: () => {
          setCounters({
            altitude: Math.round(targetObj.altitude),
            roastTemp: Math.round(targetObj.roastTemp),
            caffeineMg: Math.round(targetObj.caffeineMg),
          });
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="origin-terroir"
      ref={sectionRef}
      className="relative py-16 lg:py-24 bg-[#1A0F0A] overflow-hidden"
    >
      {/* Ambient radial gold backdrop */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[580px] h-[580px] rounded-full bg-[#D4AF37]/6 blur-[150px] pointer-events-none" />

      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 relative z-20">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8 lg:mb-10 pb-6 border-b border-[#D4AF37]/15">
          <div>
            <MaskedReveal>
              <span className="font-track text-xs sm:text-sm font-bold uppercase tracking-[0.35em] text-[#FFD700]">
                02 • Origin &amp; Terroir
              </span>
            </MaskedReveal>
            <MaskedReveal delay={0.08}>
              <h2 className="mt-2 font-serif italic font-bold text-4xl sm:text-5xl lg:text-6xl text-white">
                Western Ghats:{' '}
                <span className="text-gold-gradient">Kerala &amp; Tamil Nadu</span>
              </h2>
            </MaskedReveal>
          </div>
          <MaskedReveal delay={0.14}>
            <p className="max-w-xl text-base sm:text-lg font-medium text-[#F5EFE6] leading-relaxed">
              Click any heritage growing belt on our golden topographic map to inspect elevation,
              monsoon rainfall, soil richness, and roast terroir.
            </p>
          </MaskedReveal>
        </div>

        {/* Scroll-Triggered Counters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-7">
          <div className="glass-mocha rounded-2xl p-4 sm:p-5 flex items-center gap-4 gold-glow-hover">
            <div className="w-12 h-12 rounded-xl bg-[#1A0F0A]/80 border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37] shrink-0">
              <Mountain className="w-6 h-6" />
            </div>
            <div>
              <div className="font-serif italic font-bold text-3xl sm:text-4xl text-gold-gradient">
                450–{counters.altitude}m
              </div>
              <div className="font-track text-xs font-bold uppercase tracking-[0.18em] text-[#F5EFE6] mt-0.5">
                Estate Elevation (ASL)
              </div>
            </div>
          </div>

          <div className="glass-mocha rounded-2xl p-4 sm:p-5 flex items-center gap-4 gold-glow-hover">
            <div className="w-12 h-12 rounded-xl bg-[#1A0F0A]/80 border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37] shrink-0">
              <Flame className="w-6 h-6" />
            </div>
            <div>
              <div className="font-serif italic font-bold text-3xl sm:text-4xl text-white">
                {counters.roastTemp}°C
              </div>
              <div className="font-track text-xs font-bold uppercase tracking-[0.18em] text-[#F5EFE6] mt-0.5">
                Roast Level • Dark City+
              </div>
            </div>
          </div>

          <div className="glass-mocha rounded-2xl p-4 sm:p-5 flex items-center gap-4 gold-glow-hover">
            <div className="w-12 h-12 rounded-xl bg-[#1A0F0A]/80 border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37] shrink-0">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <div className="font-serif italic font-bold text-3xl sm:text-4xl text-gold-gradient">
                {counters.caffeineMg} mg
              </div>
              <div className="font-track text-xs font-bold uppercase tracking-[0.18em] text-[#F5EFE6] mt-0.5">
                Caffeine Intensity / Double Shot
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Map + Region Details Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Stylized Golden Topographic Map of Southern India */}
          <div className="lg:col-span-6 glass-mocha rounded-3xl p-5 sm:p-7 relative overflow-hidden flex flex-col justify-between min-h-[380px]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-track font-bold uppercase tracking-[0.16em] sm:tracking-[0.22em] text-[#FFF3C4]">
                <Compass className="w-4 h-4 text-[#FFD700] shrink-0" />
                <span>South Indian Coffee Belt</span>
              </div>
              <span className="text-[11px] sm:text-xs font-track font-bold uppercase tracking-[0.14em] sm:tracking-[0.18em] text-[#FFD700]">
                11.6° N • 76.1° E
              </span>
            </div>

            <div className="relative my-3 flex-1 flex items-center justify-center">
              <svg
                viewBox="0 0 460 470"
                className="w-full max-w-[390px] h-auto drop-shadow-[0_18px_40px_rgba(0,0,0,0.65)]"
                role="img"
                aria-label="Interactive topographic map of Kerala and Tamil Nadu coffee estates"
              >
                <defs>
                  <linearGradient id="coastGold" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#F3E5AB" stopOpacity="0.8" />
                    <stop offset="50%" stopColor="#D4AF37" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#8D611B" stopOpacity="0.35" />
                  </linearGradient>
                  <linearGradient id="landFill" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#2E1B12" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="#1A0F0A" stopOpacity="0.95" />
                  </linearGradient>
                  <radialGradient id="ghatsGlow" cx="50%" cy="60%" r="50%">
                    <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Grid Latitude / Longitude lines */}
                <g stroke="#D4AF37" strokeOpacity="0.08" strokeDasharray="4 6">
                  <line x1="20" y1="120" x2="440" y2="120" />
                  <line x1="20" y1="240" x2="440" y2="240" />
                  <line x1="20" y1="360" x2="440" y2="360" />
                  <line x1="140" y1="20" x2="140" y2="450" />
                  <line x1="260" y1="20" x2="260" y2="450" />
                  <line x1="380" y1="20" x2="380" y2="450" />
                </g>

                {/* Stylized Peninsular South India Silhouette */}
                <path
                  d="M115 45 L335 45 L370 110 L358 175 L340 230 L328 290 L292 360 L265 425 L252 442 L236 420 L212 365 L190 300 L166 238 L148 165 L122 100 Z"
                  fill="url(#landFill)"
                  stroke="url(#coastGold)"
                  strokeWidth="2"
                />

                {/* Topographic Elevation Contours along Western Ghats */}
                <g fill="none" stroke="#D4AF37">
                  <path
                    d="M168 180 C180 230, 195 275, 215 335 C226 365, 238 395, 250 422"
                    strokeOpacity="0.45"
                    strokeWidth="2.2"
                    strokeDasharray="6 4"
                  />
                  <ellipse
                    cx="228"
                    cy="308"
                    rx="72"
                    ry="112"
                    transform="rotate(-12 228 308)"
                    strokeOpacity="0.2"
                    strokeWidth="1"
                  />
                  <ellipse
                    cx="228"
                    cy="308"
                    rx="48"
                    ry="80"
                    transform="rotate(-12 228 308)"
                    strokeOpacity="0.28"
                    strokeWidth="1"
                  />
                  <ellipse
                    cx="228"
                    cy="308"
                    rx="25"
                    ry="46"
                    transform="rotate(-12 228 308)"
                    strokeOpacity="0.38"
                    strokeWidth="1"
                  />
                </g>

                {/* Glow under estates */}
                <circle cx="242" cy="312" r="110" fill="url(#ghatsGlow)" />

                {/* Subtle State Labels */}
                <text
                  x="130"
                  y="335"
                  fill="#F3E5AB"
                  fillOpacity="0.55"
                  fontSize="11"
                  letterSpacing="4"
                  fontFamily="Montserrat, sans-serif"
                >
                  KERALA
                </text>
                <text
                  x="295"
                  y="245"
                  fill="#F3E5AB"
                  fillOpacity="0.55"
                  fontSize="11"
                  letterSpacing="4"
                  fontFamily="Montserrat, sans-serif"
                >
                  TAMIL NADU
                </text>

                {/* Interactive Estate Pins */}
                {TERROIR_REGIONS.map((region) => {
                  const isSelected = selectedRegion.id === region.id;
                  const { x, y } = region.coordinates;
                  return (
                    <g
                      key={region.id}
                      className="cursor-pointer group"
                      onClick={() => setSelectedRegion(region)}
                      role="button"
                      tabIndex={0}
                      aria-label={`Inspect ${region.name}, ${region.state}`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedRegion(region);
                        }
                      }}
                    >
                      {isSelected && (
                        <circle
                          cx={x}
                          cy={y}
                          r="22"
                          fill="none"
                          stroke="#D4AF37"
                          strokeWidth="1.5"
                          className="animate-pulse-ring"
                          style={{ transformOrigin: `${x}px ${y}px` }}
                        />
                      )}

                      <circle
                        cx={x}
                        cy={y}
                        r={isSelected ? 12 : 8}
                        fill={isSelected ? '#D4AF37' : '#2E1B12'}
                        stroke="#F3E5AB"
                        strokeWidth={isSelected ? 2.5 : 1.5}
                      />
                      <circle
                        cx={x}
                        cy={y}
                        r={isSelected ? 4 : 3}
                        fill={isSelected ? '#1A0F0A' : '#D4AF37'}
                      />

                      {/* Floating Pill Label */}
                      <g
                        transform={`translate(${region.id === 'tamilnadu' ? x + 16 : x - 102}, ${
                          y - 12
                        })`}
                      >
                        <rect
                          width="88"
                          height="24"
                          rx="12"
                          fill={isSelected ? '#D4AF37' : '#1A0F0A'}
                          fillOpacity={isSelected ? 0.96 : 0.85}
                          stroke="#D4AF37"
                          strokeOpacity={isSelected ? 1 : 0.4}
                        />
                        <text
                          x="44"
                          y="15.5"
                          textAnchor="middle"
                          fontSize="9.5"
                          fontWeight="600"
                          fill={isSelected ? '#1A0F0A' : '#F3E5AB'}
                          fontFamily="Plus Jakarta Sans, sans-serif"
                        >
                          {region.name === 'Tamil Nadu Estates' ? 'Tamil Nadu' : region.name}
                        </text>
                      </g>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#D4AF37]/20 text-xs sm:text-sm font-semibold text-[#F5EFE6]">
              <span>Arabian Sea Coast • Monsoon Belt</span>
              <span className="text-[#FFD700] font-bold">Select a Golden Pin to Explore</span>
            </div>
          </div>

          {/* Right Column: Estate Tabs + Deep Terroir Card */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            {/* Region Switcher Tabs */}
            <div className="grid grid-cols-3 gap-3">
              {TERROIR_REGIONS.map((region) => {
                const active = selectedRegion.id === region.id;
                return (
                  <button
                    key={region.id}
                    type="button"
                    onClick={() => setSelectedRegion(region)}
                    className={`px-4 py-3.5 rounded-2xl border text-left transition-all duration-300 cursor-pointer ${
                      active
                        ? 'glass-mocha border-[#D4AF37] shadow-[0_0_24px_rgba(212,175,55,0.22)]'
                        : 'bg-[#2E1B12]/35 border-[#D4AF37]/15 hover:border-[#D4AF37]/45'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-[11px] font-track font-bold uppercase tracking-[0.16em] text-[#FFD700]">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{region.state.split(' ')[0]}</span>
                    </div>
                    <div className="mt-1 font-serif italic font-bold text-lg sm:text-xl text-white truncate">
                      {region.name}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Region Specification Card */}
            <motion.div
              key={selectedRegion.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28 }}
              className="glass-mocha rounded-3xl p-6 sm:p-8 flex-1 flex flex-col justify-between"
            >
              <div>
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1A0F0A]/80 border border-[#D4AF37]/40 text-[11px] font-track font-bold uppercase tracking-[0.22em] text-[#FFF3C4]">
                  {selectedRegion.badge}
                </div>

                <h3 className="mt-3 font-serif italic font-bold text-3xl sm:text-4xl text-white">
                  {selectedRegion.name},{' '}
                  <span className="text-gold-gradient">
                    {selectedRegion.state}
                  </span>
                </h3>

                <p className="mt-3 text-sm sm:text-base font-medium text-[#F5EFE6] leading-relaxed">
                  {selectedRegion.description}
                </p>
              </div>

              <div className="mt-5 space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-4 rounded-2xl bg-[#1A0F0A]/70 border border-[#D4AF37]/25">
                    <div className="text-[11px] font-track font-bold uppercase tracking-[0.18em] text-[#FFD700]">
                      Altitude
                    </div>
                    <div className="mt-1 font-serif italic font-bold text-xl sm:text-2xl text-white">
                      {selectedRegion.altitude}
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#1A0F0A]/70 border border-[#D4AF37]/25">
                    <div className="flex items-center gap-1.5 text-[11px] font-track font-bold uppercase tracking-[0.18em] text-[#FFD700]">
                      <Droplets className="w-3.5 h-3.5" />
                      <span>Rainfall</span>
                    </div>
                    <div className="mt-1 font-serif italic font-bold text-xl sm:text-2xl text-white">
                      {selectedRegion.rainfall}
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#1A0F0A]/70 border border-[#D4AF37]/25">
                    <div className="text-[11px] font-track font-bold uppercase tracking-[0.18em] text-[#FFD700]">
                      Soil Profile
                    </div>
                    <div className="mt-1 text-sm sm:text-base font-bold text-[#FFF3C4]">
                      {selectedRegion.soil}
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-gradient-to-r from-[#2E1B12] to-[#1A0F0A] border border-[#D4AF37]/30">
                  <span className="font-track text-[11px] font-bold uppercase tracking-[0.22em] text-[#FFD700] block">
                    Cup Signature
                  </span>
                  <span className="text-sm sm:text-base font-semibold text-white mt-1 block">
                    {selectedRegion.flavor}
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
