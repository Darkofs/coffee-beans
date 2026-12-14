import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { CustomWiggle } from 'gsap/CustomWiggle';

if (typeof window !== 'undefined') {
  window.gsap = gsap;
}
gsap.registerPlugin(CustomEase, CustomWiggle);

export default function MagneticButton({
  children,
  onClick,
  className = '',
  zoneClassName = '',
  variant = 'gold',
  type = 'button',
  disabled = false,
  wiggle = false,
  strength = 0.25,
  ...props
}) {
  const zoneRef = useRef(null);
  const btnRef = useRef(null);

  useEffect(() => {
    const zone = zoneRef.current;
    const btn = btnRef.current;
    if (!zone || !btn || disabled) return undefined;

    const ctx = gsap.context(() => {
      // Wiggle loop (kept alive during magnetic pull via overwrite: "auto")
      if (wiggle) {
        const rotationAmplitude = btn.offsetWidth > 300 ? 5 : 12;
        gsap.to(btn, {
          rotation: rotationAmplitude,
          duration: 1.5,
          repeat: -1,
          ease: 'wiggle({wiggles:8, type:easeOut})',
        });
      }

      const handleMouseMove = (e) => {
        const rect = zone.getBoundingClientRect();
        const x = gsap.utils.mapRange(
          rect.left,
          rect.right,
          -rect.width / 2,
          rect.width / 2,
          e.clientX
        );
        const y = gsap.utils.mapRange(
          rect.top,
          rect.bottom,
          -rect.height / 2,
          rect.height / 2,
          e.clientY
        );

        const maxShiftX = Math.min(28, rect.width * 0.16);
        const maxShiftY = Math.min(16, rect.height * 0.32);
        const targetX = gsap.utils.clamp(-maxShiftX, maxShiftX, x * strength);
        const targetY = gsap.utils.clamp(-maxShiftY, maxShiftY, y * strength);

        gsap.to(btn, {
          x: targetX,
          y: targetY,
          duration: 0.4,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      };

      const handleMouseLeave = () => {
        gsap.to(btn, {
          x: 0,
          y: 0,
          duration: 0.7,
          ease: 'elastic.out(1, 0.4)',
          overwrite: 'auto',
        });
      };

      zone.addEventListener('mousemove', handleMouseMove);
      zone.addEventListener('mouseleave', handleMouseLeave);

      return () => {
        zone.removeEventListener('mousemove', handleMouseMove);
        zone.removeEventListener('mouseleave', handleMouseLeave);
      };
    }, zoneRef);

    return () => ctx.revert();
  }, [disabled, strength, wiggle]);

  const variantClasses =
    variant === 'gold'
      ? 'bg-gold-gradient text-[#1A0F0A] font-semibold shadow-[0_8px_30px_rgba(212,175,55,0.3)] hover:shadow-[0_12px_40px_rgba(212,175,55,0.55)]'
      : 'border border-[#D4AF37]/45 text-[#F3E5AB] bg-[#2E1B12]/60 backdrop-blur-md hover:border-[#D4AF37] hover:bg-[#2E1B12]/90';

  const isFullWidth = className.includes('w-full');

  return (
    <div
      ref={zoneRef}
      className={`relative inline-flex items-center justify-center ${
        isFullWidth ? 'w-full' : ''
      } ${zoneClassName}`}
    >
      <button
        ref={btnRef}
        type={type}
        disabled={disabled}
        onClick={onClick}
        className={`relative inline-flex items-center justify-center gap-2.5 rounded-full transition-colors transition-shadow duration-300 cursor-pointer active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed will-change-transform ${variantClasses} ${className}`}
        {...props}
      >
        {children}
      </button>
    </div>
  );
}
