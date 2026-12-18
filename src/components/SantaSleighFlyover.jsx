import React, { useEffect, useRef, useState } from 'react';

/*
  Christmas Special Edition — Realistic Santa & Reindeer Sleigh Flyover
  Features a richly shaded vector sleigh with a glowing brass bow lantern,
  waving Santa with velvet fur trim, overflowing gift sack, and three
  depth-layered galloping reindeer led by Rudolph's glowing red nose.
  Alternates Left → Right (matching festive sky-flyover direction) and
  Right → Left across the viewport with a sparkling golden stardust trail.
  Zero external image blocking, pointer-events: none, respects reduced motion.
*/

const SVG_W = 580;
const SVG_H = 160;

function Reindeer({ x, y, delay = 0, rudolph = false, scale = 1, opacity = 1 }) {
  const d = `${delay}s`;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      <g className="rd-body" style={{ animationDelay: d }}>
        {/* Far-side legs (depth shaded) */}
        <g transform="translate(28 43)">
          <path
            className="rd-leg rd-leg-b"
            style={{ animationDelay: `${delay + 0.09}s` }}
            d="M0 0 C-3 9 -8 16 -5 24 L-4 33"
            stroke="#341d0f"
            strokeWidth="4.4"
            fill="none"
            strokeLinecap="round"
          />
        </g>
        <g transform="translate(74 42)">
          <path
            className="rd-leg rd-leg-a"
            style={{ animationDelay: `${delay + 0.09}s` }}
            d="M0 0 C3 9 1 16 3 24 L2 33"
            stroke="#341d0f"
            strokeWidth="4.4"
            fill="none"
            strokeLinecap="round"
          />
        </g>

        {/* Fluffy white tail */}
        <path d="M16 29 Q6 21 9 31 Q13 37 19 33 Z" fill="#f7f0e2" />

        {/* Muscular torso with sunlit top & warm cream belly */}
        <ellipse cx="50" cy="33" rx="33" ry="14" fill="url(#rdBody)" />
        <ellipse cx="53" cy="40.5" rx="23" ry="5.8" fill="#d9b086" opacity="0.6" />
        <path d="M22 27 Q50 17 80 25" stroke="#c78f5c" strokeWidth="1.6" fill="none" opacity="0.65" />

        {/* Near-side galloping legs + dark hooves */}
        <g transform="translate(25 43)">
          <path
            className="rd-leg rd-leg-a"
            style={{ animationDelay: d }}
            d="M0 0 C-3 9 -8 16 -5 24 L-4 33"
            stroke="url(#rdLeg)"
            strokeWidth="4.8"
            fill="none"
            strokeLinecap="round"
          />
          <ellipse
            className="rd-leg rd-leg-a"
            style={{ animationDelay: d }}
            cx="-4"
            cy="34"
            rx="2.8"
            ry="1.7"
            fill="#180c06"
          />
        </g>
        <g transform="translate(76 42)">
          <path
            className="rd-leg rd-leg-b"
            style={{ animationDelay: d }}
            d="M0 0 C3 9 1 16 3 24 L2 33"
            stroke="url(#rdLeg)"
            strokeWidth="4.8"
            fill="none"
            strokeLinecap="round"
          />
          <ellipse
            className="rd-leg rd-leg-b"
            style={{ animationDelay: d }}
            cx="2"
            cy="34"
            rx="2.8"
            ry="1.7"
            fill="#180c06"
          />
        </g>

        {/* Crimson leather collar & jingle bells */}
        <path d="M70 21 Q77 34 73 45" stroke="#be151e" strokeWidth="4.2" fill="none" strokeLinecap="round" />
        <path d="M29 22 Q50 30 71 23" stroke="url(#goldTrim)" strokeWidth="2.1" fill="none" />
        <circle cx="75" cy="30" r="2.3" fill="url(#goldBall)" />
        <circle cx="74.5" cy="36.5" r="2.3" fill="url(#goldBall)" />
        <circle cx="73.2" cy="42.5" r="2.1" fill="url(#goldBall)" />

        {/* Neck with light mane tuft & sculpted head */}
        <path d="M68 28 Q76 13 89 7 L95 14 Q84 20 80 35 Z" fill="url(#rdBody)" />
        <path d="M84 11 Q79 18 78 27" stroke="#f2e1c7" strokeWidth="3.2" fill="none" strokeLinecap="round" opacity="0.75" />

        <g className="rd-head" style={{ animationDelay: d }}>
          <ellipse cx="95" cy="9" rx="10.5" ry="6.8" fill="url(#rdBody)" transform="rotate(14 95 9)" />
          <path d="M99 8 Q110 10 111 15.5 Q105 18.5 98 14 Z" fill="#8f5c35" />
          {/* Expressive eye */}
          <circle cx="95" cy="6.2" r="1.4" fill="#120804" />
          <circle cx="95.4" cy="5.8" r="0.45" fill="#ffffff" />
          {/* Ear */}
          <path d="M87 3 Q82 -2 85 6 Z" fill="#6b4226" />
          {/* Branched realistic antlers */}
          <g stroke="#efe0c2" strokeWidth="1.9" fill="none" strokeLinecap="round">
            <path d="M91 2 Q86 -11 79 -18" />
            <path d="M86 -8 Q80 -8 75 -5" />
            <path d="M83 -14 Q84 -21 89 -26" />
            <path d="M94 1 Q95 -10 101 -16" />
            <path d="M96 -8 Q102 -9 106 -13" />
          </g>
          {/* Rudolph glowing nose or classic dark nose */}
          {rudolph ? (
            <>
              <circle
                cx="111"
                cy="15"
                r="8"
                fill="#ff2a2a"
                opacity="0.45"
                filter="url(#softGlow)"
                className="rudolph-glow"
              />
              <circle cx="111" cy="15" r="3" fill="url(#rudolphNose)" />
              <circle cx="110.2" cy="14" r="0.9" fill="#ffffff" opacity="0.85" />
            </>
          ) : (
            <circle cx="110.2" cy="15" r="2.1" fill="#1a0c06" />
          )}
        </g>
      </g>
    </g>
  );
}

