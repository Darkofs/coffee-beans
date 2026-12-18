import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight, ChevronDown, Sparkles } from 'lucide-react';
import MagneticButton from './MagneticButton';

gsap.registerPlugin(ScrollTrigger);

export default function HeroSection({ onScrollTo, heroRef }) {
  const sectionRef = useRef(null);
  const bgRef = useRef(null);
  const contentRef = useRef(null);

  const setRefs = (node) => {
    sectionRef.current = node;
    if (heroRef) {
      heroRef.current = node;
    }
  };

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 26,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
        delay: 0.08,
      });

      if (bgRef.current) {
        gsap.to(bgRef.current, {
          scale: 1.08,
          yPercent: 7,
          force3D: true,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="hero"
      ref={setRefs}
      className="relative min-h-[100dvh] flex flex-col justify-between overflow-hidden bg-[#1A0F0A] pt-20 sm:pt-24 pb-16 sm:pb-8 px-4 sm:px-6 lg:px-10"
    >
      {/* Full-Bleed Hero Background on BOTH Mobile (portrait 1080x1920) & PC (landscape 1920x1080) */}
      <div className="absolute inset-0 overflow-hidden">
        <picture className="block w-full h-full">
          <source media="(max-width: 639px)" srcSet="/images/hero-brown-modern-mobile.webp" />
          <img
            ref={bgRef}
            src="/images/hero-brown-modern.webp"
            alt="COFFEE — Roasted Indian Robusta beans background"
            width={1920}
            height={1080}
            fetchPriority="high"
            decoding="async"
            className="w-full h-full object-cover object-center will-change-transform"
          />
        </picture>
        {/* Subtle top & bottom espresso edge blend — keeps center "COFFEE" bright and unobstructed */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#1A0F0A]/75 via-transparent to-[#1A0F0A]/90" />
        <div className="hidden sm:block absolute inset-0 bg-gradient-to-r from-[#1A0F0A]/40 via-transparent to-[#1A0F0A]/40" />
        {/* Warm golden highlight aura behind center "COFFEE" */}
        <div className="absolute top-[42%] sm:top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] sm:w-[560px] h-[160px] sm:h-[260px] rounded-full bg-[#D4AF37]/16 blur-[90px] sm:blur-[110px] pointer-events-none" />
      </div>

      {/* Main 3-Zone Ordered Hero Layout */}
      <div
        ref={contentRef}
        className="relative z-20 w-full max-w-[1520px] mx-auto flex-1 flex flex-col justify-between gap-3 sm:gap-6"
      >
        {/* ZONE 1 (TOP): Ordered Brand Identity & Origin Badge */}
        <div className="hero-stagger flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-3 pt-1.5 sm:pt-3">
          <div className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-full border border-[#D4AF37]/45 bg-[#2E1B12]/75 backdrop-blur-md">
            <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-[#FFD700] shadow-[0_0_10px_#FFD700] shrink-0" />
            <span className="font-track text-[9.5px] sm:text-xs font-bold uppercase tracking-[0.2em] sm:tracking-[0.28em] text-[#FFF3C4]">
              Single-Origin Indian Robusta
            </span>
          </div>

          <div className="inline-flex flex-wrap items-center justify-center sm:justify-end gap-2 sm:gap-3.5 px-3.5 sm:px-4 py-1.5 rounded-full border border-[#D4AF37]/30 bg-[#1A0F0A]/70 backdrop-blur-md">
            <h1 className="font-serif italic font-normal text-xl sm:text-3xl lg:text-4xl leading-none">
              <span className="text-gold-gradient">Coffee</span>{' '}
              <span className="text-white">Beans</span>
            </h1>
            <span className="h-3.5 sm:h-4 w-[1px] bg-[#D4AF37]/45" aria-hidden="true" />
            <span className="font-track text-[9.5px] sm:text-xs font-bold uppercase tracking-[0.26em] sm:tracking-[0.3em] text-[#FFF3C4]">
              By Millennium
            </span>
          </div>
        </div>

        {/* ZONE 2 (CENTER): Open Highlight Window letting the full-bleed "COFFEE" shine cleanly */}
        <div className="flex-1 min-h-[28vh] sm:min-h-[38vh]" aria-hidden="true" />

        {/* ZONE 3 (BOTTOM): Side-by-Side Ordered Details, Specs & CTAs */}
        <div className="hero-stagger space-y-3 sm:space-y-4">
          <div className="glass-mocha rounded-2xl sm:rounded-3xl p-4 sm:p-5 lg:p-6 shadow-[0_20px_60px_rgba(0,0,0,0.65)]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 lg:gap-6 items-center">
              {/* 1. Left: Editorial Tagline */}
              <div className="lg:col-span-4 text-center lg:text-left">
                <p className="font-sans text-xs sm:text-base leading-relaxed text-[#F5EFE6] font-medium">
                  <span className="text-[#FFF3C4] font-bold block sm:inline">
                    Bold. Earthy. Unapologetically Strong.
                  </span>{' '}
                  Single-origin Indian Robusta harvested from the lush estates of{' '}
                  <span className="text-white font-bold">Kerala &amp; Tamil Nadu</span>.
                </p>
              </div>

              {/* 2. Center: Side-by-Side Estate Specs */}
              <div className="lg:col-span-4 grid grid-cols-3 gap-2 sm:gap-3 py-2.5 lg:py-0 border-y lg:border-y-0 lg:border-x border-[#D4AF37]/25 lg:px-5">
                <div className="text-center min-w-0">
                  <div className="font-serif italic font-bold text-lg sm:text-2xl text-gold-gradient leading-tight">
                    2.7%
                  </div>
                  <div className="font-track text-[8.5px] sm:text-[10px] font-bold uppercase tracking-[0.08em] sm:tracking-[0.16em] text-[#F5EFE6] mt-0.5 leading-tight">
                    Natural Caffeine
                  </div>
                </div>
                <div className="text-center border-x border-[#D4AF37]/20 px-1 min-w-0">
                  <div className="font-serif italic font-bold text-lg sm:text-2xl text-white leading-tight">
                    100%
                  </div>
                  <div className="font-track text-[8.5px] sm:text-[10px] font-bold uppercase tracking-[0.08em] sm:tracking-[0.16em] text-[#F5EFE6] mt-0.5 leading-tight">
                    Indian Robusta
                  </div>
                </div>
                <div className="text-center min-w-0">
                  <div className="font-serif italic font-bold text-lg sm:text-2xl text-gold-gradient leading-tight">
                    Dense
                  </div>
                  <div className="font-track text-[8.5px] sm:text-[10px] font-bold uppercase tracking-[0.08em] sm:tracking-[0.16em] text-[#F5EFE6] mt-0.5 leading-tight">
                    Golden Crema
                  </div>
                </div>
              </div>

              {/* 3. Right: Side-by-Side Action Buttons */}
              <div className="lg:col-span-4 grid grid-cols-2 sm:flex sm:flex-row items-center justify-center lg:justify-end gap-2.5 sm:gap-3">
                <MagneticButton
                  variant="gold"
                  onClick={() => onScrollTo?.('#why-robusta')}
                  className="w-full sm:w-auto px-3.5 sm:px-5 py-3 sm:py-3.5 text-[11px] sm:text-xs uppercase tracking-[0.12em] sm:tracking-[0.16em] whitespace-nowrap"
                >
                  <span>Explore</span>
                  <ArrowDownRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                </MagneticButton>

                <MagneticButton
                  variant="outline"
                  onClick={() => onScrollTo?.('#shop')}
                  className="w-full sm:w-auto px-3.5 sm:px-5 py-3 sm:py-3.5 text-[11px] sm:text-xs uppercase tracking-[0.12em] sm:tracking-[0.16em] whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#D4AF37] shrink-0" />
                  <span>Shop Lots</span>
                </MagneticButton>
              </div>
            </div>
          </div>

          {/* Compact Scroll-Down Indicator */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => onScrollTo?.('#why-robusta')}
              className="inline-flex items-center gap-2 text-[#FFF3C4] hover:text-white transition-colors cursor-pointer group"
              aria-label="Scroll down to Why Robusta"
            >
              <span className="font-track text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.28em]">
                Scroll to Savour
              </span>
              <ChevronDown className="w-4 h-4 text-[#FFD700] group-hover:translate-y-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
