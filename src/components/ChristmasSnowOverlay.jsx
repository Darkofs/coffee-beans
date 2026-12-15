import React, { useEffect, useRef } from 'react';

function createGlossySprite(type) {
  const size = 64;
  const sprite = document.createElement('canvas');
  sprite.width = size;
  sprite.height = size;
  const sctx = sprite.getContext('2d');
  if (!sctx) return sprite;

  const cx = size / 2;
  const cy = size / 2;

  // Soft outer dimensional glow
  const glow = sctx.createRadialGradient(cx, cy, 4, cx, cy, 30);
  if (type === 'gold') {
    glow.addColorStop(0, 'rgba(255, 224, 102, 0.72)');
    glow.addColorStop(0.45, 'rgba(245, 176, 65, 0.28)');
    glow.addColorStop(1, 'rgba(245, 176, 65, 0)');
  } else {
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.78)');
    glow.addColorStop(0.45, 'rgba(255, 255, 255, 0.24)');
    glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  }
  sctx.fillStyle = glow;
  sctx.beginPath();
  sctx.arc(cx, cy, 30, 0, Math.PI * 2);
  sctx.fill();

  // Glossy core sphere
  const coreRadius = 13;
  const bodyGrad = sctx.createRadialGradient(
    cx - 4,
    cy - 4,
    1.5,
    cx,
    cy,
    coreRadius
  );
  if (type === 'gold') {
    bodyGrad.addColorStop(0, '#FFF3B0');
    bodyGrad.addColorStop(0.38, '#FFD700');
    bodyGrad.addColorStop(0.85, '#F5B041');
    bodyGrad.addColorStop(1, 'rgba(212, 140, 28, 0.85)');
  } else {
    bodyGrad.addColorStop(0, '#FFFFFF');
    bodyGrad.addColorStop(0.55, '#F8FAFF');
    bodyGrad.addColorStop(1, 'rgba(226, 236, 255, 0.82)');
  }
  sctx.fillStyle = bodyGrad;
  sctx.beginPath();
  sctx.arc(cx, cy, coreRadius, 0, Math.PI * 2);
  sctx.fill();

  // Crisp top-left specular highlight
  const specGrad = sctx.createRadialGradient(cx - 4.5, cy - 4.5, 0.5, cx - 4.5, cy - 4.5, 5.5);
  specGrad.addColorStop(0, type === 'gold' ? 'rgba(255, 250, 220, 0.98)' : 'rgba(255, 255, 255, 1)');
  specGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  sctx.fillStyle = specGrad;
  sctx.beginPath();
  sctx.arc(cx - 4.5, cy - 4.5, 5.5, 0, Math.PI * 2);
  sctx.fill();

  return sprite;
}

function createFlake(width, height, startAnywhere = false) {
  const isGold = Math.random() >= 0.65; // ~65% glossy white, ~35% glossy gold
  const size = 3 + Math.random() * 6; // 3px to 9px
  const depthFactor = (size - 3) / 6; // 0 (distant) to 1 (foreground)

  return {
    isGold,
    size,
    x: Math.random() * width,
    y: startAnywhere ? Math.random() * height : -16 - Math.random() * 60,
    speedY: 26 + depthFactor * 38 + Math.random() * 14, // px/sec
    baseOpacity: 0.65 + Math.random() * 0.35, // 0.65 to 1.0
    swayAmp: 10 + Math.random() * 20,
    swaySpeed: 0.7 + Math.random() * 1.1,
    swayPhase: Math.random() * Math.PI * 2,
    twinkleSpeed: 1.8 + Math.random() * 2.6,
    twinklePhase: Math.random() * Math.PI * 2,
  };
}

export default function ChristmasSnowOverlay({ enabled = true }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!enabled) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const whiteSprite = createGlossySprite('white');
    const goldSprite = createGlossySprite('gold');

    let viewW = window.innerWidth;
    let viewH = window.innerHeight;
    let flakes = [];
    let rafId = 0;
    let lastTime = performance.now();

    const getTargetCount = (w) => (w >= 768 ? 82 : 40);

    const setupSize = () => {
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(viewW * dpr));
      canvas.height = Math.max(1, Math.round(viewH * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = getTargetCount(viewW);
      if (flakes.length === 0) {
        flakes = Array.from({ length: targetCount }, () =>
          createFlake(viewW, viewH, true)
        );
      } else if (flakes.length < targetCount) {
        while (flakes.length < targetCount) {
          flakes.push(createFlake(viewW, viewH, true));
        }
      } else if (flakes.length > targetCount) {
        flakes = flakes.slice(0, targetCount);
      }
    };

    setupSize();
    window.addEventListener('resize', setupSize, { passive: true });

    const render = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const t = now / 1000;

      ctx.clearRect(0, 0, viewW, viewH);

      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i];
        f.y += f.speedY * dt;

        if (f.y > viewH + 20) {
          flakes[i] = createFlake(viewW, viewH, false);
          continue;
        }

        const swayX = Math.sin(t * f.swaySpeed + f.swayPhase) * f.swayAmp;
        const drawX = f.x + swayX;

        // Subtle glossy shimmer/twinkle pulse
        const twinkle = 0.8 + 0.2 * Math.sin(t * f.twinkleSpeed + f.twinklePhase);
        const alpha = Math.min(1, f.baseOpacity * twinkle);

        // Sprite canvas includes soft glow halo around the core (radius 13 of 32 -> ~2.46x)
        const drawSize = f.size * 2.6;
        const sprite = f.isGold ? goldSprite : whiteSprite;

        ctx.globalAlpha = alpha;
        ctx.drawImage(
          sprite,
          drawX - drawSize / 2,
          f.y - drawSize / 2,
          drawSize,
          drawSize
        );
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', setupSize);
      ctx.clearRect(0, 0, viewW, viewH);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 9999,
      }}
    />
  );
}
