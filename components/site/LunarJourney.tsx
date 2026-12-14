// @ts-nocheck -- Sahl's section code, kept as written.
'use client';
// Changes from the source file: no own top nav or page shell (the site has them), one h1 per page,
// the canvas rests off screen and under reduced motion.
import React, { useEffect, useRef, useState, useCallback } from 'react';

/**
 * Exact 5-stop editorial journey data + Lunar Tides metadata.
 */
const JOURNEY_STAGES = [
  {
    id: 0,
    indexLabel: '01',
    period: '2021 – 2023',
    moonName: 'Waxing Crescent',
    microLabel: 'NEW CRESCENT // GLASSY SWELL',
    isDarkSky: false,
    title: 'Cells before code.',
    body: 'Two years deep in NEET prep—biology, genetics, and how living systems hold together. Didn’t become a doctor; just learned how to read complex systems before I ever touched a keyboard.',
  },
  {
    id: 1,
    indexLabel: '02',
    period: 'Dec 2023',
    moonName: 'First Quarter',
    microLabel: 'FIRST QUARTER // GEOMETRIC WAVES',
    isDarkSky: false,
    title: 'The hard pivot.',
    body: 'Walked off the medical track and into a B.Tech in CS, AI, and ML at Presidency University. Same curiosity, sharper weapons: code, data, and trained models.',
  },
  {
    id: 2,
    indexLabel: '03',
    period: 'Hackathons',
    moonName: 'Supermoon',
    microLabel: 'SUPERMOON // INTERFERENCE CHOP',
    isDarkSky: true,
    title: 'Shipping on a 24-hour clock.',
    body: '1st at IIHR Chip-to-Crop and Innovate to Incubate, 2nd at SHELeads, and a Mini SIH finalist—turning tight deadlines into Procure AI, TruthSeeker AI, and CropSense AI.',
  },
  {
    id: 3,
    indexLabel: '04',
    period: 'Freelance',
    moonName: 'Harvest Moon',
    microLabel: 'HARVEST MOON // HARMONIC PULSE',
    isDarkSky: true,
    title: 'Medicine came back as clients.',
    body: 'Designed and built production web platforms for a Bengaluru polyclinic and nuhlth.ai. Funny how understanding how doctors think turns into an unfair engineering edge.',
  },
  {
    id: 4,
    indexLabel: '05',
    period: 'Sep – Nov 2026',
    moonName: 'Eclipse Halo',
    microLabel: 'ECLIPSE HALO // GRAND SWELL',
    isDarkSky: true,
    title: 'Signal at international scale.',
    body: 'Built predictive analytics, feature pipelines, and decision dashboards on a project for the New Zealand Cricket Board. Real stakes, real data, zero room for toy models.',
  },
];

/**
 * Target visual & physics presets for each of the 5 Lunar Tides stages.
 * All numeric and RGB values interpolate smoothly in real time.
 */
