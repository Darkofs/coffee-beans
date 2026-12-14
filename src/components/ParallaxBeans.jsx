import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const BEAN_CONFIGS = [
  { id: 'b1', top: '14%', left: '6%', size: 58, speed: 0.35, rotate: -28, opacity: 0.32, blur: 0 },
  { id: 'b2', top: '23%', right: '7%', size: 44, speed: -0.42, rotate: 42, opacity: 0.25, blur: 1 },
  { id: 'b3', top: '42%', left: '3%', size: 70, speed: 0.52, rotate: 18, opacity: 0.22, blur: 1.5 },
  { id: 'b4', top: '54%', right: '5%', size: 52, speed: -0.3, rotate: -55, opacity: 0.3, blur: 0 },
  { id: 'b5', top: '71%', left: '8%', size: 46, speed: 0.45, rotate: 64, opacity: 0.26, blur: 0.5 },
  { id: 'b6', top: '84%', right: '9%', size: 64, speed: -0.48, rotate: -15, opacity: 0.28, blur: 1 },
];

function RoastedBeanSvg({ size, id }) {
  const gradId = `beanGrad-${id}`;
  const rimId = `beanRim-${id}`;
  return (
    <svg
      width={size}
      height={size * 1.28}
      viewBox="0 0 80 102"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow-[0_14px_24px_rgba(0,0,0,0.65)]"
    >
      <defs>
        <radialGradient id={gradId} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#6E4226" />
          <stop offset="45%" stopColor="#3B2012" />
          <stop offset="100%" stopColor="#170B06" />
        </radialGradient>
        <linearGradient id={rimId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F3E5AB" stopOpacity="0.65" />
          <stop offset="50%" stopColor="#D4AF37" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#1A0F0A" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Outer roasted bean silhouette */}
      <ellipse
        cx="40"
        cy="51"
        rx="33"
        ry="45"
        fill={`url(#${gradId})`}
        stroke={`url(#${rimId})`}
        strokeWidth="1.4"
      />

      {/* Specular roast oil highlight */}
      <ellipse
        cx="27"
        cy="34"
        rx="10"
        ry="19"
        transform="rotate(-14 27 34)"
        fill="#D4AF37"
        fillOpacity="0.12"
      />

      {/* Classic Robusta S-curve center crease */}
      <path
        d="M39 8C33 24 47 39 40 52C33 65 46 80 41 94"
        stroke="#0D0603"
        strokeWidth="4.4"
        strokeLinecap="round"
      />
      <path
        d="M40.5 8C34.5 24 48.5 39 41.5 52C34.5 65 47.5 80 42.5 94"
        stroke="#D4AF37"
        strokeOpacity="0.22"
        strokeWidth="1"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function ParallaxBeans() {
  const containerRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const beans = containerRef.current?.querySelectorAll('[data-speed]');
      if (!beans) return;

      beans.forEach((bean) => {
        const speed = parseFloat(bean.getAttribute('data-speed') || '0.3');
        const initialRotate = parseFloat(bean.getAttribute('data-rotate') || '0');

        gsap.fromTo(
          bean,
          { y: -80 * speed, rotation: initialRotate },
          {
            y: 260 * speed,
            rotation: initialRotate + (speed > 0 ? 140 : -140),
            ease: 'none',
            scrollTrigger: {
              trigger: document.body,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 1.4,
            },
          }
        );
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-10"
    >
      {BEAN_CONFIGS.map((b) => (
        <div
          key={b.id}
          data-speed={b.speed}
          data-rotate={b.rotate}
          style={{
            top: b.top,
            left: b.left,
            right: b.right,
            opacity: b.opacity,
            filter: b.blur ? `blur(${b.blur}px)` : undefined,
          }}
          className="absolute will-change-transform hidden sm:block"
        >
          <RoastedBeanSvg size={b.size} id={b.id} />
        </div>
      ))}
    </div>
  );
}
