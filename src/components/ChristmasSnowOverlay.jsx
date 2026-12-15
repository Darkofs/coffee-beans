import React, { useEffect, useRef, useState } from 'react';

function createCrystalSprite(type, variant = 0) {
  const size = 96;
  const sprite = document.createElement('canvas');
  sprite.width = size;
  sprite.height = size;
  const sctx = sprite.getContext('2d');
  if (!sctx) return sprite;

  const cx = size / 2;
  const cy = size / 2;

  // Soft outer radial glow behind the crystal
  const glow = sctx.createRadialGradient(cx, cy, 4, cx, cy, 44);
  if (type === 'gold') {
    glow.addColorStop(0, 'rgba(255, 224, 102, 0.58)');
    glow.addColorStop(0.45, 'rgba(245, 176, 65, 0.2)');
    glow.addColorStop(1, 'rgba(245, 176, 65, 0)');
  } else {
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.65)');
    glow.addColorStop(0.45, 'rgba(235, 244, 255, 0.22)');
    glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  }
  sctx.fillStyle = glow;
  sctx.beginPath();
  sctx.arc(cx, cy, 44, 0, Math.PI * 2);
  sctx.fill();

  sctx.save();
  sctx.translate(cx, cy);

  // Glossy metallic / ice linear gradient along crystal arms
  const armLen = 28;
  const strokeGrad = sctx.createLinearGradient(-armLen, -armLen, armLen, armLen);
  if (type === 'gold') {
    strokeGrad.addColorStop(0, '#FFF6C8');
    strokeGrad.addColorStop(0.45, '#FFD700');
    strokeGrad.addColorStop(0.85, '#F5B041');
    strokeGrad.addColorStop(1, '#FFF3B0');
  } else {
    strokeGrad.addColorStop(0, '#FFFFFF');
    strokeGrad.addColorStop(0.5, '#F5FAFF');
    strokeGrad.addColorStop(1, '#FFFFFF');
  }

  sctx.strokeStyle = strokeGrad;
  sctx.lineCap = 'round';
  sctx.lineJoin = 'round';

  // Draw 6 symmetrical dendritic snow crystal arms
  for (let i = 0; i < 6; i += 1) {
    sctx.save();
    sctx.rotate((i * Math.PI) / 3);

    // Primary crystal spine
    sctx.lineWidth = 3.2;
    sctx.beginPath();
    sctx.moveTo(0, 0);
    sctx.lineTo(0, -armLen);
    sctx.stroke();

    // Inner chevron branches
    sctx.lineWidth = 2.4;
    const y1 = variant === 0 ? -12 : -11;
    const b1 = variant === 0 ? 7.5 : 8.5;
    sctx.beginPath();
    sctx.moveTo(-b1, y1 - b1 * 0.85);
    sctx.lineTo(0, y1);
    sctx.lineTo(b1, y1 - b1 * 0.85);
    sctx.stroke();

    // Outer chevron branches
    sctx.lineWidth = 2.0;
    const y2 = variant === 0 ? -20 : -19.5;
    const b2 = variant === 0 ? 5.5 : 6.2;
    sctx.beginPath();
    sctx.moveTo(-b2, y2 - b2 * 0.85);
    sctx.lineTo(0, y2);
    sctx.lineTo(b2, y2 - b2 * 0.85);
    sctx.stroke();

    // Delicate tip diamond / crystal prong
    if (variant === 1) {
      sctx.lineWidth = 1.6;
      sctx.beginPath();
      sctx.moveTo(-2.8, -25.5);
      sctx.lineTo(0, -28.5);
      sctx.lineTo(2.8, -25.5);
      sctx.stroke();
    }

    sctx.restore();
  }

  // Glossy hexagonal core highlight
  sctx.fillStyle = type === 'gold' ? '#FFF3B0' : '#FFFFFF';
  sctx.beginPath();
  for (let i = 0; i < 6; i += 1) {
    const a = (i * Math.PI) / 3;
    const px = Math.cos(a) * 4.5;
    const py = Math.sin(a) * 4.5;
    if (i === 0) sctx.moveTo(px, py);
    else sctx.lineTo(px, py);
  }
  sctx.closePath();
  sctx.fill();

  // Sharp specular pinpoint on top-left of crystal center
  sctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  sctx.beginPath();
  sctx.arc(-1.2, -1.2, 2.1, 0, Math.PI * 2);
  sctx.fill();

  sctx.restore();
  return sprite;
}