const STAGE_PRESETS = [
  // Stage 0: Thin Waxing Crescent + Glassy Bio-Swell
  {
    skyTop: [244, 241, 234],      // #F4F1EA dawn mist
    skyMid: [238, 233, 223],
    skyBottom: [230, 223, 211],   // #E6DFD3
    horizonGlow: [217, 119, 6, 0.08],
    moonX: 0.52,
    moonY: 0.29,
    moonR: 0.125,
    moonPhase: 0.14,              // Delicate thin waxing crescent
    moonLit: [252, 243, 218],     // Pale gold
    moonShadow: [235, 229, 218],  // Melts softly into dawn sky
    moonGlowAlpha: 0.18,
    moonGlowColor: [245, 208, 138],
    coronaAlpha: 0.0,
    gridAlpha: 0.0,
    starAlpha: 0.0,
    waterTop: [224, 218, 207],
    waterBottom: [198, 195, 190],
    waveColorA: [100, 116, 139],  // Muted slate-ink
    waveColorB: [248, 246, 242],  // Warm pearl
    waveStroke: [71, 85, 105],
    waveSpeed: 0.42,
    waveAmp: 12,
    waveFreq: 0.011,
    chopWeight: 0.0,
    geoWeight: 0.0,
    ekgWeight: 0.0,
    swellWeight: 0.25,
    specularAlpha: 0.24,
    specularColor: [255, 248, 230],
    foamAlpha: 0.0,
  },
  // Stage 1: First Quarter (Crisp Half Moon) + Structured Geometric Waves
  {
    skyTop: [232, 237, 242],      // #E8EDF2 silver-slate
    skyMid: [218, 226, 234],
    skyBottom: [203, 213, 225],   // #CBD5E1
    horizonGlow: [15, 23, 42, 0.04],
    moonX: 0.5,
    moonY: 0.27,
    moonR: 0.13,
    moonPhase: 0.5,               // Razor-sharp 50/50 split
    moonLit: [252, 253, 255],     // Brilliant alabaster
    moonShadow: [15, 23, 42],     // Deep architectural ink
    moonGlowAlpha: 0.06,
    moonGlowColor: [255, 255, 255],
    coronaAlpha: 0.0,
    gridAlpha: 0.42,              // Faint vertical hairline longitude ticks
    starAlpha: 0.0,
    waterTop: [207, 216, 227],
    waterBottom: [176, 190, 207],
    waveColorA: [15, 23, 42],     // Deep ink
    waveColorB: [71, 85, 105],    // Steel blue
    waveStroke: [15, 23, 42],
    waveSpeed: 0.72,
    waveAmp: 14,
    waveFreq: 0.018,
    chopWeight: 0.0,
    geoWeight: 1.0,               // Crisp quantized topographic/stepped waves
    ekgWeight: 0.0,
    swellWeight: 0.0,
    specularAlpha: 0.16,
    specularColor: [248, 250, 252],
    foamAlpha: 0.0,
  },
  // Stage 2: Supermoon (Waxing Gibbous) + High-Velocity Interference Chop
  {
    skyTop: [30, 41, 59],         // #1E293B twilight slate
    skyMid: [45, 58, 79],
    skyBottom: [51, 65, 85],      // #334155
    horizonGlow: [217, 119, 6, 0.42], // Warm #D97706 horizon glow
    moonX: 0.5,
    moonY: 0.36,                  // Low & dramatic above horizon
    moonR: 0.215,                 // Large high-gravity supermoon
    moonPhase: 0.82,              // Waxing gibbous
    moonLit: [254, 243, 214],
    moonShadow: [23, 32, 48],
    moonGlowAlpha: 0.44,
    moonGlowColor: [245, 158, 11],
    coronaAlpha: 0.08,
    gridAlpha: 0.0,
    starAlpha: 0.25,
    waterTop: [24, 34, 51],
    waterBottom: [11, 17, 32],
    waveColorA: [30, 41, 59],
    waveColorB: [51, 65, 85],
    waveStroke: [245, 158, 11],   // Golden foam highlights
    waveSpeed: 2.15,              // High-velocity surge
    waveAmp: 19,
    waveFreq: 0.026,
    chopWeight: 1.0,              // Sharp interference peaks
    geoWeight: 0.0,
    ekgWeight: 0.0,
    swellWeight: 0.15,
    specularAlpha: 0.58,
    specularColor: [245, 158, 11],
    foamAlpha: 0.85,
  },
  // Stage 3: Harvest / Amber Blood Moon + Harmonic Pulse Tides
  {
    skyTop: [42, 36, 38],         // #2A2426 dusk-rose charcoal
    skyMid: [72, 49, 44],
    skyBottom: [92, 61, 52],      // #5C3D34 warm sand-rose
    horizonGlow: [245, 158, 11, 0.36],
    moonX: 0.5,
    moonY: 0.31,
    moonR: 0.155,
    moonPhase: 1.0,               // Full harvest orb
    moonLit: [235, 140, 32],      // Terracotta-gold #D97706 / #F59E0B
    moonShadow: [92, 52, 38],
    moonGlowAlpha: 0.52,
    moonGlowColor: [217, 119, 6],
    coronaAlpha: 0.12,
    gridAlpha: 0.0,
    starAlpha: 0.18,
    waterTop: [46, 35, 36],
    waterBottom: [24, 19, 21],
    waveColorA: [66, 46, 42],
    waveColorB: [120, 72, 46],
    waveStroke: [245, 158, 11],
    waveSpeed: 0.88,
    waveAmp: 13,
    waveFreq: 0.014,
    chopWeight: 0.0,
    geoWeight: 0.0,
    ekgWeight: 1.0,               // Subtle EKG-like harmonic cadence
    swellWeight: 0.35,
    specularAlpha: 0.72,
    specularColor: [245, 165, 42],
    foamAlpha: 0.2,
  },
  // Stage 4: Full Eclipse Halo (Zenith Moon) + Grand Ocean Swell
  {
    skyTop: [11, 17, 32],         // #0B1120 studio midnight-ink
    skyMid: [19, 29, 48],
    skyBottom: [30, 41, 59],      // #1E293B
    horizonGlow: [217, 119, 6, 0.16],
    moonX: 0.5,
    moonY: 0.25,                  // Zenith position
    moonR: 0.135,
    moonPhase: 1.0,               // Razor-sharp full moon
    moonLit: [252, 250, 245],     // Luminous pearl-white
    moonShadow: [11, 17, 32],
    moonGlowAlpha: 0.32,
    moonGlowColor: [253, 230, 138],
    coronaAlpha: 1.0,             // Crisp golden-white corona halo
    gridAlpha: 0.0,
    starAlpha: 0.9,               // Understated starlight pinpoints
    waterTop: [13, 21, 38],
    waterBottom: [6, 10, 20],
    waveColorA: [18, 28, 49],
    waveColorB: [30, 41, 59],
    waveStroke: [253, 224, 150],
    waveSpeed: 0.65,
    waveAmp: 17,
    waveFreq: 0.009,
    chopWeight: 0.0,
    geoWeight: 0.0,
    ekgWeight: 0.0,
    swellWeight: 1.0,             // Wide sweeping majestic ocean swells
    specularAlpha: 0.92,
    specularColor: [251, 211, 120],
    foamAlpha: 0.32,
  },
];

