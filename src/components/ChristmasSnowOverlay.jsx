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

  for (let i = 0; i < 6; i += 1) {
    sctx.save();
    sctx.rotate((i * Math.PI) / 3);

    sctx.lineWidth = 3.2;
    sctx.beginPath();
    sctx.moveTo(0, 0);
    sctx.lineTo(0, -armLen);
    sctx.stroke();

    sctx.lineWidth = 2.4;
    const y1 = variant === 0 ? -12 : -11;
    const b1 = variant === 0 ? 7.5 : 8.5;
    sctx.beginPath();
    sctx.moveTo(-b1, y1 - b1 * 0.85);
    sctx.lineTo(0, y1);
    sctx.lineTo(b1, y1 - b1 * 0.85);
    sctx.stroke();

    sctx.lineWidth = 2.0;
    const y2 = variant === 0 ? -20 : -19.5;
    const b2 = variant === 0 ? 5.5 : 6.2;
    sctx.beginPath();
    sctx.moveTo(-b2, y2 - b2 * 0.85);
    sctx.lineTo(0, y2);
    sctx.lineTo(b2, y2 - b2 * 0.85);
    sctx.stroke();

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

  sctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  sctx.beginPath();
  sctx.arc(-1.2, -1.2, 2.1, 0, Math.PI * 2);
  sctx.fill();

  sctx.restore();
  return sprite;
}

