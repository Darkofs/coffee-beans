import React from 'react';

export default function BrandMark({
  variant = 'navbar',
  align = 'left',
  className = '',
}) {
  if (variant === 'hero') {
    return (
      <div className={`flex flex-col items-center text-center select-none ${className}`}>
        <div className="inline-flex items-center gap-2 sm:gap-2.5 mb-3.5 sm:mb-4 px-3 sm:px-4 py-1.5 rounded-full border border-[#D4AF37]/45 bg-[#2E1B12]/75 backdrop-blur-md max-w-full">
          <span className="h-2 w-2 rounded-full bg-[#FFD700] shadow-[0_0_10px_#FFD700] shrink-0" />
          <span className="font-track text-[9px] sm:text-xs font-bold uppercase tracking-[0.18em] sm:tracking-[0.34em] text-[#FFF3C4]">
            Single-Origin Indian Robusta
          </span>
        </div>

        <h1 className="font-serif font-normal italic tracking-[0.01em] leading-[1.04] text-5xl sm:text-7xl md:text-8xl lg:text-[6.5rem] text-white drop-shadow-[0_12px_36px_rgba(0,0,0,0.9)]">
          <span className="text-gold-gradient">Coffee</span>{' '}
          <span className="text-white">Beans</span>
        </h1>

        <div className="mt-3 sm:mt-4 flex items-center gap-3 sm:gap-4">
          <span className="h-[1.5px] w-7 sm:w-16 bg-gradient-to-r from-transparent to-[#D4AF37]" />
          <span className="font-track text-[11px] sm:text-sm md:text-base font-bold uppercase tracking-[0.28em] sm:tracking-[0.48em] text-[#FFF3C4]">
            By Millennium
          </span>
          <span className="h-[1.5px] w-7 sm:w-16 bg-gradient-to-l from-transparent to-[#D4AF37]" />
        </div>
      </div>
    );
  }

  if (variant === 'footer') {
    return (
      <div
        className={`flex flex-col ${
          align === 'center' ? 'items-center text-center' : 'items-start text-left'
        } select-none ${className}`}
      >
        <div className="inline-flex items-center justify-center px-5 py-3 rounded-2xl bg-gradient-to-br from-[#FDFBF7] via-[#F5EFE6] to-[#EADBC2] border border-[#D4AF37]/70 shadow-[0_12px_36px_rgba(0,0,0,0.55),0_0_24px_rgba(212,175,55,0.18)]">
          <img
            src="/images/logo.webp"
            alt="Coffee Beans Millennium Logo"
            width={630}
            height={322}
            loading="lazy"
            decoding="async"
            className="h-16 sm:h-20 w-auto object-contain block"
          />
        </div>
      </div>
    );
  }

  // Navbar variant — prominent, crisp, and clearly readable on mobile and PC
  return (
    <div
      className={`inline-flex items-center justify-center px-2.5 py-1 sm:px-4 sm:py-1.5 rounded-xl sm:rounded-2xl bg-gradient-to-br from-[#FDFBF7] via-[#F5EFE6] to-[#EADBC2] border border-[#D4AF37]/75 shadow-[0_6px_24px_rgba(0,0,0,0.45),0_0_16px_rgba(212,175,55,0.2)] transition-transform duration-300 group-hover:scale-[1.03] select-none ${className}`}
    >
      <img
        src="/images/logo.webp"
        alt="Coffee Beans Millennium"
        width={630}
        height={322}
        fetchPriority="high"
        decoding="async"
        className="h-9 sm:h-12 lg:h-14 w-auto object-contain block"
      />
    </div>
  );
}