function SleighArt() {
  return (
    <svg
      viewBox={`-10 -32 ${SVG_W + 20} ${SVG_H + 34}`}
      width="100%"
      height="100%"
      aria-hidden="true"
      style={{ overflow: 'visible' }}
    >
      <defs>
        <linearGradient id="sleighRed" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff5358" />
          <stop offset="0.42" stopColor="#c4121b" />
          <stop offset="1" stopColor="#56060a" />
        </linearGradient>
        <linearGradient id="goldTrim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff6c7" />
          <stop offset="0.42" stopColor="#f2ce5e" />
          <stop offset="1" stopColor="#946e1c" />
        </linearGradient>
        <radialGradient id="goldBall" cx="0.35" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#fffce8" />
          <stop offset="0.5" stopColor="#ecc24a" />
          <stop offset="1" stopColor="#825e12" />
        </radialGradient>
        <linearGradient id="rdBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b57b46" />
          <stop offset="0.58" stopColor="#7f4d29" />
          <stop offset="1" stopColor="#492813" />
        </linearGradient>
        <linearGradient id="rdLeg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7e4d29" />
          <stop offset="1" stopColor="#351d0e" />
        </linearGradient>
        <radialGradient id="rudolphNose" cx="0.35" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#ffd8d8" />
          <stop offset="0.45" stopColor="#ff2828" />
          <stop offset="1" stopColor="#980000" />
        </radialGradient>
        <linearGradient id="santaCoat" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff4248" />
          <stop offset="1" stopColor="#990b12" />
        </linearGradient>
        <radialGradient id="santaFace" cx="0.42" cy="0.38" r="0.7">
          <stop offset="0" stopColor="#ffe4cf" />
          <stop offset="1" stopColor="#e8ab84" />
        </radialGradient>
        <linearGradient id="sackGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d19a61" />
          <stop offset="1" stopColor="#6b411f" />
        </linearGradient>
        <radialGradient id="sleighAura" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffe180" stopOpacity="0.45" />
          <stop offset="1" stopColor="#ffd86b" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="lanternGlow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff7cc" stopOpacity="0.95" />
          <stop offset="0.45" stopColor="#ffcc4d" stopOpacity="0.45" />
          <stop offset="1" stopColor="#ffae00" stopOpacity="0" />
        </radialGradient>
        <filter id="softGlow" x="-120%" y="-120%" width="340%" height="340%">
          <feGaussianBlur stdDeviation="3.4" />
        </filter>
        <filter id="dropShadow" x="-20%" y="-20%" width="140%" height="160%">
          <feDropShadow dx="0" dy="5" stdDeviation="3.5" floodColor="#000" floodOpacity="0.5" />
        </filter>
      </defs>

      {/* Native orientation faces RIGHT (Left → Right flight) */}
      <g filter="url(#dropShadow)">
        {/* Warm magical aura behind sleigh */}
        <ellipse cx="110" cy="96" rx="115" ry="44" fill="url(#sleighAura)" />

        {/* Swaying golden leather reins connecting Santa to all 3 reindeer */}
        <g className="reins" fill="none" strokeLinecap="round">
          <path
            d="M154 64 Q236 92 310 72 Q382 54 446 65 Q488 71 516 58"
            stroke="url(#goldTrim)"
            strokeWidth="1.7"
          />
          <path
            d="M154 69 Q244 100 320 80 Q392 64 456 73"
            stroke="#c69d32"
            strokeWidth="1.25"
            opacity="0.82"
          />
        </g>

        {/* THREE-REINDEER TEAM — depth staggered, Rudolph leading at front-right */}
        <Reindeer x={202} y={54} delay={0.18} scale={0.9} opacity={0.94} />
        <Reindeer x={312} y={41} delay={0.09} scale={0.96} opacity={0.98} />
        <Reindeer x={424} y={29} delay={0} scale={1.02} rudolph />

        {/* ORNATE SLEIGH + SANTA */}
        <g className="sleigh-bob">
          {/* Overflowing burlap gift sack + wrapped Christmas boxes */}
          <path d="M32 68 Q24 28 50 17 Q60 9 71 19 Q92 34 86 68 Z" fill="url(#sackGrad)" />
          <path d="M51 20 Q59 13 68 20" stroke="#4a2b13" strokeWidth="2.2" fill="none" />
          {/* Emerald gift */}
          <rect x="38" y="31" width="19" height="17" rx="1.8" fill="#1e7e41" transform="rotate(-12 48 40)" />
          <rect x="46" y="29" width="3.2" height="21" fill="#f5d56c" transform="rotate(-12 48 40)" />
          {/* Sapphire gift */}
          <rect x="61" y="27" width="17" height="15" rx="1.8" fill="#1e53b2" transform="rotate(11 70 35)" />
          <rect x="68" y="26" width="3" height="17" fill="#fff5c7" transform="rotate(11 70 35)" />
          <path
            d="M63 26 Q68 20 71.5 26 Q75 20 80 26"
            stroke="#ff4d52"
            strokeWidth="2.1"
            fill="none"
            transform="rotate(11 70 35)"
          />
          {/* Gold-foil coffee reserve gift box */}
          <rect x="49" y="45" width="16" height="14" rx="1.5" fill="url(#goldTrim)" transform="rotate(-5 57 52)" />
          <rect x="55.5" y="44" width="2.8" height="16" fill="#a80f18" transform="rotate(-5 57 52)" />

          {/* SANTA CLAUS */}
          <g>
            {/* Velvet crimson coat + white fur front */}
            <path d="M96 86 Q94 52 119 46 Q144 50 144 86 Z" fill="url(#santaCoat)" />
            <path d="M118 47 L119 86" stroke="#ffffff" strokeWidth="4.4" opacity="0.94" />
            {/* Leather belt + gleaming gold buckle */}
            <rect x="96" y="69" width="48" height="6.2" rx="2" fill="#1a1110" />
            <rect x="114" y="67.5" width="9.5" height="9" rx="1.8" fill="none" stroke="url(#goldTrim)" strokeWidth="2.2" />

            {/* Rein arm holding golden reins */}
            <path d="M138 56 Q148 60 155 65" stroke="url(#santaCoat)" strokeWidth="7.2" strokeLinecap="round" fill="none" />
            <circle cx="155" cy="65.5" r="4.2" fill="#1a1110" />

            {/* Waving arm */}
            <g className="santa-wave">
              <path d="M102 56 Q91 44 89 31" stroke="url(#santaCoat)" strokeWidth="7.2" strokeLinecap="round" fill="none" />
              <path d="M87 35 Q91 33 93 29" stroke="#ffffff" strokeWidth="4.2" strokeLinecap="round" />
              <circle cx="89" cy="26" r="4.6" fill="#1a1110" />
            </g>

            {/* Face with rosy cheek & twinkling eye */}
            <circle cx="123" cy="34" r="10.8" fill="url(#santaFace)" />
            <circle cx="129" cy="35.6" r="2.6" fill="#f29780" opacity="0.82" />
            <circle cx="127.5" cy="31" r="1.35" fill="#2a1a14" />
            <circle cx="127.9" cy="30.6" r="0.45" fill="#ffffff" />

            {/* Flowing beard & curly moustache */}
            <path d="M110 34 Q108 53 121 62 Q134 57 136 38 Q131 44 123 43 Q114 44 110 34 Z" fill="#fcfcfc" />
            <path d="M119 39 Q125 36 132 39 Q126 42.5 119 39 Z" fill="#f3f3f3" stroke="#e0e0e0" strokeWidth="0.6" />
            <path d="M114 49 Q121 55 128 51" stroke="#e5e5e5" strokeWidth="1" fill="none" />

            {/* Velvet hat with bouncing pom-pom */}
            <path d="M110 28 Q112 13 127 12 Q139 13 148 24 Q139 20 133 24 L135 28 Z" fill="url(#santaCoat)" />
            <rect x="108" y="25" width="29" height="6.8" rx="3.4" fill="#ffffff" />
            <circle className="hat-pom" cx="149" cy="25" r="4.2" fill="#ffffff" />
          </g>

          {/* Gilded Crimson Sleigh Body */}
          <path
            d="M16 61 Q10 106 58 112 L152 112 Q180 110 186 85 Q188 72 175 72 L155 77 Q149 64 130 64 L90 66 L34 64 Q28 52 16 61 Z"
            fill="url(#sleighRed)"
            stroke="#3d0306"
            strokeWidth="1.2"
          />
          {/* Gold filigree & embossed ornaments */}
          <path d="M25 73 Q34 102 64 104 L150 104 Q172 102 178 85" stroke="url(#goldTrim)" strokeWidth="3.2" fill="none" />
          <path d="M44 85 Q60 79 76 85 Q92 91 108 85 Q124 79 140 85" stroke="url(#goldTrim)" strokeWidth="1.7" fill="none" opacity="0.88" />
          <circle cx="60" cy="94" r="2.5" fill="url(#goldBall)" />
          <circle cx="105" cy="94" r="2.5" fill="url(#goldBall)" />
          <circle cx="148" cy="92" r="2.5" fill="url(#goldBall)" />
          {/* Ornate back scroll */}
          <path d="M16 61 Q2 52 8 39 Q16 29 27 38 Q31 46 23 49" stroke="url(#goldTrim)" strokeWidth="3.4" fill="none" strokeLinecap="round" />
          {/* Specular lacquer highlight */}
          <path d="M29 71 Q40 67 82 69" stroke="#ffffff" strokeWidth="2.3" opacity="0.38" fill="none" strokeLinecap="round" />

          {/* Glowing Brass Bow Lantern */}
          <g transform="translate(182 70)">
            <circle cx="0" cy="3" r="16" fill="url(#lanternGlow)" className="rudolph-glow" />
            <rect x="-3.5" y="-2" width="7" height="10" rx="2" fill="#ffe999" stroke="url(#goldTrim)" strokeWidth="1.4" />
            <path d="M-4.5 -2 L4.5 -2 L0 -6 Z" fill="url(#goldTrim)" />
          </g>

          {/* Curved Gold Runners */}
          <g stroke="url(#goldTrim)" fill="none" strokeLinecap="round">
            <path d="M50 112 L46 127" strokeWidth="3.2" />
            <path d="M140 112 L144 127" strokeWidth="3.2" />
            <path d="M6 122 Q0 131 13 131 L164 131 Q191 131 197 110 Q199 100 190 100" strokeWidth="4.2" />
          </g>
        </g>
      </g>
    </svg>
  );
}

