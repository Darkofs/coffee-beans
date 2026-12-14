import React, { useRef, useState } from 'react';

export default function MagneticButton({
  children,
  onClick,
  className = '',
  variant = 'gold',
  type = 'button',
  disabled = false,
  ...props
}) {
  const btnRef = useRef(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (disabled || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const relX = e.clientX - rect.left - rect.width / 2;
    const relY = e.clientY - rect.top - rect.height / 2;
    setOffset({ x: relX * 0.2, y: relY * 0.24 });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  const variantClasses =
    variant === 'gold'
      ? 'bg-gold-gradient text-[#1A0F0A] font-semibold shadow-[0_8px_30px_rgba(212,175,55,0.3)] hover:shadow-[0_12px_40px_rgba(212,175,55,0.55)]'
      : 'border border-[#D4AF37]/45 text-[#F3E5AB] bg-[#2E1B12]/60 backdrop-blur-md hover:border-[#D4AF37] hover:bg-[#2E1B12]/90';

  return (
    <button
      ref={btnRef}
      type={type}
      disabled={disabled}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
      }}
      className={`relative inline-flex items-center justify-center gap-2.5 rounded-full transition-all duration-300 ease-out cursor-pointer active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