function createFlake(width) {
  const isGold = Math.random() >= 0.65; // ~65% glossy white, ~35% glossy gold
  const size = 6 + Math.random() * 8; // 6px to 14px crisp crystal diameter
  const depthFactor = (size - 6) / 8; // 0 (distant) to 1 (foreground)

  return {
    isGold,
    variant: Math.random() > 0.5 ? 1 : 0,
    size,
    x: Math.random() * width,
    // Always enter just above the top edge so snow falls naturally top-to-bottom
    y: -22 - Math.random() * 24,
    speedY: 22 + depthFactor * 30 + Math.random() * 12, // gentle slow snowfall (px/sec)
    baseOpacity: 0.65 + Math.random() * 0.35, // 0.65 to 1.0
    swayAmp: 10 + Math.random() * 20,
    swaySpeed: 0.65 + Math.random() * 0.9,
    swayPhase: Math.random() * Math.PI * 2,
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: (Math.random() - 0.5) * 0.9,
    twinkleSpeed: 1.8 + Math.random() * 2.4,
    twinklePhase: Math.random() * Math.PI * 2,
  };
}

export default function ChristmasSnowOverlay({ enabled = true }) {
  const canvasRef = useRef(null);
  const [pageReady, setPageReady] = useState(() => {
    if (typeof document === 'undefined') return false;
    return document.readyState === 'complete';
  });

  // Only begin snowfall after the website has completely loaded
  useEffect(() => {
    if (pageReady) return undefined;
    const onLoad = () => setPageReady(true);
    window.addEventListener('load', onLoad, { once: true });
    return () => window.removeEventListener('load', onLoad);
  }, [pageReady]);

  useEffect(() => {
    if (!enabled || !pageReady) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const whiteSprites = [
      createCrystalSprite('white', 0),
      createCrystalSprite('white', 1),
    ];
    const goldSprites = [
      createCrystalSprite('gold', 0),
      createCrystalSprite('gold', 1),
    ];

    let viewW = window.innerWidth;
    let viewH = window.innerHeight;
    let flakes = [];
    let rafId = 0;
    let lastTime = performance.now();
    let spawnAccumulator = 0;

    const getTargetCount = (w) => (w >= 768 ? 80 : 40);
    // Gradual trickle interval (seconds per crystal) so the screen fills slowly top-to-bottom
    const getSpawnInterval = (w) => (w >= 768 ? 0.16 : 0.28);

    const setupSize = () => {
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(viewW * dpr));
      canvas.height = Math.max(1, Math.round(viewH * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = getTargetCount(viewW);
      if (flakes.length > targetCount) {
        flakes = flakes.slice(0, targetCount);
      }
    };

    setupSize();
    // Start with a single gentle lead crystal at the top edge so snow enters gradually
    flakes.push(createFlake(viewW));
    window.addEventListener('resize', setupSize, { passive: true });

    const render = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const t = now / 1000;

      const targetCount = getTargetCount(viewW);
      if (flakes.length < targetCount) {
        spawnAccumulator += dt;
        const interval = getSpawnInterval(viewW);
        while (spawnAccumulator >= interval && flakes.length < targetCount) {
          spawnAccumulator -= interval;
          flakes.push(createFlake(viewW));
        }
      }

      ctx.clearRect(0, 0, viewW, viewH);

      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i];
        f.y += f.speedY * dt;
        f.rotation += f.rotationSpeed * dt;

        if (f.y > viewH + 26) {
          flakes[i] = createFlake(viewW);
          continue;
        }

        const swayX = Math.sin(t * f.swaySpeed + f.swayPhase) * f.swayAmp;
        const drawX = f.x + swayX;

        // Subtle glossy shimmer/twinkle pulse on crystal highlights
        const twinkle = 0.78 + 0.22 * Math.sin(t * f.twinkleSpeed + f.twinklePhase);
        const alpha = Math.min(1, f.baseOpacity * twinkle);

        // Sprite canvas has 56px crystal inside 96px glow frame (~1.72x scale)
        const drawSize = f.size * 1.9;
        const sprite = f.isGold
          ? goldSprites[f.variant]
          : whiteSprites[f.variant];

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(drawX, f.y);
        ctx.rotate(f.rotation);
        ctx.drawImage(sprite, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', setupSize);
      ctx.clearRect(0, 0, viewW, viewH);
    };
  }, [enabled, pageReady]);

  if (!enabled || !pageReady) return null;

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