// Deterministic starfield & lunar craters so nothing flickers across re-renders
const STARS = Array.from({ length: 42 }, (_, i) => {
  const s1 = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  const s2 = Math.sin(i * 269.5 + 183.3) * 43758.5453;
  const s3 = Math.sin(i * 419.2 + 71.9) * 43758.5453;
  return {
    x: s1 - Math.floor(s1),
    y: (s2 - Math.floor(s2)) * 0.52,
    r: 0.6 + (s3 - Math.floor(s3)) * 1.1,
    phase: (s3 - Math.floor(s3)) * Math.PI * 2,
  };
});

const CRATERS = Array.from({ length: 18 }, (_, i) => {
  const a = (i * 2.39996) % (Math.PI * 2);
  const d = 0.22 + ((i * 0.37) % 0.65);
  return {
    dx: Math.cos(a) * d,
    dy: Math.sin(a) * d,
    r: 0.05 + ((i * 0.043) % 0.11),
    alpha: 0.05 + ((i * 0.019) % 0.07),
  };
});

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpArr(arrA, arrB, t) {
  return arrA.map((v, i) => lerp(v, arrB[i], t));
}

function rgbStr(arr, alpha = 1) {
  return `rgba(${Math.round(arr[0])}, ${Math.round(arr[1])}, ${Math.round(arr[2])}, ${alpha})`;
}

/**
 * Generates a lightweight subtle monochrome film-grain pattern canvas once.
 */
function createGrainPattern(ctx) {
  const size = 96;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const octx = off.getContext('2d');
  const img = octx.createImageData(size, size);
  const data = img.data;
  for (let i = 0; i < data.length; i += 4) {
    const v = Math.random() > 0.5 ? 255 : 0;
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = 9; // Ultra-subtle fine-art grain
  }
  octx.putImageData(img, 0, 0);
  return ctx.createPattern(off, 'repeat');
}

/**
 * 60fps High-DPI HTML5 Canvas implementing the 5 interpolated Moons & 5 Wave Physics.
 */
