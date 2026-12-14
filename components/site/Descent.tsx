'use client';

import { useEffect, useRef } from 'react';

// Scroll is a descent: a low sun on the water, then under it, then a dark place
// where that light is only a memory. Waves are the room, not a loading spinner.
// Reduced motion holds a still sunset and does not repaint it as you scroll.

type RGB = [number, number, number];

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function mix(a: RGB, b: RGB, t: number): RGB {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

function rgb(c: RGB, a = 1) {
  const r = c[0] | 0;
  const g = c[1] | 0;
  const b = c[2] | 0;
  return a === 1 ? `rgb(${r} ${g} ${b})` : `rgb(${r} ${g} ${b} / ${a})`;
}

function smooth(edge0: number, edge1: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export default function Descent() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const grain = document.createElement('canvas');
    grain.width = 160;
    grain.height = 160;
    const gctx = grain.getContext('2d');
    if (gctx) {
      const img = gctx.createImageData(160, 160);
      for (let i = 0; i < img.data.length; i += 4) {
        const n = 118 + Math.random() * 80;
        img.data[i] = n;
        img.data[i + 1] = n;
        img.data[i + 2] = n;
        img.data[i + 3] = 255;
      }
      gctx.putImageData(img, 0, 0);
    }

    let raf = 0;
    let alive = true;
    let w = 1;
    let h = 1;
    let pointer = 0.32;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduce) paint(0);
    };

    const paint = (now: number) => {
      const max = document.documentElement.scrollHeight - h;
      const scroll = reduce || max <= 0 ? 0 : Math.min(1, Math.max(0, window.scrollY / max));
      const t = reduce ? 0 : now * 0.001;
      const sink = smooth(0.08, 0.42, scroll);
      const under = smooth(0.22, 0.58, scroll);
      const abyss = smooth(0.62, 0.9, scroll);
      const min = Math.min(w, h);
      const radius = min * 0.09;
      const sunX = w * (0.3 + (pointer - 0.5) * (reduce ? 0 : 0.06));
      const horizon = h * lerp(0.68, 1.08, sink);
      const sunY = horizon - radius * 0.42;

      const top: RGB = mix([8, 14, 28], [3, 16, 26], under);
      const mid: RGB = mix([28, 36, 64], [6, 36, 48], under);
      const rose: RGB = mix([112, 62, 78], [8, 40, 48], Math.max(under, sink * 0.5));
      const low: RGB = mix([214, 92, 48], [6, 28, 36], Math.max(under, sink * 0.65));
      const lip: RGB = mix([255, 176, 102], [12, 40, 48], Math.max(under, sink * 0.35));

      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, rgb(top));
      sky.addColorStop(0.28, rgb(mid));
      sky.addColorStop(0.46, rgb(rose));
      sky.addColorStop(0.6, rgb(low));
      sky.addColorStop(0.72, rgb(lip));
      sky.addColorStop(1, rgb(mix([6, 24, 32], [3, 8, 12], abyss)));
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      const bloom = 1 - under;
      if (bloom > 0.02) {
        ctx.save();
        ctx.globalAlpha = bloom;
        const corona = ctx.createRadialGradient(sunX, sunY, radius * 0.2, sunX, sunY, min * 0.78);
        corona.addColorStop(0, 'rgb(255 236 200 / 0.95)');
        corona.addColorStop(0.12, 'rgb(255 150 70 / 0.55)');
        corona.addColorStop(0.32, 'rgb(210 78 40 / 0.22)');
        corona.addColorStop(1, 'rgb(210 78 40 / 0)');
        ctx.fillStyle = corona;
        ctx.fillRect(0, 0, w, h);

        ctx.globalAlpha = bloom * 0.33;
        const ghost = ctx.createRadialGradient(sunX + 36, sunY - 22, 0, sunX + 36, sunY - 22, radius * 2.4);
        ghost.addColorStop(0, 'rgb(255 220 180 / 0.9)');
        ghost.addColorStop(1, 'rgb(255 160 80 / 0)');
        ctx.fillStyle = ghost;
        ctx.fillRect(sunX - radius * 2, sunY - radius * 3, radius * 6, radius * 5);

        ctx.globalAlpha = bloom;
        const disc = ctx.createRadialGradient(sunX, sunY - radius * 0.1, radius * 0.15, sunX, sunY, radius);
        disc.addColorStop(0, '#fffaf3');
        disc.addColorStop(0.55, '#ffe2b4');
        disc.addColorStop(1, 'rgb(255 168 80 / 0.15)');
        ctx.fillStyle = disc;
        ctx.beginPath();
        ctx.arc(sunX, sunY, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (horizon < h - 4 && bloom > 0.05) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, horizon - 2, w, h - horizon + 4);
        ctx.clip();
        const sea = ctx.createLinearGradient(0, horizon, 0, h);
        sea.addColorStop(0, 'rgb(255 186 120)');
        sea.addColorStop(0.045, 'rgb(22 58 70)');
        sea.addColorStop(0.35, 'rgb(8 32 42)');
        sea.addColorStop(1, 'rgb(3 12 18)');
        ctx.fillStyle = sea;
        ctx.fillRect(0, horizon - 2, w, h);

        ctx.globalCompositeOperation = 'screen';
        const column = ctx.createRadialGradient(sunX, horizon, 8, sunX, horizon + (h - horizon) * 0.55, (h - horizon) * 0.72);
        column.addColorStop(0, 'rgb(255 214 160 / 0.7)');
        column.addColorStop(0.35, 'rgb(255 160 80 / 0.16)');
        column.addColorStop(1, 'rgb(255 160 80 / 0)');
        ctx.fillStyle = column;
        ctx.fillRect(sunX - 220, horizon, 440, h - horizon);

        const depth = Math.max(1, h - horizon);
        for (let i = 0; i < 64; i += 1) {
          const n = Math.sin(i * 127.1) * 43758.5453;
          const u = n - Math.floor(n);
          const n2 = Math.sin(i * 311.7) * 12543.2;
          const v = n2 - Math.floor(n2);
          const y = horizon + 8 + u * depth * 0.92;
          const fall = (y - horizon) / depth;
          const spread = lerp(26, Math.min(280, w * 0.34), fall);
          const x = sunX + (v - 0.5) * spread * 2;
          const len = lerp(46, 8, fall) * (0.45 + (0.55 * ((i * 17) % 10)) / 10);
          const twinkle = reduce ? 0.7 : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.6 + i));
          ctx.globalAlpha = bloom * twinkle * (1 - fall) * 0.85;
          ctx.fillStyle = '#ffe7c4';
          ctx.fillRect(x, y, len, fall < 0.25 ? 1.6 : 1);
        }
        ctx.restore();
      }

      if (under > 0.04) {
        ctx.save();
        ctx.globalAlpha = under * (1 - abyss * 0.35);
        const water = ctx.createLinearGradient(0, 0, 0, h);
        water.addColorStop(0, 'rgb(10 70 78)');
        water.addColorStop(0.4, 'rgb(4 32 42)');
        water.addColorStop(1, 'rgb(2 10 16)');
        ctx.fillStyle = water;
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 5; i += 1) {
          const cx = w * (0.18 + i * 0.16) + Math.sin(t * 0.35 + i * 1.7) * (reduce ? 0 : 36);
          const cy = h * (0.2 + (i % 3) * 0.18) + Math.cos(t * 0.28 + i) * (reduce ? 0 : 24);
          const caustic = ctx.createRadialGradient(cx, cy, 0, cx, cy, min * 0.22);
          caustic.addColorStop(0, 'rgb(150 230 214 / 0.2)');
          caustic.addColorStop(1, 'rgb(150 230 214 / 0)');
          ctx.fillStyle = caustic;
          ctx.fillRect(cx - min * 0.22, cy - min * 0.22, min * 0.44, min * 0.44);
        }
        ctx.restore();
      }

      if (abyss > 0.02) {
        ctx.save();
        ctx.globalAlpha = abyss;
        ctx.fillStyle = '#05060a';
        ctx.fillRect(0, 0, w, h);
        const ember = ctx.createRadialGradient(w * 0.28, h * 0.78, 0, w * 0.28, h * 0.78, min * 0.45);
        ember.addColorStop(0, 'rgb(180 90 48 / 0.45)');
        ember.addColorStop(1, 'rgb(180 90 48 / 0)');
        ctx.globalAlpha = abyss * 0.8;
        ctx.fillStyle = ember;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }

      const vignette = ctx.createRadialGradient(w * 0.5, h * 0.55, min * 0.2, w * 0.5, h * 0.5, min * 0.85);
      vignette.addColorStop(0, 'rgb(0 0 0 / 0)');
      vignette.addColorStop(1, 'rgb(0 0 0 / 0.38)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, w, h);

      if (gctx) {
        ctx.save();
        ctx.globalAlpha = 0.09;
        ctx.globalCompositeOperation = 'overlay';
        ctx.drawImage(grain, 0, 0, w, h);
        ctx.restore();
      }
    };

    const frame = (now: number) => {
      if (!alive) return;
      paint(now);
      raf = requestAnimationFrame(frame);
    };

    const onPointer = (e: PointerEvent) => {
      pointer = e.clientX / Math.max(1, window.innerWidth);
    };
    const onHide = () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else raf = requestAnimationFrame(frame);
    };

    resize();
    window.addEventListener('resize', resize);
    if (reduce) {
      paint(0);
    } else {
      window.addEventListener('pointermove', onPointer, { passive: true });
      document.addEventListener('visibilitychange', onHide);
      raf = requestAnimationFrame(frame);
    }

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, []);

  return <canvas ref={ref} className="field__canvas" aria-hidden="true" />;
}
