import React from 'react';

export default function BrandMark({
  variant = 'navbar',
  align = 'left',
  className = '',
}) {
  if (variant === 'hero') {
    return (
      <div className={`flex flex-col items-center text-center select-none ${className}`}>
        <div className="inline-flex items-center gap-2.5 mb-4 px-4 py-1.5 rounded-full border border-[#D4AF37]/35 bg-[#2E1B12]/65 backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37] shadow-[0_0_8px_#D4AF37]" />
          <span className="font-track text-[10px] sm:text-xs uppercase tracking-[0.34em] text-[#F3E5AB]">
            Single-Origin Indian Robusta
          </span>
        </div>

        <h1 className="font-serif font-semibold tracking-[-0.02em] leading-[0.94] text-5xl sm:text-7xl md:text-8xl lg:text-[6rem] text-white drop-shadow-[0_10px_35px_rgba(0,0,0,0.85)]">
          <span className="text-gold-gradient">Coffee</span>{' '}
          <span className="text-white">Beans</span>
        </h1>

        <div className="mt-3 sm:mt-4 flex items-center gap-4">
          <span className="h-[1px] w-10 sm:w-16 bg-gradient-to-r from-transparent to-[#D4AF37]/80" />
          <span className="font-track text-xs sm:text-sm md:text-base font-medium uppercase tracking-[0.48em] text-[#F3E5AB]/95">
            By Millennium
          </span>
          <span className="h-[1px] w-10 sm:w-16 bg-gradient-to-l from-transparent to-[#D4AF37]/80" />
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
      className={`inline-flex items-center justify-center px-3 py-1.5 sm:px-4 sm:py-1.5 rounded-2xl bg-gradient-to-br from-[#FDFBF7] via-[#F5EFE6] to-[#EADBC2] border border-[#D4AF37]/75 shadow-[0_6px_24px_rgba(0,0,0,0.45),0_0_16px_rgba(212,175,55,0.2)] transition-transform duration-300 group-hover:scale-[1.03] select-none ${className}`}
    >
      <img
        src="/images/logo.webp"
        alt="Coffee Beans Millennium"
        width={630}
        height={322}
        fetchPriority="high"
        decoding="async"
        className="h-11 sm:h-13 lg:h-14 w-auto object-contain block"
      />
    </div>
  );
}
