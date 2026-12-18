import React, { useEffect, useRef } from 'react';

const HERO_BEANS = [
  {
    id: 1,
    src: '/images/beans/bean-1.webp',
    heroX: 13,
    heroY: 24,
    size: 86,
    initialRot: -24,
    zLayer: 'front',
    parallaxDepth: 1.15,
    speedFactor: 1.18,
    delay: 0.0,
    tumbleSpeed: 420,
    tumbleDir: 1,
    hopperOffsetX: -46,
    hopperOffsetY: -6,
  },
  {
    id: 2,
    src: '/images/beans/bean-2.webp',
    heroX: 28,
    heroY: 18,
    size: 64,
    initialRot: 18,
    zLayer: 'back',
    parallaxDepth: 0.65,
    speedFactor: 0.94,
    delay: 0.06,
    tumbleSpeed: 310,
    tumbleDir: -1,
    hopperOffsetX: -22,
    hopperOffsetY: 8,
  },
  {
    id: 3,
    src: '/images/beans/bean-3.webp',
    heroX: 74,
    heroY: 20,
    size: 76,
    initialRot: 36,
    zLayer: 'front',
    parallaxDepth: 0.95,
    speedFactor: 1.08,
    delay: 0.03,
    tumbleSpeed: 380,
    tumbleDir: 1,
    hopperOffsetX: 34,
    hopperOffsetY: -10,
  },
  {
    id: 4,
    src: '/images/beans/bean-4.webp',
    heroX: 88,
    heroY: 34,
    size: 94,
    initialRot: -15,
    zLayer: 'front',
    parallaxDepth: 1.25,
    speedFactor: 1.24,
    delay: 0.02,
    tumbleSpeed: 460,
    tumbleDir: -1,
    hopperOffsetX: 52,
    hopperOffsetY: 2,
  },
  {
    id: 5,
    src: '/images/beans/bean-2.webp',
    heroX: 20,
    heroY: 56,
    size: 74,
    initialRot: 52,
    zLayer: 'back',
    parallaxDepth: 0.78,
    speedFactor: 1.02,
    delay: 0.08,
    tumbleSpeed: 340,
    tumbleDir: 1,
    hopperOffsetX: -36,
    hopperOffsetY: 14,
  },
  {
    id: 6,
    src: '/images/beans/bean-4.webp',
    heroX: 80,
    heroY: 60,
    size: 82,
    initialRot: -42,
    zLayer: 'front',
    parallaxDepth: 1.08,
    speedFactor: 1.15,
    delay: 0.04,
    tumbleSpeed: 390,
    tumbleDir: -1,
    hopperOffsetX: 24,
    hopperOffsetY: 12,
  },
  {
    id: 7,
    src: '/images/beans/bean-1.webp',
    heroX: 42,
    heroY: 14,
    size: 56,
    initialRot: 12,
    zLayer: 'back',
    parallaxDepth: 0.55,
    speedFactor: 0.88,
    delay: 0.11,
    tumbleSpeed: 290,
    tumbleDir: 1,
    hopperOffsetX: 2,
    hopperOffsetY: -12,
  },
  {
    id: 8,
    src: '/images/beans/bean-3.webp',
    heroX: 60,
    heroY: 46,
    size: 62,
    initialRot: -68,
    zLayer: 'back',
    parallaxDepth: 0.72,
    speedFactor: 0.96,
    delay: 0.09,
    tumbleSpeed: 330,
    tumbleDir: -1,
    hopperOffsetX: 14,
    hopperOffsetY: 4,
  },
  {
    id: 9,
    src: '/images/beans/bean-1.webp',
    heroX: 9,
    heroY: 74,
    size: 70,
    initialRot: 28,
    zLayer: 'front',
    parallaxDepth: 0.92,
    speedFactor: 1.12,
    delay: 0.05,
    tumbleSpeed: 360,
    tumbleDir: 1,
    hopperOffsetX: -12,
    hopperOffsetY: 16,
  },
  {
    id: 10,
    src: '/images/beans/bean-2.webp',
    heroX: 91,
    heroY: 72,
    size: 68,
    initialRot: -34,
    zLayer: 'front',
    parallaxDepth: 0.98,
    speedFactor: 1.2,
    delay: 0.07,
    tumbleSpeed: 410,
    tumbleDir: -1,
    hopperOffsetX: 44,
    hopperOffsetY: 16,
  },
  {
    id: 11,
    src: '/images/beans/bean-4.webp',
    heroX: 35,
    heroY: 66,
    size: 58,
    initialRot: 74,
    zLayer: 'back',
    parallaxDepth: 0.62,
    speedFactor: 0.91,
    delay: 0.13,
    tumbleSpeed: 280,
    tumbleDir: 1,
    hopperOffsetX: -4,
    hopperOffsetY: 18,
  },
];

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export default function ContinuousBeanLayer({
  stageRef,
  heroRef,
  hopperMouthRef,
  onBeanImpact,
}) {
  const beanRefs = useRef([]);
  const dustCanvasRef = useRef(null);
  const dustParticlesRef = useRef([]);
  const impactedSetRef = useRef(new Set());
  const mouseRef = useRef({ x: 0, y: 0, smoothX: 0, smoothY: 0 });

  useEffect(() => {
    const onMouseMove = (e) => {
      mouseRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    let animId = 0;

    const spawnDust = (x, y) => {
      for (let i = 0; i < 16; i += 1) {
        const angle = -Math.PI * (0.15 + Math.random() * 0.7);
        const speed = 0.8 + Math.random() * 2.4;
        dustParticlesRef.current.push({
          x: x + (Math.random() - 0.5) * 28,
          y: y + (Math.random() - 0.5) * 12,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.6,
          r: 1.8 + Math.random() * 3.8,
          life: 0,
          maxLife: 0.6 + Math.random() * 0.7,
          gold: Math.random() > 0.3,
        });
      }
    };

    const tick = (now) => {
      const stageEl = stageRef.current;
      const heroEl = heroRef.current;
      const mouthEl = hopperMouthRef.current;

      if (stageEl && heroEl && mouthEl) {
        const stageRect = stageEl.getBoundingClientRect();
        const heroHeight = heroEl.offsetHeight || window.innerHeight;
        const mouthRect = mouthEl.getBoundingClientRect();

        mouseRef.current.smoothX += (mouseRef.current.x - mouseRef.current.smoothX) * 0.08;
        mouseRef.current.smoothY += (mouseRef.current.y - mouseRef.current.smoothY) * 0.08;

        const mouthCenterX = mouthRect.left - stageRect.left + mouthRect.width * 0.5;
        const mouthCenterY = mouthRect.top - stageRect.top + mouthRect.height * 0.34;

        const scrollDistance = Math.max(320, heroHeight * 0.88);
        const rawProgress = clamp(-stageRect.top / scrollDistance, 0, 1.3);

        const timeSec = now / 1000;
        const stageW = stageRect.width;
        const isMobile = stageW < 640;
        const scaleMobile = isMobile ? 0.64 : 1;

        HERO_BEANS.forEach((bean, idx) => {
          const el = beanRefs.current[idx];
          if (!el) return;

          const beanP = clamp(
            ((rawProgress - bean.delay) * bean.speedFactor) / (1 - bean.delay * 0.4),
            0,
            1
          );

          const startX = (bean.heroX / 100) * stageW;
          const startY = (bean.heroY / 100) * heroHeight;

          const targetX = mouthCenterX + bean.hopperOffsetX * (isMobile ? 0.58 : 1);
          const targetY = mouthCenterY + bean.hopperOffsetY;

          const idleStrength = 1 - smoothstep(0, 0.25, beanP);
          const floatX = Math.sin(timeSec * (0.9 + idx * 0.11) + idx) * 10 * idleStrength;
          const floatY = Math.cos(timeSec * (1.1 + idx * 0.08) + idx * 1.4) * 14 * idleStrength;
          const parallaxX = mouseRef.current.smoothX * 26 * bean.parallaxDepth * idleStrength;
          const parallaxY = mouseRef.current.smoothY * 22 * bean.parallaxDepth * idleStrength;

          const funnelCurve = smoothstep(0.16, 0.9, beanP);
          const arcDriftX =
            Math.sin(beanP * Math.PI) * (idx % 2 === 0 ? 22 : -22) * (1 - funnelCurve);
          const curX = startX + (targetX - startX) * funnelCurve + floatX + parallaxX + arcDriftX;

          const gravityFall = Math.pow(Math.min(beanP / 0.85, 1), 1.42);
          let bounceY = 0;
          if (beanP >= 0.85) {
            const bPhase = (beanP - 0.85) / 0.15;
            bounceY = -Math.abs(Math.sin(bPhase * Math.PI * 1.65)) * (1 - bPhase) * 34;
            if (!impactedSetRef.current.has(bean.id)) {
              impactedSetRef.current.add(bean.id);
              spawnDust(targetX, targetY);
              onBeanImpact?.();
            }
          } else if (beanP < 0.72 && impactedSetRef.current.has(bean.id)) {
            impactedSetRef.current.delete(bean.id);
          }

          const curY = startY + (targetY - startY) * gravityFall + bounceY + floatY + parallaxY;

          const beanScale = scaleMobile * (1 - smoothstep(0.65, 1, beanP) * 0.42);
          const tumbleAngle = bean.initialRot + beanP * bean.tumbleSpeed * bean.tumbleDir;
          const flipSquash = 0.76 + 0.24 * Math.abs(Math.cos(beanP * Math.PI * 2.2 + idx));

          const activeZ = bean.zLayer === 'front' || beanP > 0.16 ? 26 : 6;
          const opacity = 1 - smoothstep(0.95, 1.0, beanP) * 0.28;

          el.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%) rotate(${tumbleAngle}deg) scale(${beanScale}, ${beanScale * flipSquash})`;
          el.style.zIndex = String(activeZ);
          el.style.opacity = String(opacity);
        });

        const dustCanvas = dustCanvasRef.current;
        if (dustCanvas) {
          const targetW = Math.max(1, Math.round(stageW));
          const targetH = Math.max(1, Math.round(stageEl.offsetHeight));
          if (dustCanvas.width !== targetW || dustCanvas.height !== targetH) {
            dustCanvas.width = targetW;
            dustCanvas.height = targetH;
          }
          const ctx = dustCanvas.getContext('2d');
          if (ctx) {
            ctx.clearRect(0, 0, dustCanvas.width, dustCanvas.height);
            const list = dustParticlesRef.current;
            for (let i = list.length - 1; i >= 0; i -= 1) {
              const p = list[i];
              p.life += 0.016;
              if (p.life >= p.maxLife) {
                list.splice(i, 1);
                continue;
              }
              p.x += p.vx;
              p.y += p.vy;
              p.vy += 0.025;
              const alpha = (1 - p.life / p.maxLife) * 0.85;
              ctx.fillStyle = p.gold
                ? `rgba(244, 196, 78, ${alpha})`
                : `rgba(74, 36, 17, ${alpha})`;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, [stageRef, heroRef, hopperMouthRef, onBeanImpact]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-25" aria-hidden="true">
      {/* Golden dust puff particles on hopper impact */}
      <canvas ref={dustCanvasRef} className="pointer-events-none absolute inset-0 z-30" />

      {/* Continuous roasted coffee beans floating from Hero into 3D Grinder Hopper */}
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
          className="absolute top-0 left-0 select-none drop-shadow-[0_18px_28px_rgba(0,0,0,0.75)]"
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
