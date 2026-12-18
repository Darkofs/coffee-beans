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
        y: 28,
        opacity: 0,
        duration: 0.95,
        stagger: 0.12,
        ease: 'power3.out',
        delay: 0.08,
      });

      if (bgRef.current) {
        gsap.to(bgRef.current, {
          scale: 1.09,
          yPercent: 8,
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
      className="relative min-h-[100dvh] flex flex-col justify-between overflow-hidden bg-[#1A0F0A] pt-22 sm:pt-24 pb-6 sm:pb-8 px-4 sm:px-6 lg:px-10"
    >
      {/* Desktop & Tablet Full-Bleed Hero Background highlighting center "COFFEE" */}
      <div className="hidden sm:block absolute inset-0 overflow-hidden">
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
        {/* Subtle top & bottom espresso edge blend — keeps center "COFFEE" bright and highlighted */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#1A0F0A]/80 via-transparent to-[#1A0F0A]/92" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1A0F0A]/45 via-transparent to-[#1A0F0A]/45" />
        {/* Warm golden highlight aura behind center "COFFEE" */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[260px] rounded-full bg-[#D4AF37]/16 blur-[110px] pointer-events-none" />
      </div>

      {/* Mobile Ambient Background */}
      <div className="sm:hidden absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(56,32,18,0.85)_0%,#1A0F0A_75%)] pointer-events-none" />

      {/* Main 3-Zone Ordered Hero Layout */}
      <div
        ref={contentRef}
        className="relative z-20 w-full max-w-[1520px] mx-auto flex-1 flex flex-col justify-between gap-4 sm:gap-6"
      >
        {/* ZONE 1 (TOP): Side-by-Side Brand Identity & Origin Badge */}
        <div className="hero-stagger flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 sm:pt-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#D4AF37]/45 bg-[#2E1B12]/80 backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-[#FFD700] shadow-[0_0_10px_#FFD700] shrink-0" />
            <span className="font-track text-[10px] sm:text-xs font-bold uppercase tracking-[0.22em] sm:tracking-[0.28em] text-[#FFF3C4]">
              Single-Origin Indian Robusta
            </span>
          </div>

          <div className="inline-flex flex-wrap items-center justify-center sm:justify-end gap-2.5 sm:gap-3.5 px-4 py-1.5 rounded-full border border-[#D4AF37]/30 bg-[#1A0F0A]/70 backdrop-blur-md">
            <h1 className="font-serif italic font-normal text-2xl sm:text-3xl lg:text-4xl leading-none">
              <span className="text-gold-gradient">Coffee</span>{' '}
              <span className="text-white">Beans</span>
            </h1>
            <span className="h-4 w-[1px] bg-[#D4AF37]/45" aria-hidden="true" />
            <span className="font-track text-[10px] sm:text-xs font-bold uppercase tracking-[0.3em] text-[#FFF3C4]">
              By Millennium
            </span>
          </div>
        </div>

        {/* ZONE 2 (CENTER): Dedicated Highlight Window for the "COFFEE" Artwork */}
        <div className="relative flex-1 flex items-center justify-center my-1 sm:my-0 min-h-[200px] sm:min-h-[38vh]">
          {/* Mobile Full-Width Uncropped "COFFEE" Hero Showcase */}
          <div className="sm:hidden relative w-full rounded-2xl overflow-hidden border border-[#D4AF37]/35 shadow-[0_18px_50px_rgba(0,0,0,0.85),0_0_32px_rgba(212,175,55,0.16)]">
            <img
              src="/images/hero-brown-modern.webp"
              alt="COFFEE — Roasted Indian Robusta beans"
              width={1920}
              height={1080}
              fetchPriority="high"
              decoding="async"
              className="w-full aspect-[16/9] object-cover object-center block"
            />
            <div className="absolute inset-0 ring-1 ring-inset ring-[#FFD700]/25 rounded-2xl pointer-events-none" />
          </div>
        </div>

        {/* ZONE 3 (BOTTOM): Side-by-Side Ordered Details, Specs & CTAs */}
        <div className="hero-stagger space-y-4">
          <div className="glass-mocha rounded-2xl sm:rounded-3xl p-4 sm:p-5 lg:p-6 shadow-[0_20px_60px_rgba(0,0,0,0.65)]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-center">
              {/* 1. Left: Editorial Tagline */}
              <div className="lg:col-span-4 text-center lg:text-left">
                <p className="font-sans text-sm sm:text-base leading-relaxed text-[#F5EFE6] font-medium">
                  <span className="text-[#FFF3C4] font-bold block sm:inline">
                    Bold. Earthy. Unapologetically Strong.
                  </span>{' '}
                  Single-origin Indian Robusta harvested from the lush estates of{' '}
                  <span className="text-white font-bold">Kerala &amp; Tamil Nadu</span>.
                </p>
              </div>

              {/* 2. Center: Side-by-Side Estate Specs */}
              <div className="lg:col-span-4 grid grid-cols-3 gap-2 sm:gap-3 py-3 lg:py-0 border-y lg:border-y-0 lg:border-x border-[#D4AF37]/25 lg:px-5">
                <div className="text-center min-w-0">
                  <div className="font-serif italic font-bold text-xl sm:text-2xl text-gold-gradient leading-tight">
                    2.7%
                  </div>
                  <div className="font-track text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.1em] sm:tracking-[0.16em] text-[#F5EFE6] mt-0.5 leading-tight">
                    Natural Caffeine
                  </div>
                </div>
                <div className="text-center border-x border-[#D4AF37]/20 px-1 min-w-0">
                  <div className="font-serif italic font-bold text-xl sm:text-2xl text-white leading-tight">
                    100%
                  </div>
                  <div className="font-track text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.1em] sm:tracking-[0.16em] text-[#F5EFE6] mt-0.5 leading-tight">
                    Indian Robusta
                  </div>
                </div>
                <div className="text-center min-w-0">
                  <div className="font-serif italic font-bold text-xl sm:text-2xl text-gold-gradient leading-tight">
                    Dense
                  </div>
                  <div className="font-track text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.1em] sm:tracking-[0.16em] text-[#F5EFE6] mt-0.5 leading-tight">
                    Golden Crema
                  </div>
                </div>
              </div>

              {/* 3. Right: Side-by-Side Action Buttons */}
              <div className="lg:col-span-4 grid grid-cols-2 sm:flex sm:flex-row items-center justify-center lg:justify-end gap-2.5 sm:gap-3">
                <MagneticButton
                  variant="gold"
                  onClick={() => onScrollTo?.('#why-robusta')}
                  className="w-full sm:w-auto px-3.5 sm:px-5 py-3.5 text-[11px] sm:text-xs uppercase tracking-[0.12em] sm:tracking-[0.16em] whitespace-nowrap"
                >
                  <span>Explore</span>
                  <ArrowDownRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                </MagneticButton>

                <MagneticButton
                  variant="outline"
                  onClick={() => onScrollTo?.('#shop')}
                  className="w-full sm:w-auto px-3.5 sm:px-5 py-3.5 text-[11px] sm:text-xs uppercase tracking-[0.12em] sm:tracking-[0.16em] whitespace-nowrap"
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
