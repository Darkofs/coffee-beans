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

  sctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  sctx.beginPath();
  sctx.arc(-1.2, -1.2, 2.1, 0, Math.PI * 2);
  sctx.fill();

  sctx.restore();
  return sprite;
}

function createFlake(width, customX = null, customY = null) {
  const isGold = Math.random() >= 0.65; // ~65% glossy white, ~35% glossy gold
  const size = 6 + Math.random() * 8; // 6px to 14px crystal diameter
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

function getElementSurfaceRect(el) {
  const tag = el.tagName;
  if (tag === 'H1' || tag === 'H2') {
    const range = document.createRange();
    range.selectNodeContents(el);
    const textRect = range.getBoundingClientRect();
    if (textRect.width > 60 && textRect.height > 16) {
      return textRect;
    }
  }
  return el.getBoundingClientRect();
}

function drawSnowMountainHat(ctx, rect, amount, seed, isHeading) {
  if (amount <= 0.03) return;
  const inset = isHeading ? 4 : Math.min(18, rect.width * 0.12);
  const left = rect.left + inset;
  const right = rect.right - inset;
  const span = right - left;
  if (span < 48) return;

  const baseY = rect.top + (isHeading ? 3 : 1);
  const maxPeak = (isHeading ? 14 : 11) * Math.min(1, amount);
  const peakOffsetA = 0.28 + (seed % 7) * 0.015;
  const peakOffsetB = 0.72 - (seed % 5) * 0.015;

  const x0 = left;
  const x1 = left + span * peakOffsetA;
  const xMid = left + span * 0.5;
  const x2 = left + span * peakOffsetB;
  const xEnd = right;

  const h1 = maxPeak * (0.88 + (seed % 3) * 0.08);
  const hMid = maxPeak * 0.68;
  const h2 = maxPeak * (0.95 - (seed % 4) * 0.06);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x0, baseY);
  // Left slope up to first snowy peak
  ctx.bezierCurveTo(
    x0 + span * 0.08,
    baseY - h1 * 0.25,
    x1 - span * 0.1,
    baseY - h1,
    x1,
    baseY - h1
  );
  // Gentle alpine saddle between peaks
  ctx.bezierCurveTo(
    x1 + span * 0.08,
    baseY - h1,
    xMid - span * 0.06,
    baseY - hMid,
    xMid,
    baseY - hMid
  );
  // Rise to second peak
  ctx.bezierCurveTo(
    xMid + span * 0.06,
    baseY - hMid,
    x2 - span * 0.08,
    baseY - h2,
    x2,
    baseY - h2
  );
  // Taper smoothly down to right edge
  ctx.bezierCurveTo(
    x2 + span * 0.1,
    baseY - h2,
    xEnd - span * 0.08,
    baseY - h2 * 0.22,
    xEnd,
    baseY
  );
  // Soft rounded underside hug
  ctx.quadraticCurveTo(xMid, baseY + 1.8, x0, baseY);
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, baseY - maxPeak, 0, baseY + 2);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
  grad.addColorStop(0.65, 'rgba(238, 245, 255, 0.93)');
  grad.addColorStop(1, 'rgba(255, 243, 188, 0.88)');

  ctx.shadowColor = 'rgba(255, 255, 255, 0.42)';
  ctx.shadowBlur = 7;
  ctx.fillStyle = grad;
  ctx.fill();

  // Crisp luminous ridge highlight along the snow peak
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.restore();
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
    let frameCounter = 0;

    // Interactive pointer state for mouse & touch snow repulsion
    const pointer = {
      active: false,
      x: -9999,
      y: -9999,
      vx: 0,
      vy: 0,
      lastMoveTime: 0,
    };

    // Track snow accumulation ("mountain hat") per heading & primary CTA button
    const surfaceMap = new WeakMap();
    let surfaceNodes = [];

    const refreshSurfaceNodes = () => {
      const candidates = document.querySelectorAll(
        'h1, h2, main button, header button, footer button'
      );
      const next = [];
      candidates.forEach((el, idx) => {
        if (el.closest('[aria-hidden="true"]')) return;
        const r = el.getBoundingClientRect();
        // Only cap prominent headings and full buttons (ignore tiny icon buttons)
        if (r.width >= 96 && r.height >= 28) {
          if (!surfaceMap.has(el)) {
            surfaceMap.set(el, {
              amount: 0,
              seed: idx + 1,
              isHeading: el.tagName === 'H1' || el.tagName === 'H2',
            });
          }
          next.push(el);
        }
      });
      surfaceNodes = next;
    };

    const getTargetCount = (w) => (w >= 768 ? 80 : 40);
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
      refreshSurfaceNodes();
    };

    const updatePointer = (clientX, clientY) => {
      const now = performance.now();
      const dt = Math.max(8, now - (pointer.lastMoveTime || now - 16)) / 1000;
      if (pointer.active) {
        pointer.vx = Math.max(-900, Math.min(900, (clientX - pointer.x) / dt));
        pointer.vy = Math.max(-900, Math.min(900, (clientY - pointer.y) / dt));
      }
      pointer.x = clientX;
      pointer.y = clientY;
      pointer.active = true;
      pointer.lastMoveTime = now;
    };

    const onMouseMove = (e) => updatePointer(e.clientX, e.clientY);
    const onTouchStart = (e) => {
      if (e.touches?.[0]) {
        pointer.active = false; // avoid jump velocity on first touch
        updatePointer(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    const onTouchMove = (e) => {
      if (e.touches?.[0]) {
        updatePointer(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    const onPointerEnd = () => {
      pointer.active = false;
      pointer.vx = 0;
      pointer.vy = 0;
    };

    setupSize();
    flakes.push(createFlake(viewW));

    window.addEventListener('resize', setupSize, { passive: true });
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
      frameCounter += 1;

      if (frameCounter % 60 === 0) {
        refreshSurfaceNodes();
      }

      // Decay pointer velocity when cursor/finger pauses
      if (pointer.active && now - pointer.lastMoveTime > 90) {
        pointer.vx *= 0.85;
        pointer.vy *= 0.85;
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

      // Gather currently visible surfaces for snow mountain caps & landing collision
      const visibleSurfaces = [];
      for (let s = 0; s < surfaceNodes.length; s += 1) {
        const el = surfaceNodes[s];
        if (!el.isConnected) continue;
        const state = surfaceMap.get(el);
        if (!state) continue;
        const rect = getElementSurfaceRect(el);
        if (rect.width < 48 || rect.bottom < 0 || rect.top > viewH + 20) continue;
        // Skip elements behind navbar top bar
        if (!el.closest('header') && rect.top < 74) continue;

        // Gentle baseline accumulation + brush-off when cursor/finger sweeps across the snow hat
        if (state.amount < 0.28) {
          state.amount = Math.min(0.28, state.amount + dt * 0.032);
        }
        if (
          pointer.active &&
          pointer.x >= rect.left &&
          pointer.x <= rect.right &&
          Math.abs(pointer.y - rect.top) < 18 &&
          (Math.abs(pointer.vx) > 60 || Math.abs(pointer.vy) > 60)
        ) {
          state.amount = Math.max(0.08, state.amount - dt * 0.55);
        }

        visibleSurfaces.push({ rect, state });
      }

      ctx.clearRect(0, 0, viewW, viewH);

      // Draw accumulated snow mountain hats along top edges of headings & buttons
      for (let s = 0; s < visibleSurfaces.length; s += 1) {
        const { rect, state } = visibleSurfaces[s];
        drawSnowMountainHat(ctx, rect, state.amount, state.seed, state.isHeading);
      }

      const repelRadius = viewW >= 768 ? 135 : 105;

      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i];

        const swayX = Math.sin(t * f.swaySpeed + f.swayPhase) * f.swayAmp;
        let currX = f.x + swayX;

        // Interactive cursor & finger wind/repulsion physics
        if (pointer.active) {
          const dx = currX - pointer.x;
          const dy = f.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < repelRadius * repelRadius && distSq > 0.01) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / repelRadius) * 520;
            const nx = dx / dist;
            const ny = dy / dist;
            f.vx += (nx * force + pointer.vx * 0.22) * dt;
            f.vy += (ny * force * 0.65 + pointer.vy * 0.14) * dt;
            f.rotationSpeed += nx * 0.08;
          }
        }

        // Apply impulse velocity with smooth air drag
        f.x += f.vx * dt;
        f.y += (f.speedY + f.vy) * dt;
        f.vx *= 0.93;
        f.vy *= 0.93;
        f.rotation += f.rotationSpeed * dt;
        f.rotationSpeed *= 0.985;

        currX = f.x + swayX;

        // Check if falling snow crystal lands on a heading or button's snow mountain hat
        let landed = false;
        if (f.y > 76) {
          for (let s = 0; s < visibleSurfaces.length; s += 1) {
            const { rect, state } = visibleSurfaces[s];
            const inset = state.isHeading ? 4 : 14;
            if (
              currX >= rect.left + inset &&
              currX <= rect.right - inset &&
              f.y >= rect.top - 6 &&
              f.y <= rect.top + 6
            ) {
              state.amount = Math.min(1, state.amount + 0.085);
              landed = true;
              break;
            }
          }
        }

        if (landed || f.y > viewH + 26 || f.x < -80 || f.x > viewW + 80) {
          flakes[i] = createFlake(viewW);
          continue;
        }

        const twinkle = 0.78 + 0.22 * Math.sin(t * f.twinkleSpeed + f.twinklePhase);
        const alpha = Math.min(1, f.baseOpacity * twinkle);

        const drawSize = f.size * 1.9;
        const sprite = f.isGold
          ? goldSprites[f.variant]
          : whiteSprites[f.variant];

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(currX, f.y);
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
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseleave', onPointerEnd);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onPointerEnd);
      window.removeEventListener('touchcancel', onPointerEnd);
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