export default function SantaSleighFlyover({ enabled = true }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const [reduceMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    if (!enabled || reduceMotion) return undefined;
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return undefined;
    const ctx = canvas.getContext('2d');

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = [];
    const sizeFor = () => {
      const w = vw < 640 ? Math.min(340, vw * 0.88) : Math.min(580, vw * 0.44);
      return { w, h: (w * (SVG_H + 34)) / (SVG_W + 20) };
    };

    let raf = 0;
    let flightStart = 0;
    // Start first flyover promptly after load so visitors see Santa right away
    let nextFlightAt = performance.now() + 1800;
    let flying = false;
    let direction = 1; // 1 = Left → Right (like reference video), -1 = Right → Left
    let last = performance.now();

    const drawStar = (x, y, r, alpha, color) => {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, y - r * 2.3);
      ctx.quadraticCurveTo(x, y, x + r * 2.3, y);
      ctx.quadraticCurveTo(x, y, x, y + r * 2.3);
      ctx.quadraticCurveTo(x, y, x - r * 2.3, y);
      ctx.quadraticCurveTo(x, y, x, y - r * 2.3);
      ctx.fill();
    };

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, vw, vh);

      const { w, h } = sizeFor();
      const duration = vw < 640 ? 8200 : 12000;

      if (!flying && now >= nextFlightAt && !document.hidden) {
        flying = true;
        flightStart = now;
        wrap.style.opacity = '1';
      }

      if (flying) {
        const p = (now - flightStart) / duration;
        if (p >= 1) {
          flying = false;
          wrap.style.opacity = '0';
          direction *= -1;
          nextFlightAt = now + (vw < 640 ? 14000 : 18000);
        } else {
          const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          const lin = p * 0.58 + ease * 0.42;
          const x =
            direction === 1
              ? -w - 40 + lin * (vw + w + 80)
              : vw + 40 - lin * (vw + w + 80);

          const baseY = Math.max(76, vh * (vw < 640 ? 0.16 : 0.14));
          const arc = -Math.sin(Math.PI * p) * (vw < 640 ? 28 : 48);
          const bob = Math.sin(now / 420) * (vw < 640 ? 5 : 8);
          const y = baseY + arc + bob;
          const tilt = (Math.cos(Math.PI * p) * -3 + Math.cos(now / 420) * 1.1) * direction;

          wrap.style.width = `${w}px`;
          wrap.style.height = `${h}px`;
          wrap.style.transform = `translate3d(${x}px, ${y}px, 0) scaleX(${direction}) rotate(${
            tilt * direction
          }deg)`;

          // Sparkling golden & frost stardust streaming behind the sleigh runners
          const ex = direction === 1 ? x + w * 0.08 : x + w * 0.92;
          const ey = y + h * 0.84;
          const count = vw < 640 ? 3 : 5;
          for (let i = 0; i < count; i += 1) {
            particles.push({
              x: ex + (Math.random() - 0.5) * w * 0.12,
              y: ey + (Math.random() - 0.5) * 12,
              vx: -direction * (22 + Math.random() * 48),
              vy: 4 + Math.random() * 28,
              life: 0,
              max: 1.0 + Math.random() * 1.4,
              r: 0.7 + Math.random() * 1.8,
              star: Math.random() < 0.28,
              color: Math.random() < 0.68 ? '#ffd86b' : '#ffffff',
            });
          }

          // Rudolph's warm red nose glow leading the team
          const nx = direction === 1 ? x + w * 0.96 : x + w * 0.04;
          const ny = y + h * 0.3;
          const g = ctx.createRadialGradient(nx, ny, 0, nx, ny, 30);
          g.addColorStop(0, 'rgba(255,64,64,0.42)');
          g.addColorStop(1, 'rgba(255,64,64,0)');
          ctx.globalAlpha = 1;
          ctx.fillStyle = g;
          ctx.fillRect(nx - 30, ny - 30, 60, 60);
        }
      }

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const pt = particles[i];
        pt.life += dt;
        if (pt.life >= pt.max) {
          particles.splice(i, 1);
          continue;
        }
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vx *= 0.985;
        const t = pt.life / pt.max;
        const alpha = (1 - t) * (0.6 + 0.4 * Math.sin(pt.life * 18 + i));
        if (pt.star) {
          drawStar(pt.x, pt.y, pt.r, Math.max(0, alpha), pt.color);
        } else {
          ctx.globalAlpha = Math.max(0, alpha);
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.r * (1 - t * 0.45), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [enabled, reduceMotion]);

  if (!enabled || reduceMotion) return null;

  return (
    <>
      <style>{`
        @keyframes rdGallopA { 0% { transform: rotate(32deg); } 50% { transform: rotate(-38deg); } 100% { transform: rotate(32deg); } }
        @keyframes rdGallopB { 0% { transform: rotate(-36deg); } 50% { transform: rotate(30deg); } 100% { transform: rotate(-36deg); } }
        @keyframes rdBob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
        @keyframes rdHead { 0%,100% { transform: rotate(0deg); } 50% { transform: rotate(-6deg); } }
        @keyframes santaWave { 0%,100% { transform: rotate(0deg); } 50% { transform: rotate(-28deg); } }
        @keyframes sleighBob { 0%,100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-2.5px) rotate(-0.8deg); } }
        @keyframes reinSway { 0%,100% { transform: translateY(0); } 50% { transform: translateY(2px); } }
        @keyframes pomSwing { 0%,100% { transform: translate(0,0); } 50% { transform: translate(-1.5px,2px); } }
        @keyframes rudolphPulse { 0%,100% { opacity: 0.42; } 50% { opacity: 0.92; } }
        .santa-flyover .rd-leg { transform-box: fill-box; transform-origin: 50% 0%; }
        .santa-flyover .rd-leg-a { animation: rdGallopA 0.52s ease-in-out infinite; }
        .santa-flyover .rd-leg-b { animation: rdGallopB 0.52s ease-in-out infinite; }
        .santa-flyover .rd-body { animation: rdBob 0.52s ease-in-out infinite; }
        .santa-flyover .rd-head { transform-box: fill-box; transform-origin: 20% 80%; animation: rdHead 1.04s ease-in-out infinite; }
        .santa-flyover .santa-wave { transform-box: fill-box; transform-origin: 90% 95%; animation: santaWave 1.1s ease-in-out infinite; }
        .santa-flyover .sleigh-bob { transform-box: fill-box; transform-origin: 50% 50%; animation: sleighBob 1.04s ease-in-out infinite; }
        .santa-flyover .reins { animation: reinSway 0.52s ease-in-out infinite; }
        .santa-flyover .hat-pom { animation: pomSwing 0.9s ease-in-out infinite; }
        .santa-flyover .rudolph-glow { animation: rudolphPulse 1.2s ease-in-out infinite; }
      `}</style>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-[46]"
      />
      <div
        ref={wrapRef}
        aria-hidden="true"
        className="santa-flyover fixed top-0 left-0 pointer-events-none z-[46] will-change-transform"
        style={{ opacity: 0, transition: 'opacity 0.6s ease', transform: 'translate3d(-9999px,0,0)' }}
      >
        <SleighArt />
      </div>
    </>
  );
}
