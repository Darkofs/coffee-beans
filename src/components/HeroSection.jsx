import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight, ChevronDown, Sparkles } from 'lucide-react';
import BrandMark from './BrandMark';
import MagneticButton from './MagneticButton';

gsap.registerPlugin(ScrollTrigger);

export default function HeroSection({ onScrollTo, heroRef }) {
  const sectionRef = useRef(null);
  const bgRef = useRef(null);
  const contentRef = useRef(null);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const [scrollFade, setScrollFade] = useState(0);

  const setRefs = (node) => {
    sectionRef.current = node;
    if (heroRef) {
      heroRef.current = node;
    }
  };

  useEffect(() => {
    const onMove = (e) => {
      setMouse({
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      });
    };
    const onScroll = () => {
      const h = window.innerHeight || 800;
      setScrollFade(Math.min(1, Math.max(0, window.scrollY / (h * 0.75))));
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 36,
        opacity: 0,
        duration: 1.05,
        stagger: 0.14,
        ease: 'power3.out',
        delay: 0.12,
      });

      if (bgRef.current) {
        gsap.to(bgRef.current, {
          scale: 1.14,
          yPercent: 12,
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

      if (contentRef.current) {
        gsap.to(contentRef.current, {
          yPercent: -14,
          opacity: 0.25,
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
      className="relative min-h-[100dvh] flex flex-col items-center justify-center overflow-hidden bg-[#1A0F0A] pt-22 sm:pt-28 pb-10 px-4 sm:px-8"
    >
      {/* Misty Western Ghats sunrise coffee estate hero photography */}
      <div className="absolute inset-0 overflow-hidden">
        <img
          ref={bgRef}
          src="/images/hero-estate.webp"
          alt="Misty Western Ghats coffee estate at sunrise with ripe red coffee cherries in Kerala and Tamil Nadu"
          width={1344}
          height={756}
          fetchPriority="high"
          decoding="async"
          className="w-full h-full object-cover object-center scale-105 opacity-90 will-change-transform"
        />
        {/* Luxury multi-stop espresso vignette tuned for misty sunrise clarity */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#1A0F0A]/75 via-[#1A0F0A]/30 to-[#1A0F0A]/92" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1A0F0A]/55 via-transparent to-[#1A0F0A]/55" />
        {/* Warm golden radial glow behind title */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] h-[340px] rounded-full bg-[#D4AF37]/14 blur-[120px] pointer-events-none animate-steam" />
      </div>

      {/* Floating Kerala coffee leaves with mouse & scroll parallax */}
      <img
        src="/images/beans/leaf-1.webp"
        alt=""
        aria-hidden="true"
        decoding="async"
        className="pointer-events-none absolute top-[14%] left-[4%] z-10 w-20 sm:w-32 md:w-36 opacity-85 drop-shadow-[0_24px_30px_rgba(0,0,0,0.8)] transition-transform duration-300 ease-out select-none"
        style={{
          transform: `translate3d(${mouse.x * -18}px, ${mouse.y * -14 - scrollFade * 90}px, 0) rotate(-22deg)`,
        }}
        draggable={false}
      />
      <img
        src="/images/beans/leaf-2.webp"
        alt=""
        aria-hidden="true"
        decoding="async"
        className="pointer-events-none absolute top-[20%] right-[3%] z-10 w-20 sm:w-36 md:w-40 opacity-80 drop-shadow-[0_24px_30px_rgba(0,0,0,0.8)] transition-transform duration-300 ease-out select-none"
        style={{
          transform: `translate3d(${mouse.x * 20}px, ${mouse.y * -18 - scrollFade * 110}px, 0) rotate(28deg)`,
        }}
        draggable={false}
      />
      <img
        src="/images/beans/leaf-3.webp"
        alt=""
        aria-hidden="true"
        decoding="async"
        className="pointer-events-none absolute bottom-[16%] left-[10%] hidden md:block z-10 w-28 opacity-75 drop-shadow-[0_20px_28px_rgba(0,0,0,0.8)] transition-transform duration-300 ease-out select-none"
        style={{
          transform: `translate3d(${mouse.x * 14}px, ${mouse.y * 16 - scrollFade * 70}px, 0) rotate(42deg)`,
        }}
        draggable={false}
      />

      {/* Main Centered Hero Content */}
      <div
        ref={contentRef}
        className="relative z-20 w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col items-center text-center"
      >
        <div className="hero-stagger">
          <BrandMark variant="hero" />
        </div>

        <p className="hero-stagger mt-6 sm:mt-7 max-w-4xl font-sans text-base sm:text-xl md:text-2xl leading-relaxed text-white font-semibold drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]">
          <span className="text-[#FFF3C4] font-bold">
            Bold. Earthy. Unapologetically Strong.
          </span>{' '}
          Single-origin Indian Robusta harvested from the lush estates of{' '}
          <span className="text-white font-bold">Kerala &amp; Tamil Nadu</span>.
        </p>

        {/* CTA Cluster */}
        <div className="hero-stagger mt-7 sm:mt-9 flex flex-col sm:flex-row items-center gap-3.5 sm:gap-4 w-full sm:w-auto">
          <MagneticButton
            variant="gold"
            onClick={() => onScrollTo?.('#why-robusta')}
            className="w-full sm:w-auto px-7 sm:px-9 py-4 text-xs sm:text-sm uppercase tracking-[0.18em] sm:tracking-[0.22em]"
          >
            <span>Explore Our Robusta</span>
            <ArrowDownRight className="w-4 h-4" />
          </MagneticButton>

          <MagneticButton
            variant="outline"
            onClick={() => onScrollTo?.('#shop')}
            className="w-full sm:w-auto px-7 sm:px-8 py-4 text-xs sm:text-sm uppercase tracking-[0.18em] sm:tracking-[0.22em]"
          >
            <Sparkles className="w-4 h-4 text-[#D4AF37]" />
            <span>Shop Estate Lots</span>
          </MagneticButton>
        </div>

        {/* Estate Quick Specs Strip */}
        <div className="hero-stagger mt-8 sm:mt-11 grid grid-cols-3 gap-2 sm:gap-10 px-3 sm:px-12 py-4 sm:py-5 rounded-2xl glass-mocha max-w-4xl w-full shadow-[0_20px_60px_rgba(0,0,0,0.6)]">
          <div className="text-center min-w-0">
            <div className="font-serif italic font-bold text-xl sm:text-3xl text-gold-gradient">
              2.7%
            </div>
            <div className="font-track text-[9px] sm:text-xs font-bold uppercase tracking-[0.08em] sm:tracking-[0.2em] text-[#F5EFE6] mt-1 leading-tight">
              Natural Caffeine
            </div>
          </div>
          <div className="text-center border-x border-[#D4AF37]/25 px-1.5 sm:px-2 min-w-0">
            <div className="font-serif italic font-bold text-xl sm:text-3xl text-white">
              100%
            </div>
            <div className="font-track text-[9px] sm:text-xs font-bold uppercase tracking-[0.08em] sm:tracking-[0.2em] text-[#F5EFE6] mt-1 leading-tight">
              Indian Robusta
            </div>
          </div>
          <div className="text-center min-w-0">
            <div className="font-serif italic font-bold text-xl sm:text-3xl text-gold-gradient">
              Dense
            </div>
            <div className="font-track text-[9px] sm:text-xs font-bold uppercase tracking-[0.08em] sm:tracking-[0.2em] text-[#F5EFE6] mt-1 leading-tight">
              Golden Crema
            </div>
          </div>
        </div>
      </div>

      {/* Animated Scroll-Down Indicator */}
      <button
        type="button"
        onClick={() => onScrollTo?.('#why-robusta')}
        className="relative z-20 mt-7 sm:mt-8 flex flex-col items-center gap-1.5 text-[#FFF3C4] hover:text-white transition-colors cursor-pointer group"
        aria-label="Scroll down to Why Robusta"
      >
        <span className="font-track text-[11px] font-bold uppercase tracking-[0.32em]">
          Scroll to Savour
        </span>
        <span className="w-5 h-8 rounded-full border border-[#D4AF37]/45 flex items-start justify-center p-1">
          <span className="w-1 h-2 rounded-full bg-[#D4AF37] animate-bounce" />
        </span>
        <ChevronDown className="w-3.5 h-3.5 opacity-70 group-hover:translate-y-0.5 transition-transform" />
      </button>
    </section>
  );
}