function LunarTidesCanvas({ activeStage }) {
  const canvasRef = useRef(null);
  const stageRef = useRef(activeStage);
  const mouseRef = useRef({ x: 0.5, y: 0.5, targetX: 0.5, ripple: 0 });

  useEffect(() => {
    stageRef.current = activeStage;
  }, [activeStage]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grainPattern = createGrainPattern(ctx);
    let animId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;

    // Deep-clone initial state from Stage 0
    const current = JSON.parse(JSON.stringify(STAGE_PRESETS[stageRef.current]));
    let time = 0;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // Subtle EKG-like pulse shape centered along a wave period
    const ekgPulse = (phase) => {
      const p = ((phase % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const c = Math.PI;
      const dist = p - c;
      const qrs =
        Math.exp(-Math.pow((dist - 0.0) / 0.11, 2)) * 1.15 -
        Math.exp(-Math.pow((dist + 0.16) / 0.07, 2)) * 0.32 -
        Math.exp(-Math.pow((dist - 0.18) / 0.08, 2)) * 0.38;
      const tWave = Math.exp(-Math.pow((dist - 0.58) / 0.22, 2)) * 0.26;
      return qrs + tWave;
    };

    const render = () => {
      const target = STAGE_PRESETS[stageRef.current];
      const ease = still ? 1 : 0.055; // Smooth real-time transition between all 5 states

      // Interpolate all color and numeric state parameters
      current.skyTop = lerpArr(current.skyTop, target.skyTop, ease);
      current.skyMid = lerpArr(current.skyMid, target.skyMid, ease);
      current.skyBottom = lerpArr(current.skyBottom, target.skyBottom, ease);
      current.horizonGlow = lerpArr(current.horizonGlow, target.horizonGlow, ease);
      current.moonX = lerp(current.moonX, target.moonX, ease);
      current.moonY = lerp(current.moonY, target.moonY, ease);
      current.moonR = lerp(current.moonR, target.moonR, ease);
      current.moonPhase = lerp(current.moonPhase, target.moonPhase, ease);
      current.moonLit = lerpArr(current.moonLit, target.moonLit, ease);
      current.moonShadow = lerpArr(current.moonShadow, target.moonShadow, ease);
      current.moonGlowAlpha = lerp(current.moonGlowAlpha, target.moonGlowAlpha, ease);
      current.moonGlowColor = lerpArr(current.moonGlowColor, target.moonGlowColor, ease);
      current.coronaAlpha = lerp(current.coronaAlpha, target.coronaAlpha, ease);
      current.gridAlpha = lerp(current.gridAlpha, target.gridAlpha, ease);
      current.starAlpha = lerp(current.starAlpha, target.starAlpha, ease);
      current.waterTop = lerpArr(current.waterTop, target.waterTop, ease);
      current.waterBottom = lerpArr(current.waterBottom, target.waterBottom, ease);
      current.waveColorA = lerpArr(current.waveColorA, target.waveColorA, ease);
      current.waveColorB = lerpArr(current.waveColorB, target.waveColorB, ease);
      current.waveStroke = lerpArr(current.waveStroke, target.waveStroke, ease);
      current.waveSpeed = lerp(current.waveSpeed, target.waveSpeed, ease);
      current.waveAmp = lerp(current.waveAmp, target.waveAmp, ease);
      current.waveFreq = lerp(current.waveFreq, target.waveFreq, ease);
      current.chopWeight = lerp(current.chopWeight, target.chopWeight, ease);
      current.geoWeight = lerp(current.geoWeight, target.geoWeight, ease);
      current.ekgWeight = lerp(current.ekgWeight, target.ekgWeight, ease);
      current.swellWeight = lerp(current.swellWeight, target.swellWeight, ease);
      current.specularAlpha = lerp(current.specularAlpha, target.specularAlpha, ease);
      current.specularColor = lerpArr(current.specularColor, target.specularColor, ease);
      current.foamAlpha = lerp(current.foamAlpha, target.foamAlpha, ease);

      // Smooth cursor interpolation & gentle ripple decay
      mouseRef.current.x = lerp(mouseRef.current.x, mouseRef.current.targetX, 0.07);
      mouseRef.current.ripple = lerp(mouseRef.current.ripple, 0, 0.04);

      time += still ? 0 : 0.016 * current.waveSpeed;

      if (width <= 0 || height <= 0) {
        animId = requestAnimationFrame(render);
        return;
      }

      const horizonY = height * 0.57;
      const moonCx = width * current.moonX + (mouseRef.current.x - 0.5) * 14;
      const moonCy = height * current.moonY;
      const moonRadius = Math.min(width, height) * current.moonR;

      // 1. SKY GRADIENT
      const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
      skyGrad.addColorStop(0, rgbStr(current.skyTop));
      skyGrad.addColorStop(0.58, rgbStr(current.skyMid));
      skyGrad.addColorStop(1, rgbStr(current.skyBottom));
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, horizonY + 2);

      // Horizon atmospheric glow
      if (current.horizonGlow[3] > 0.01) {
        const hGlow = ctx.createRadialGradient(
          moonCx,
          horizonY,
          moonRadius * 0.2,
          moonCx,
          horizonY,
          width * 0.85
        );
        hGlow.addColorStop(0, rgbStr(current.horizonGlow, current.horizonGlow[3]));
        hGlow.addColorStop(1, rgbStr(current.horizonGlow, 0));
        ctx.fillStyle = hGlow;
        ctx.fillRect(0, 0, width, horizonY + 2);
      }

      // 2. ARCHITECTURAL LONGITUDE TICKS (Stage 1: First Quarter)
      if (current.gridAlpha > 0.01) {
        ctx.save();
        ctx.strokeStyle = `rgba(15, 23, 42, ${current.gridAlpha * 0.14})`;
        ctx.lineWidth = 1;
        const cols = 8;
        for (let i = 1; i < cols; i++) {
          const gx = (width / cols) * i;
          ctx.beginPath();
          ctx.moveTo(gx, 24);
          ctx.lineTo(gx, horizonY - 12);
          ctx.stroke();

          // Tiny precision horizon tick
          ctx.beginPath();
          ctx.moveTo(gx, horizonY - 6);
          ctx.lineTo(gx, horizonY);
          ctx.stroke();
        }
        // Subtle vertical meridian through moon center
        ctx.strokeStyle = `rgba(15, 23, 42, ${current.gridAlpha * 0.28})`;
        ctx.setLineDash([3, 5]);
        ctx.beginPath();
        ctx.moveTo(moonCx, 18);
        ctx.lineTo(moonCx, horizonY);
        ctx.stroke();
        ctx.restore();
      }

      // 3. UNDERSTATED STARLIGHT PINPOINTS (Stages 2–4)
      if (current.starAlpha > 0.01) {
        ctx.save();
        for (let i = 0; i < STARS.length; i++) {
          const s = STARS[i];
          const twinkle = 0.55 + 0.45 * Math.sin(time * 1.4 + s.phase);
          ctx.fillStyle = `rgba(255, 252, 244, ${current.starAlpha * twinkle * 0.78})`;
          ctx.beginPath();
          ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 4. MOON ATMOSPHERIC GLOW & ECLIPSE CORONA HALO
      if (current.moonGlowAlpha > 0.01) {
        const mGlow = ctx.createRadialGradient(
          moonCx,
          moonCy,
          moonRadius * 0.85,
          moonCx,
          moonCy,
          moonRadius * 2.9
        );
        mGlow.addColorStop(0, rgbStr(current.moonGlowColor, current.moonGlowAlpha));
        mGlow.addColorStop(0.5, rgbStr(current.moonGlowColor, current.moonGlowAlpha * 0.28));
        mGlow.addColorStop(1, rgbStr(current.moonGlowColor, 0));
        ctx.fillStyle = mGlow;
        ctx.beginPath();
        ctx.arc(moonCx, moonCy, moonRadius * 2.9, 0, Math.PI * 2);
        ctx.fill();
      }

      if (current.coronaAlpha > 0.01) {
        ctx.save();
        // Fine golden-white corona ring
        const coronaGrad = ctx.createRadialGradient(
          moonCx,
          moonCy,
          moonRadius * 0.96,
          moonCx,
          moonCy,
          moonRadius * 1.42
        );
        coronaGrad.addColorStop(0, `rgba(255, 250, 235, ${current.coronaAlpha * 0.92})`);
        coronaGrad.addColorStop(0.22, `rgba(245, 190, 90, ${current.coronaAlpha * 0.55})`);
        coronaGrad.addColorStop(0.6, `rgba(217, 119, 6, ${current.coronaAlpha * 0.16})`);
        coronaGrad.addColorStop(1, 'rgba(217, 119, 6, 0)');
        ctx.fillStyle = coronaGrad;
        ctx.beginPath();
        ctx.arc(moonCx, moonCy, moonRadius * 1.42, 0, Math.PI * 2);
        ctx.fill();

        // Razor-sharp hairline outer halo ring
        ctx.strokeStyle = `rgba(254, 243, 199, ${current.coronaAlpha * 0.55})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(moonCx, moonCy, moonRadius * 1.13, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 5. MOON DISC + CRATERS + PHASE TERMINATOR
      ctx.save();
      ctx.beginPath();
      ctx.arc(moonCx, moonCy, moonRadius, 0, Math.PI * 2);
      ctx.clip();

      // Lit lunar surface
      const litGrad = ctx.createRadialGradient(
        moonCx + moonRadius * 0.25,
        moonCy - moonRadius * 0.25,
        moonRadius * 0.1,
        moonCx,
        moonCy,
        moonRadius * 1.15
      );
      litGrad.addColorStop(0, rgbStr(current.moonLit, 1));
      litGrad.addColorStop(
        1,
        rgbStr(
          [
            Math.max(0, current.moonLit[0] - 24),
            Math.max(0, current.moonLit[1] - 24),
            Math.max(0, current.moonLit[2] - 20),
          ],
          1
        )
      );
      ctx.fillStyle = litGrad;
      ctx.fillRect(moonCx - moonRadius, moonCy - moonRadius, moonRadius * 2, moonRadius * 2);

      // Subtle stippled lunar craters inside lit surface
      for (let i = 0; i < CRATERS.length; i++) {
        const c = CRATERS[i];
        ctx.fillStyle = `rgba(15, 23, 42, ${c.alpha})`;
        ctx.beginPath();
        ctx.arc(
          moonCx + c.dx * moonRadius,
          moonCy + c.dy * moonRadius,
          c.r * moonRadius,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }

      // Smooth Waxing Phase Terminator (0 = new, 0.5 = crisp half, 1 = full)
      if (current.moonPhase < 0.992) {
        const p = current.moonPhase;
        const termRx = Math.abs(1 - 2 * p) * moonRadius;
        ctx.fillStyle = rgbStr(current.moonShadow, 1);
        ctx.beginPath();
        // Left dark semicircle
        ctx.arc(moonCx, moonCy, moonRadius + 1, Math.PI * 0.5, Math.PI * 1.5, false);
        if (p < 0.5) {
          // Shadow bulges into right half (waxing crescent)
          ctx.ellipse(moonCx, moonCy, termRx, moonRadius + 1, 0, -Math.PI * 0.5, Math.PI * 0.5, false);
        } else {
          // Lit portion carves into left half (waxing gibbous)
          ctx.ellipse(moonCx, moonCy, termRx, moonRadius + 1, 0, -Math.PI * 0.5, Math.PI * 0.5, true);
        }
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 6. WATER BASE GRADIENT
      const waterGrad = ctx.createLinearGradient(0, horizonY, 0, height);
      waterGrad.addColorStop(0, rgbStr(current.waterTop));
      waterGrad.addColorStop(1, rgbStr(current.waterBottom));
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, horizonY, width, height - horizonY);

      // 7. SPECULAR MOONLIT REFLECTION COLUMN ON WATER (Tilts subtly with mouse X)
      if (current.specularAlpha > 0.02) {
        ctx.save();
        const tiltOffset = (mouseRef.current.x - 0.5) * 46;
        const reflectionBands = 26;
        for (let i = 0; i < reflectionBands; i++) {
          const frac = i / reflectionBands;
          const ry = horizonY + 4 + Math.pow(frac, 1.35) * (height - horizonY - 10);
          const bandWidth =
            moonRadius * (0.45 + frac * 1.45) * (0.65 + 0.35 * Math.sin(time * 2.2 + i * 1.1));
          const cx =
            moonCx +
            tiltOffset * frac +
            Math.sin(time * 1.8 + i * 0.85) * (4 + frac * 10);
          const alpha =
            current.specularAlpha * (1 - frac * 0.72) * (0.45 + 0.55 * Math.abs(Math.sin(time * 1.5 + i)));

          ctx.fillStyle = rgbStr(current.specularColor, alpha);
          ctx.beginPath();
          ctx.roundRect(cx - bandWidth / 2, ry, bandWidth, 1.5 + frac * 2.2, 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 8. FIVE DISTINCT LAYERED WAVE PHYSICS
      const layers = 6;
      const stepX = current.geoWeight > 0.45 ? 10 : 6;
      const mousePx = mouseRef.current.x * width;

      for (let l = 0; l < layers; l++) {
        const depth = l / (layers - 1); // 0 = far horizon, 1 = foreground
        const baseY = horizonY + 10 + Math.pow(depth, 1.25) * (height - horizonY - 26);
        const layerAmp = current.waveAmp * (0.38 + depth * 0.85);
        const layerFreq = current.waveFreq * (1.35 - depth * 0.45);
        const layerSpeed = time * (0.75 + depth * 0.65) + l * 1.3;

        ctx.beginPath();
        ctx.moveTo(0, height);

        for (let x = 0; x <= width + stepX; x += stepX) {
          // Base glassy bio-swell
          let yOff =
            Math.sin(x * layerFreq + layerSpeed) * layerAmp * 0.7 +
            Math.sin(x * layerFreq * 0.55 - layerSpeed * 0.6 + l) * layerAmp * 0.3;

          // Stage 1: Quantized geometric stepped waves
          if (current.geoWeight > 0.01) {
            const raw = Math.sin(x * layerFreq * 1.1 + layerSpeed) * layerAmp;
            const stepped = Math.round(raw / 5.5) * 5.5;
            yOff = lerp(yOff, stepped, current.geoWeight);
          }

          // Stage 2: High-velocity multi-frequency interference chop
          if (current.chopWeight > 0.01) {
            const chop =
              (Math.abs(Math.sin(x * layerFreq * 1.65 + layerSpeed * 1.35)) - 0.5) *
                -layerAmp *
                1.45 +
              Math.sin(x * layerFreq * 3.1 - layerSpeed * 1.8) * layerAmp * 0.32;
            yOff = lerp(yOff, chop, current.chopWeight);
          }

          // Stage 3: Harmonic EKG pulse cadence
          if (current.ekgWeight > 0.01) {
            const pulse = ekgPulse(x * 0.022 - layerSpeed * 0.9 + l * 0.6) * layerAmp * 1.15;
            const calmBase = Math.sin(x * layerFreq * 0.75 + layerSpeed * 0.5) * layerAmp * 0.35;
            yOff = lerp(yOff, calmBase + pulse, current.ekgWeight);
          }

          // Stage 4: Grand majestic ocean swell
          if (current.swellWeight > 0.01) {
            const grand =
              Math.sin(x * layerFreq * 0.85 + layerSpeed * 0.8) * layerAmp * 1.15 +
              Math.cos(x * layerFreq * 0.42 - layerSpeed * 0.45 + l) * layerAmp * 0.45;
            yOff = lerp(yOff, grand, current.swellWeight * 0.8);
          }

          // Subtle cursor ripple interaction
          if (mouseRef.current.ripple > 0.01) {
            const dx = x - mousePx;
            const rippleEnv = Math.exp(-(dx * dx) / 4200);
            yOff += Math.sin(dx * 0.08 - time * 6) * 5.5 * rippleEnv * mouseRef.current.ripple * (0.4 + depth);
          }

          ctx.lineTo(x, baseY + yOff);
        }

        ctx.lineTo(width, height);
        ctx.closePath();

        // Translucent layered wave fill
        const fillRgb = lerpArr(current.waveColorB, current.waveColorA, depth);
        const fillAlpha = 0.24 + depth * 0.48;
        ctx.fillStyle = rgbStr(fillRgb, fillAlpha);
        ctx.fill();

        // Crisp crest stroke (topographic ink / golden foam / pearl ribbon)
        const strokeAlpha =
          0.18 + depth * 0.36 + current.foamAlpha * 0.35 + current.geoWeight * 0.25;
        ctx.strokeStyle = rgbStr(current.waveStroke, Math.min(0.9, strokeAlpha));
        ctx.lineWidth = 0.9 + depth * 0.75;
        ctx.stroke();
      }

      // Crisp horizon hairline
      ctx.strokeStyle = rgbStr(current.waveStroke, 0.22);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(width, horizonY);
      ctx.stroke();

      // 9. SUBTLE FINE-ART FILM GRAIN OVERLAY
      if (grainPattern) {
        ctx.fillStyle = grainPattern;
        ctx.fillRect(0, 0, width, height);
      }

      animId = requestAnimationFrame(render);
    };

    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(animId);
      if (entry.isIntersecting) animId = requestAnimationFrame(render);
    });
    io.observe(canvas);

    return () => {
      cancelAnimationFrame(animId);
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  const handleMouseMove = useCallback((e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseRef.current.targetX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    mouseRef.current.ripple = 1;
  }, []);

  const handleMouseLeave = useCallback(() => {
    mouseRef.current.targetX = 0.5;
  }, []);

  return (
    <canvas
      ref={canvasRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="block w-full h-full cursor-crosshair"
      aria-label={`Lunar Tides visualization for ${JOURNEY_STAGES[activeStage].moonName}`}
    />
  );
}

/**
 * Main Application: Sahl Anser's Portfolio "Journey" Section — Lunar Tides Edition.
 */
export default function LunarJourney() {
  const [activeStage, setActiveStage] = useState(0);
  const stopRefs = useRef([]);

  // Observe right-column stops on scroll (threshold 0.5)
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-stage-index'));
            if (!Number.isNaN(idx)) {
              setActiveStage(idx);
            }
          }
        });
      },
      {
        threshold: 0.5,
      }
    );

    stopRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const handleSelectStage = useCallback((idx) => {
    setActiveStage(idx);
    const target = stopRefs.current[idx];
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, []);

  const currentStage = JOURNEY_STAGES[activeStage] ?? JOURNEY_STAGES[0];
  const isDark = currentStage.isDarkSky;

  return (
    <div className="tw text-[#0F172A] antialiased selection:bg-[#D97706]/15 selection:text-[#0F172A]">
      {/* Main Journey Section */}
      <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-12 sm:pt-20 pb-28">
        {/* Section Header */}
        <div className="max-w-2xl mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-3 mb-4">
            <span className="w-6 h-[1.5px] bg-[#D97706]" />
            <span className="font-mono text-[11px] font-medium tracking-[0.22em] uppercase text-[#64748B]">
              TRAJECTORY
            </span>
          </div>

          <h2 id="journey-h" className="text-4xl sm:text-5xl md:text-[52px] font-semibold tracking-[-0.03em] leading-[1.06] text-[#0F172A] mb-4">
            Five turns. Nothing wasted.
          </h2>

          <p className="text-base sm:text-lg text-[#64748B] leading-relaxed max-w-xl">
            From medical prep to shipping ML for international cricket—every stop sharpened how I build.
          </p>
        </div>

        {/* Two-Column Desktop Layout (5 / 7 Split) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          {/* Left Column: Sticky Museum-Frame Lunar Tides Canvas */}
          <div className="lg:col-span-5 sticky top-20 lg:top-[84px] z-20">
            <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] lg:aspect-[4/5] rounded-2xl overflow-hidden border border-[#0F172A]/[0.1] shadow-[0_24px_60px_-28px_rgba(15,23,42,0.22)] bg-[#0F172A]">
              {/* Full-Bleed 60fps Canvas */}
              <LunarTidesCanvas activeStage={activeStage} />

              {/* Top-Left: Frosted Glass Stage Pill */}
              <div className="pointer-events-none absolute top-4 left-4 z-10">
                <div
                  className={`inline-flex items-center gap-2 rounded-full backdrop-blur-md px-3.5 py-1.5 border transition-colors duration-500 ${
                    isDark
                      ? 'bg-[#0F172A]/45 border-white/15 text-white'
                      : 'bg-white/75 border-[#0F172A]/10 text-[#0F172A]'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
                  <span className="font-mono text-[11px] font-medium tracking-tight">
                    {currentStage.indexLabel} / 05 · {currentStage.moonName}
                  </span>
                </div>
              </div>

              {/* Bottom Bar: Micro-Label (Left) + 01–05 Pill Buttons (Right) */}
              <div className="absolute inset-x-4 bottom-4 z-10 flex flex-wrap items-center justify-between gap-2">
                <span className="pointer-events-none font-mono text-[10px] tracking-[0.14em] uppercase text-white/85 drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]">
                  {currentStage.microLabel}
                </span>

                <div
                  className="inline-flex items-center gap-1 rounded-full bg-[#0F172A]/55 backdrop-blur-md border border-white/15 p-1"
                  role="tablist"
                  aria-label="Lunar Tides stage selector"
                >
                  {JOURNEY_STAGES.map((stage, idx) => {
                    const isActive = idx === activeStage;
                    return (
                      <button
                        key={stage.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => handleSelectStage(idx)}
                        className={`px-2 py-0.5 rounded-full font-mono text-[10px] transition-all cursor-pointer ${
                          isActive
                            ? 'bg-[#D97706] text-white font-semibold shadow-xs'
                            : 'text-white/75 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        {stage.indexLabel}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: 5 Editorial Journey Stops */}
          <div className="lg:col-span-7 lg:pl-4 pb-12 lg:pb-[20vh]">
            {JOURNEY_STAGES.map((stage, idx) => {
              const isActive = idx === activeStage;
              return (
                <article
                  key={stage.id}
                  ref={(el) => {
                    stopRefs.current[idx] = el;
                  }}
                  data-stage-index={idx}
                  onClick={() => handleSelectStage(idx)}
                  className={`group cursor-pointer relative pl-5 sm:pl-6 py-10 lg:py-0 lg:min-h-[60vh] flex flex-col justify-center border-b border-[#0F172A]/[0.06] lg:border-none transition-opacity duration-500 ${
                    isActive ? 'opacity-100' : 'opacity-30 hover:opacity-60'
                  }`}
                >
                  {/* Warm Gold Accent Indicator for Active Stop */}
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 top-10 bottom-10 lg:top-1/2 lg:-translate-y-1/2 lg:h-24 w-[2px] rounded-full transition-all duration-500 ${
                      isActive
                        ? 'bg-[#D97706] opacity-100'
                        : 'bg-[#0F172A]/15 opacity-0 group-hover:opacity-40'
                    }`}
                  />

                  {/* Stage Index + Period */}
                  <div className="flex items-center gap-3 mb-4">
                    <span
                      className={`inline-flex items-center justify-center rounded-full px-2.5 py-0.5 font-mono text-xs font-medium transition-colors duration-300 ${
                        isActive
                          ? 'bg-[#FEF3C7] text-[#B45309] ring-1 ring-[#D97706]/30'
                          : 'bg-[#0F172A]/[0.06] text-[#64748B]'
                      }`}
                    >
                      {stage.indexLabel}
                    </span>
                    <span className="font-mono text-xs tracking-wider uppercase text-[#64748B]">
                      {stage.period}
                    </span>
                  </div>

                  {/* Stop Headline */}
                  <h3 className="text-2xl sm:text-3xl md:text-[34px] font-semibold tracking-[-0.025em] leading-[1.15] text-[#0F172A] mb-3.5">
                    {stage.title}
                  </h3>

                  {/* Stop Body */}
                  <p className="text-base sm:text-[17px] text-[#475569] leading-[1.7] max-w-xl">
                    {stage.body}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}