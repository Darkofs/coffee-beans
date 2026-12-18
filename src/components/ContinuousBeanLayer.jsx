import React, { useEffect, useRef } from 'react';

const HERO_BEANS = [
  {
    id: 1,
    src: '/images/beans/bean-1.webp',
    heroX: 11,
    heroY: 22,
    size: 82,
    initialRot: -24,
    parallaxDepth: 1.15,
    tumbleSpeed: 680,
    tumbleDir: 1,
    swayX: 38,
    driftY: 18,
  },
  {
    id: 2,
    src: '/images/beans/bean-2.webp',
    heroX: 24,
    heroY: 16,
    size: 62,
    initialRot: 18,
    parallaxDepth: 0.7,
    tumbleSpeed: 520,
    tumbleDir: -1,
    swayX: -32,
    driftY: 28,
  },
  {
    id: 3,
    src: '/images/beans/bean-3.webp',
    heroX: 76,
    heroY: 18,
    size: 74,
    initialRot: 36,
    parallaxDepth: 0.95,
    tumbleSpeed: 620,
    tumbleDir: 1,
    swayX: 34,
    driftY: 22,
  },
  {
    id: 4,
    src: '/images/beans/bean-4.webp',
    heroX: 89,
    heroY: 32,
    size: 88,
    initialRot: -15,
    parallaxDepth: 1.22,
    tumbleSpeed: 740,
    tumbleDir: -1,
    swayX: -40,
    driftY: 16,
  },
  {
    id: 5,
    src: '/images/beans/bean-2.webp',
    heroX: 16,
    heroY: 56,
    size: 70,
    initialRot: 52,
    parallaxDepth: 0.82,
    tumbleSpeed: 560,
    tumbleDir: 1,
    swayX: 30,
    driftY: -14,
  },
  {
    id: 6,
    src: '/images/beans/bean-4.webp',
    heroX: 84,
    heroY: 58,
    size: 78,
    initialRot: -42,
    parallaxDepth: 1.05,
    tumbleSpeed: 640,
    tumbleDir: -1,
    swayX: -34,
    driftY: -18,
  },
  {
    id: 7,
    src: '/images/beans/bean-1.webp',
    heroX: 38,
    heroY: 13,
    size: 54,
    initialRot: 12,
    parallaxDepth: 0.58,
    tumbleSpeed: 480,
    tumbleDir: 1,
    swayX: -26,
    driftY: 32,
  },
  {
    id: 8,
    src: '/images/beans/bean-3.webp',
    heroX: 64,
    heroY: 44,
    size: 58,
    initialRot: -68,
    parallaxDepth: 0.72,
    tumbleSpeed: 540,
    tumbleDir: -1,
    swayX: 28,
    driftY: 12,
  },
  {
    id: 9,
    src: '/images/beans/bean-1.webp',
    heroX: 8,
    heroY: 76,
    size: 68,
    initialRot: 28,
    parallaxDepth: 0.92,
    tumbleSpeed: 600,
    tumbleDir: 1,
    swayX: 32,
    driftY: -22,
  },
  {
    id: 10,
    src: '/images/beans/bean-2.webp',
    heroX: 92,
    heroY: 74,
    size: 66,
    initialRot: -34,
    parallaxDepth: 0.98,
    tumbleSpeed: 660,
    tumbleDir: -1,
    swayX: -32,
    driftY: -20,
  },
  {
    id: 11,
    src: '/images/beans/bean-4.webp',
    heroX: 30,
    heroY: 70,
    size: 56,
    initialRot: 74,
    parallaxDepth: 0.64,
    tumbleSpeed: 500,
    tumbleDir: 1,
    swayX: -24,
    driftY: -10,
  },
];

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export default function ContinuousBeanLayer() {
  const beanRefs = useRef([]);
  const mouseRef = useRef({ x: 0, y: 0, smoothX: 0, smoothY: 0 });
  const scrollRef = useRef({ smoothY: 0 });

  useEffect(() => {
    scrollRef.current.smoothY = window.scrollY || 0;

    const onMouseMove = (e) => {
      mouseRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    let animId = 0;

    const tick = (now) => {
      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 800;
      const docHeight = Math.max(
        vh + 1,
        document.documentElement.scrollHeight || document.body.scrollHeight || vh * 2
      );
      const maxScroll = Math.max(1, docHeight - vh);
      const targetScrollY = window.scrollY || 0;

      // Smoothly track scroll both downward and upward so beans travel with you and return cleanly
      scrollRef.current.smoothY += (targetScrollY - scrollRef.current.smoothY) * 0.14;
      const progress = clamp(scrollRef.current.smoothY / maxScroll, 0, 1);

      mouseRef.current.smoothX += (mouseRef.current.x - mouseRef.current.smoothX) * 0.08;
      mouseRef.current.smoothY += (mouseRef.current.y - mouseRef.current.smoothY) * 0.08;

      const timeSec = now / 1000;
      const isMobile = vw < 640;
      const baseScale = isMobile ? 0.58 : vw < 1024 ? 0.8 : 1;
      // Gently push center-ish beans slightly toward the sides while scrolling so content stays crisp
      const scrollEngaged = clamp(scrollRef.current.smoothY / 260, 0, 1);

      HERO_BEANS.forEach((bean, idx) => {
        const el = beanRefs.current[idx];
        if (!el) return;

        const homeX = (bean.heroX / 100) * vw;
        const homeY = (bean.heroY / 100) * vh;

        // Idle organic floating at rest (strongest at top, subtly active while travelling)
        const floatX = Math.sin(timeSec * (0.85 + idx * 0.09) + idx) * (isMobile ? 6 : 10);
        const floatY = Math.cos(timeSec * (1.05 + idx * 0.07) + idx * 1.3) * (isMobile ? 8 : 13);

        const parallaxX = isMobile ? 0 : mouseRef.current.smoothX * 22 * bean.parallaxDepth;
        const parallaxY = isMobile ? 0 : mouseRef.current.smoothY * 18 * bean.parallaxDepth;

        // Smooth edge-hugging drift while scrolling down, returning to 0 at top (progress = 0)
        const sideSign = bean.heroX < 50 ? -1 : 1;
        const edgeShiftX = sideSign * scrollEngaged * (isMobile ? 22 : 42) * (1 - Math.abs(bean.heroX - 50) / 50);
        const scrollWaveX = Math.sin(progress * Math.PI * 3 + idx * 0.9) * bean.swayX * scrollEngaged * (isMobile ? 0.45 : 1);
        const scrollOffsetY = Math.sin(progress * Math.PI * 2 + idx * 0.7) * bean.driftY * scrollEngaged + progress * (bean.driftY * 1.4);

        const curX = homeX + edgeShiftX + scrollWaveX + floatX + parallaxX;
        const curY = clamp(homeY + scrollOffsetY + floatY + parallaxY, 44, vh - 44);

        // Smooth reversible 3D tumbling tied directly to scroll progress (unwinds back to initialRot at top)
        const tumbleAngle = bean.initialRot + progress * bean.tumbleSpeed * bean.tumbleDir;
        const flipSquash = 0.78 + 0.22 * Math.abs(Math.cos(progress * Math.PI * 4 + idx));

        const opacity = isMobile
          ? 0.72 - scrollEngaged * 0.24
          : 0.92 - scrollEngaged * 0.14;

        el.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%) rotate(${tumbleAngle}deg) scale(${baseScale}, ${baseScale * flipSquash})`;
        el.style.opacity = String(opacity);
      });

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden z-[15]"
      aria-hidden="true"
    >
      {HERO_BEANS.map((bean, index) => (
        <div
          key={bean.id}
          ref={(el) => {
            beanRefs.current[index] = el;
          }}
          style={{
            width: `${bean.size}px`,
            height: `${bean.size}px`,
            willChange: 'transform',
          }}
          className="absolute top-0 left-0 select-none drop-shadow-[0_16px_24px_rgba(0,0,0,0.72)]"
        >
          <img
            src={bean.src}
            alt=""
            decoding="async"
            className="h-full w-full object-contain filter brightness-[0.95] contrast-[1.06]"
            draggable={false}
          />
        </div>
      ))}
    </div>
  );
}