function createFlake(width, customX = null, customY = null) {
  const isGold = Math.random() >= 0.65;
  const size = 6 + Math.random() * 8;
  const depthFactor = (size - 6) / 8;

  return {
    isGold,
    variant: Math.random() > 0.5 ? 1 : 0,
    size,
    x: customX !== null ? customX : Math.random() * width,
    y: customY !== null ? customY : -22 - Math.random() * 24,
    vx: 0,
    vy: 0,
    speedY: 22 + depthFactor * 30 + Math.random() * 12,
    baseOpacity: 0.65 + Math.random() * 0.35,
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
  const [pageReady, setPageReady] = useState(
    () => typeof document !== 'undefined' && document.readyState === 'complete'
  );

  // Start snow only after the page has finished loading
  useEffect(() => {
    if (pageReady || typeof window === 'undefined') return undefined;
    const onLoad = () => setPageReady(true);
    window.addEventListener('load', onLoad, { once: true });
    const fallback = setTimeout(onLoad, 2200);
    return () => {
      window.removeEventListener('load', onLoad);
      clearTimeout(fallback);
    };
  }, [pageReady]);

  // Attach GPU-locked CSS snow mountain hats directly to prominent headings & buttons
  // so they scroll in 100% lockstep with page content (zero jumping/lagging on fast mobile scroll)
  useEffect(() => {
    if (!enabled || !pageReady || typeof document === 'undefined') return undefined;

    const applySnowCaps = () => {
      const candidates = document.querySelectorAll('h1, h2, main button');
      candidates.forEach((el) => {
        if (el.closest('[aria-hidden="true"]')) return;
        const style = window.getComputedStyle(el);
        // Never cap elements with overflow:hidden (pseudo-element would clip) or tiny icon controls
        if (style.overflow === 'hidden' || style.overflowY === 'hidden') return;
        const rect = el.getBoundingClientRect();
        if (rect.width >= 110 && rect.height >= 32) {
          const kind = el.tagName === 'H1' || el.tagName === 'H2' ? 'heading' : 'button';
          if (el.getAttribute('data-snow-cap') !== kind) {
            el.setAttribute('data-snow-cap', kind);
          }
        }
      });
    };

    const initTimer = setTimeout(applySnowCaps, 350);

    let debounceId = 0;
    const observer = new MutationObserver(() => {
      clearTimeout(debounceId);
      debounceId = setTimeout(applySnowCaps, 250);
    });
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      clearTimeout(initTimer);
      clearTimeout(debounceId);
      observer.disconnect();
      document.querySelectorAll('[data-snow-cap]').forEach((el) => {
        el.removeAttribute('data-snow-cap');
      });
    };
  }, [enabled, pageReady]);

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
    let viewH = Math.max(window.innerHeight, window.screen?.height || window.innerHeight);
    let flakes = [];
    let rafId = 0;
    let lastTime = performance.now();
    let spawnAccumulator = 0;

    const pointer = {
      active: false,
      x: -9999,
      y: -9999,
      vx: 0,
      vy: 0,
      lastMoveTime: 0,
    };

    const getTargetCount = (w) => (w >= 768 ? 76 : 36);
    const getSpawnInterval = (w) => (w >= 768 ? 0.17 : 0.3);

    const setupSize = (force = false) => {
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      // Ignore small vertical resizes from mobile browser address bar hiding/showing during fast scroll
      if (!force && nextW === viewW && Math.abs(nextH - viewH) < 150) {
        return;
      }
      viewW = nextW;
      viewH = nextH;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.max(1, Math.round(viewW * dpr));
      canvas.height = Math.max(1, Math.round(viewH * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = getTargetCount(viewW);
      if (flakes.length > targetCount) {
        flakes = flakes.slice(0, targetCount);
      }
    };

    const updatePointer = (clientX, clientY, isTouch = false) => {
      const now = performance.now();
      const dt = Math.max(10, now - (pointer.lastMoveTime || now - 16)) / 1000;
      if (pointer.active) {
        const dx = (clientX - pointer.x) / dt;
        const dy = (clientY - pointer.y) / dt;
        // On touch devices, dampen vertical scroll swipe so fast vertical scrolling doesn't fling snow up/down
        pointer.vx = Math.max(-750, Math.min(750, dx));
        pointer.vy = isTouch
          ? Math.max(-120, Math.min(120, dy * 0.15))
          : Math.max(-650, Math.min(650, dy));
      }
      pointer.x = clientX;
      pointer.y = clientY;
      pointer.active = true;
      pointer.lastMoveTime = now;
    };

    const onMouseMove = (e) => updatePointer(e.clientX, e.clientY, false);
    const onTouchStart = (e) => {
      if (e.touches?.[0]) {
        pointer.active = false;
        updatePointer(e.touches[0].clientX, e.touches[0].clientY, true);
      }
    };
    const onTouchMove = (e) => {
      if (e.touches?.[0]) {
        updatePointer(e.touches[0].clientX, e.touches[0].clientY, true);
      }
    };
    const onPointerEnd = () => {
      pointer.active = false;
      pointer.vx = 0;
      pointer.vy = 0;
    };
    const onResize = () => setupSize(false);

    setupSize(true);
    flakes.push(createFlake(viewW));

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mouseleave', onPointerEnd, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onPointerEnd, { passive: true });
    window.addEventListener('touchcancel', onPointerEnd, { passive: true });

    const render = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const t = now / 1000;

      if (pointer.active && now - pointer.lastMoveTime > 90) {
        pointer.vx *= 0.84;
        pointer.vy *= 0.84;
      }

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

      const repelRadius = viewW >= 768 ? 130 : 90;

      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i];

        if (pointer.active) {
          const dx = f.x - pointer.x;
          const dy = f.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < repelRadius * repelRadius && distSq > 1) {
            const dist = Math.sqrt(distSq);
            const strength = (1 - dist / repelRadius) ** 2;
            const push = strength * 420 * dt;
            f.vx += (dx / dist) * push + pointer.vx * strength * 0.24 * dt;
            f.vy += (dy / dist) * push * 0.55 + pointer.vy * strength * 0.18 * dt;
            f.rotationSpeed += (dx >= 0 ? 1 : -1) * strength * 2.4 * dt;
          }
        }

        const drag = Math.pow(0.06, dt);
        f.vx *= drag;
        f.vy *= drag;
        f.rotationSpeed *= Math.pow(0.55, dt);
        if (Math.abs(f.rotationSpeed) < 0.22) {
          f.rotationSpeed = f.rotationSpeed >= 0 ? 0.25 : -0.25;
        }

        f.y += (f.speedY + f.vy) * dt;
        const swayVelocity = Math.cos(t * f.swaySpeed + f.swayPhase) * f.swayAmp;
        f.x += (swayVelocity + f.vx) * dt;
        f.rotation += f.rotationSpeed * dt;

        if (f.y > viewH + 28) {
          flakes[i] = createFlake(viewW);
          continue;
        }
        if (f.x > viewW + 28) f.x = -24;
        if (f.x < -28) f.x = viewW + 24;

        const twinkle = 0.78 + 0.22 * Math.sin(t * f.twinkleSpeed + f.twinklePhase);
        const alpha = Math.min(1, f.baseOpacity * twinkle);
        const sprite = f.isGold ? goldSprites[f.variant] : whiteSprites[f.variant];
        const drawSize = f.size * 2.25;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rotation);
        ctx.drawImage(sprite, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseleave', onPointerEnd);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onPointerEnd);
      window.removeEventListener('touchcancel', onPointerEnd);
    };
  }, [enabled, pageReady]);

  if (!enabled || !pageReady) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed top-0 left-0 w-screen h-[100lvh] pointer-events-none z-[9999]"
    />
  );
}
