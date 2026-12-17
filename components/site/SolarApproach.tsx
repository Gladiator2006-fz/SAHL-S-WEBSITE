// @ts-nocheck -- Sahl's section code, kept as written.
'use client';
// Changes from the source file: no own top nav or page shell (the site has them), one h1 per page,
// the canvas rests off screen and under reduced motion.
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { EMAIL } from './content';
import { usePinned } from './usePinned';

/**
 * Four opinionated engineering laws mapped to the 4 stages of The Solar Conversion Pipeline.
 */
const STAGES = [
  {
    id: 0,
    index: '01',
    layer: 'SIGNAL',
    microLabel: 'PHOTONS',
    telemetry: 'RAW FLUX · 1040 W/m²',
    title: 'Respect the messy data.',
    body: 'Clean benchmarks lie. Real server logs, field photos, and clinical records are noisy, missing, and biased. I do the unglamorous work of cleaning the signal before touching a model—because garbage in just scales faster with AI.',
    tags: 'logs · frames · telemetry',
    accent: '#F59E0B',
    accentDark: '#EA580C',
    pillBg: '#FEF3C7',
    pillText: '#B45309',
  },
  {
    id: 1,
    index: '02',
    layer: 'MODEL',
    microLabel: 'PHOTOVOLTAIC',
    telemetry: 'CAPTURE · 94.2% EFF',
    title: 'The model is a tool, not the product.',
    body: 'Nobody wakes up wanting a neural network; they want an outage caught early or a harvest called accurately. I pick the lightest, sharpest architecture that solves the actual problem—never hype for the sake of a demo.',
    tags: 'vision · anomaly · predictive',
    accent: '#2563EB',
    accentDark: '#0284C7',
    pillBg: '#DBEAFE',
    pillText: '#1D4ED8',
  },
  {
    id: 2,
    index: '03',
    layer: 'SYSTEM',
    microLabel: 'INVERTER',
    telemetry: 'GRID · 60Hz LOCKED',
    title: 'Built to survive live traffic.',
    body: 'A notebook with 98% accuracy means nothing if it chokes on real input. I wire models into fast APIs, deterministic checks, and clean fallbacks so the system stays calm when edge cases hit.',
    tags: 'fastapi · pipelines · fallbacks',
    accent: '#10B981',
    accentDark: '#059669',
    pillBg: '#D1FAE5',
    pillText: '#047857',
  },
  {
    id: 3,
    index: '04',
    layer: 'INTERFACE',
    microLabel: 'ILLUMINATION',
    telemetry: 'UI · 0.4ms CALM',
    title: 'Make the math invisible.',
    body: 'If a doctor, analyst, or operator has to squint at a dashboard to trust it, the engineering failed. I build fast, quiet interfaces that turn complex predictions into obvious next actions.',
    tags: 'react · native · zero friction',
    accent: '#F43F5E',
    accentDark: '#FB923C',
    pillBg: '#FFE4E6',
    pillText: '#BE123C',
  },
];

// Deterministic pseudo-random helper for stable particle initialization
function seeded(i) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * 60fps High-DPI HTML5 Canvas rendering ONE unbroken vertical world:
 * Sun (0.0) -> Isometric Solar Panel (1.0) -> Inverter & Bus (2.0) -> Illuminated Glass UI (3.0)
 */
function SolarPipelineCanvas({ targetProgressRef, railFillRef }) {
  const canvasRef = useRef(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5, ripple: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;

    // Smoothly damped camera progress (0.0 to 3.0)
    let smoothProgress = targetProgressRef.current || 0;
    let time = 0;
    const tick = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1;

    // Stage 0 -> 1: Raw golden photons drifting down toward the solar panel
    const photons = Array.from({ length: 56 }, (_, i) => ({
      xFrac: 0.16 + seeded(i * 3 + 1) * 0.68,
      yProg: seeded(i * 3 + 2), // 0..1 from sun to panel
      speed: 0.16 + seeded(i * 3 + 3) * 0.14,
      wobbleAmp: 6 + seeded(i * 5) * 14,
      wobbleFreq: 1.4 + seeded(i * 7) * 2.2,
      phase: seeded(i * 11) * Math.PI * 2,
      r: 1.6 + seeded(i * 13) * 1.9,
    }));

    // Stage 1: Photoelectric absorption rings triggered when photons hit the panel
    const absorptionRings = [];
    // Cell illumination intensities (4 rows x 6 cols = 24 cells)
    const cellGlow = new Float32Array(24);

    // Stage 1 -> 2: Structured cobalt charge particles traveling from panel busbar to inverter
    const dcParticles = Array.from({ length: 24 }, (_, i) => ({
      lane: i % 3, // -1, 0, +1 conduit offset
      prog: seeded(i * 17),
      speed: 0.42 + seeded(i * 19) * 0.22,
      jitterPhase: seeded(i * 23) * Math.PI * 2,
    }));

    // Stage 2 -> 3: Synchronized emerald AC pulses gliding cleanly into the glass interface
    const acPulses = Array.from({ length: 18 }, (_, i) => ({
      lane: i % 3,
      prog: i / 18,
      speed: 0.34,
    }));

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

    // Helper: project a normalized (u, v) in [0..1] onto the isometric solar panel
    const projectPanelPoint = (u, v, cx, cy, panelW, panelH) => {
      // Isometric parallelogram tilt
      const nu = u - 0.5;
      const nv = v - 0.5;
      const x = cx + nu * panelW - nv * (panelW * 0.28);
      const y = cy + nv * panelH + nu * (panelH * 0.22);
      return { x, y };
    };

    const render = () => {
      const targetP = targetProgressRef.current;
      // Smooth spring-like damping for continuous vertical camera pan
      smoothProgress += (targetP - smoothProgress) * (tick ? 0.085 : 1);
      time += 0.016 * tick;

      // Update vertical energy progress rail DOM element directly (zero React re-renders)
      if (railFillRef.current) {
        const fill = Math.max(0.04, Math.min(1, smoothProgress / 3));
        railFillRef.current.style.transform = `scaleY(${fill.toFixed(3)})`;
      }

      // Smooth mouse hover parallax
      mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.07;
      mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.07;
      mouseRef.current.ripple *= 0.94;

      if (width <= 0 || height <= 0) {
        animId = requestAnimationFrame(render);
        return;
      }

      const cx = width * 0.5;
      const stageSpacing = height * 0.96; // Vertical distance between stage centers in world space
      const cameraY = smoothProgress * stageSpacing;

      // 1. BASE MATTE ALABASTER CANVAS BACKGROUND
      ctx.fillStyle = '#FAF7F2';
      ctx.fillRect(0, 0, width, height);

      // Subtle architectural blueprint dot-grid that scrolls with the world
      ctx.save();
      const gridStep = 28;
      const gridOffsetY = -(cameraY % gridStep);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.055)';
      for (let gx = gridStep * 0.5; gx < width; gx += gridStep) {
        for (let gy = gridOffsetY; gy < height + gridStep; gy += gridStep) {
          ctx.fillRect(gx, gy, 1.2, 1.2);
        }
      }
      ctx.restore();

      // Enter continuous vertical world space
      ctx.save();
      ctx.translate(0, -cameraY);

      // Key world Y coordinates
      const sunY = height * 0.25;
      const panelY = stageSpacing * 1.0 + height * 0.5;
      const inverterY = stageSpacing * 2.0 + height * 0.5;
      const uiY = stageSpacing * 3.0 + height * 0.52;

      const panelW = Math.min(width * 0.62, 260);
      const panelH = panelW * 0.48;
      const mouseTiltX = (mouseRef.current.x - 0.5) * 34;

      // =========================================================================
      // CONTINUOUS BACKBONE CONDUITS (Panel -> Inverter -> Interface)
      // =========================================================================
      const busbarY = panelY + panelH * 0.52 + 12;
      const inverterTopY = inverterY - 52;
      const inverterBotY = inverterY + 52;
      const uiTopY = uiY - 64;

      // 3 precision vertical conduits from Panel Busbar -> Inverter
      const conduitOffsets = [-22, 0, 22];
      conduitOffsets.forEach((ox) => {
        ctx.beginPath();
        ctx.moveTo(cx + ox, busbarY);
        ctx.lineTo(cx + ox, inverterTopY);
        ctx.strokeStyle = 'rgba(37, 99, 235, 0.16)';
        ctx.lineWidth = 2;
        ctx.stroke();
      });

      // 3 precision vertical copper/emerald conduits from Inverter -> Interface
      conduitOffsets.forEach((ox) => {
        ctx.beginPath();
        ctx.moveTo(cx + ox, inverterBotY);
        ctx.lineTo(cx + ox, uiTopY + 18);
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.22)';
        ctx.lineWidth = 2;
        ctx.stroke();
      });

      // =========================================================================
      // STAGE 0: SIGNAL — GOLDEN-HOUR SUN, VOLUMETRIC BEAMS & RAW PHOTONS
      // =========================================================================
      const sunX = cx + mouseTiltX * 0.45;

      // Volumetric diagonal golden light beams casting down toward the solar panel
      ctx.save();
      const beamGrad = ctx.createLinearGradient(sunX, sunY, cx, panelY);
      beamGrad.addColorStop(0, 'rgba(245, 158, 11, 0.22)');
      beamGrad.addColorStop(0.55, 'rgba(245, 158, 11, 0.08)');
      beamGrad.addColorStop(1, 'rgba(245, 158, 11, 0.01)');
      ctx.fillStyle = beamGrad;

      const beamSpreadTop = 36;
      const beamSpreadBot = panelW * 0.72;
      ctx.beginPath();
      ctx.moveTo(sunX - beamSpreadTop, sunY);
      ctx.lineTo(sunX + beamSpreadTop, sunY);
      ctx.lineTo(cx + beamSpreadBot + mouseTiltX * 0.35, panelY + 10);
      ctx.lineTo(cx - beamSpreadBot + mouseTiltX * 0.35, panelY + 10);
      ctx.closePath();
      ctx.fill();

      // Crisp fine ray lines inside the volumetric cone
      for (let r = -3; r <= 3; r++) {
        const frac = r / 3;
        ctx.beginPath();
        ctx.moveTo(sunX + frac * 22, sunY + 18);
        ctx.lineTo(cx + frac * (panelW * 0.56) + mouseTiltX * 0.3, panelY - 8);
        ctx.strokeStyle = `rgba(234, 88, 12, ${0.12 - Math.abs(frac) * 0.06})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.restore();

      // Concentric warm radiant rings around the sun
      for (let ring = 3; ring >= 1; ring--) {
        const rad = 28 + ring * 22 + Math.sin(time * 1.6 + ring) * 3;
        ctx.beginPath();
        ctx.arc(sunX, sunY, rad, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(245, 158, 11, ${0.06 / ring})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(245, 158, 11, ${0.16 / ring})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Subtle geometric corona ticks rotating slowly
      ctx.save();
      ctx.translate(sunX, sunY);
      ctx.rotate(time * 0.14);
      const tickCount = 24;
      for (let i = 0; i < tickCount; i++) {
        const a = (i / tickCount) * Math.PI * 2;
        const innerR = 34;
        const outerR = i % 2 === 0 ? 44 : 39;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * innerR, Math.sin(a) * innerR);
        ctx.lineTo(Math.cos(a) * outerR, Math.sin(a) * outerR);
        ctx.strokeStyle = 'rgba(234, 88, 12, 0.38)';
        ctx.lineWidth = i % 2 === 0 ? 1.4 : 0.9;
        ctx.stroke();
      }
      ctx.restore();

      // Core Sun Disc
      const sunCoreGrad = ctx.createRadialGradient(sunX - 6, sunY - 6, 4, sunX, sunY, 28);
      sunCoreGrad.addColorStop(0, '#FEF3C7');
      sunCoreGrad.addColorStop(0.55, '#F59E0B');
      sunCoreGrad.addColorStop(1, '#EA580C');
      ctx.beginPath();
      ctx.arc(sunX, sunY, 26, 0, Math.PI * 2);
      ctx.fillStyle = sunCoreGrad;
      ctx.fill();

      // Raw scattered golden photon particles drifting downward to strike the solar panel
      for (let i = 0; i < photons.length; i++) {
        const pt = photons[i];
        pt.yProg += pt.speed * 0.014 * tick;
        if (pt.yProg >= 1) {
          pt.yProg = 0;
          // Trigger cobalt photoelectric absorption ring on the solar panel surface!
          const u = 0.08 + seeded(i + Math.floor(time * 10)) * 0.84;
          const v = 0.1 + seeded(i * 2 + Math.floor(time * 13)) * 0.8;
          const hit = projectPanelPoint(u, v, cx, panelY, panelW, panelH);
          if (absorptionRings.length < 28) {
            absorptionRings.push({ x: hit.x, y: hit.y, r: 2, alpha: 0.9 });
          }
          // Illuminate the struck solar cell
          const col = Math.min(5, Math.floor(u * 6));
          const row = Math.min(3, Math.floor(v * 4));
          cellGlow[row * 6 + col] = 1.0;
        }

        const py = sunY + 28 + pt.yProg * (panelY - sunY - 36);
        // Funnel gently from sun spread toward panel width, plus organic atmospheric noise
        const baseSpreadX = (pt.xFrac - 0.5) * (width * 0.72) * (0.35 + pt.yProg * 0.65);
        const noiseX = Math.sin(time * pt.wobbleFreq + pt.phase + pt.yProg * 5) * pt.wobbleAmp * (1 - pt.yProg * 0.5);
        const px = cx + baseSpreadX + noiseX + mouseTiltX * 0.25 * pt.yProg;

        const alpha = Math.sin(pt.yProg * Math.PI) * 0.85;
        ctx.beginPath();
        ctx.arc(px, py, pt.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(245, 158, 11, ${alpha})`;
        ctx.fill();
      }

      // =========================================================================
      // STAGE 1: MODEL — ISOMETRIC 3D PHOTOVOLTAIC SOLAR PANEL ARRAY
      // =========================================================================
      const pTL = projectPanelPoint(0, 0, cx, panelY, panelW, panelH);
      const pTR = projectPanelPoint(1, 0, cx, panelY, panelW, panelH);
      const pBR = projectPanelPoint(1, 1, cx, panelY, panelW, panelH);
      const pBL = projectPanelPoint(0, 1, cx, panelY, panelW, panelH);

      // Soft architectural drop shadow beneath the floating solar panel
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pTL.x, pTL.y + 24);
      ctx.lineTo(pTR.x, pTR.y + 24);
      ctx.lineTo(pBR.x, pBR.y + 24);
      ctx.lineTo(pBL.x, pBL.y + 24);
      ctx.closePath();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.08)';
      ctx.fill();
      ctx.restore();

      // Extruded minimalist aluminum frame side thickness (8px)
      const frameThick = 9;
      ctx.beginPath();
      ctx.moveTo(pBL.x, pBL.y);
      ctx.lineTo(pBR.x, pBR.y);
      ctx.lineTo(pBR.x, pBR.y + frameThick);
      ctx.lineTo(pBL.x, pBL.y + frameThick);
      ctx.closePath();
      ctx.fillStyle = '#94A3B8';
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(pBR.x, pBR.y);
      ctx.lineTo(pTR.x, pTR.y);
      ctx.lineTo(pTR.x, pTR.y + frameThick);
      ctx.lineTo(pBR.x, pBR.y + frameThick);
      ctx.closePath();
      ctx.fillStyle = '#CBD5E1';
      ctx.fill();

      // Main sapphire-cobalt glass surface
      const panelGrad = ctx.createLinearGradient(pTL.x, pTL.y, pBR.x, pBR.y);
      panelGrad.addColorStop(0, '#1E3A8A');
      panelGrad.addColorStop(0.5, '#1D4ED8');
      panelGrad.addColorStop(1, '#0369A1');
      ctx.beginPath();
      ctx.moveTo(pTL.x, pTL.y);
      ctx.lineTo(pTR.x, pTR.y);
      ctx.lineTo(pBR.x, pBR.y);
      ctx.lineTo(pBL.x, pBL.y);
      ctx.closePath();
      ctx.fillStyle = panelGrad;
      ctx.fill();

      // 4x6 photovoltaic cells with live photoelectric glow decay
      const rows = 4;
      const cols = 6;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          cellGlow[idx] *= 0.94;
          if (cellGlow[idx] > 0.03) {
            const cTL = projectPanelPoint(c / cols, r / rows, cx, panelY, panelW, panelH);
            const cTR = projectPanelPoint((c + 1) / cols, r / rows, cx, panelY, panelW, panelH);
            const cBR = projectPanelPoint((c + 1) / cols, (r + 1) / rows, cx, panelY, panelW, panelH);
            const cBL = projectPanelPoint(c / cols, (r + 1) / rows, cx, panelY, panelW, panelH);
            ctx.beginPath();
            ctx.moveTo(cTL.x, cTL.y);
            ctx.lineTo(cTR.x, cTR.y);
            ctx.lineTo(cBR.x, cBR.y);
            ctx.lineTo(cBL.x, cBL.y);
            ctx.closePath();
            ctx.fillStyle = `rgba(96, 165, 250, ${cellGlow[idx] * 0.55})`;
            ctx.fill();
          }
        }
      }

      // Ultra-fine silver gridlines across the 4x6 cells
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
      ctx.lineWidth = 0.9;
      for (let c = 1; c < cols; c++) {
        const a = projectPanelPoint(c / cols, 0, cx, panelY, panelW, panelH);
        const b = projectPanelPoint(c / cols, 1, cx, panelY, panelW, panelH);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      for (let r = 1; r < rows; r++) {
        const a = projectPanelPoint(0, r / rows, cx, panelY, panelW, panelH);
        const b = projectPanelPoint(1, r / rows, cx, panelY, panelW, panelH);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      // Crisp specular highlight sweep gliding across the glass panel
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pTL.x, pTL.y);
      ctx.lineTo(pTR.x, pTR.y);
      ctx.lineTo(pBR.x, pBR.y);
      ctx.lineTo(pBL.x, pBL.y);
      ctx.closePath();
      ctx.clip();

      const sweepPos = ((time * 0.25) % 1.8) - 0.4;
      const sA = projectPanelPoint(sweepPos, 0, cx, panelY, panelW, panelH);
      const sB = projectPanelPoint(sweepPos + 0.22, 0, cx, panelY, panelW, panelH);
      const sC = projectPanelPoint(sweepPos + 0.08, 1, cx, panelY, panelW, panelH);
      const sD = projectPanelPoint(sweepPos - 0.14, 1, cx, panelY, panelW, panelH);
      ctx.beginPath();
      ctx.moveTo(sA.x, sA.y);
      ctx.lineTo(sB.x, sB.y);
      ctx.lineTo(sC.x, sC.y);
      ctx.lineTo(sD.x, sD.y);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.fill();
      ctx.restore();

      // Crisp aluminum rim outline
      ctx.beginPath();
      ctx.moveTo(pTL.x, pTL.y);
      ctx.lineTo(pTR.x, pTR.y);
      ctx.lineTo(pBR.x, pBR.y);
      ctx.lineTo(pBL.x, pBL.y);
      ctx.closePath();
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw expanding cobalt photoelectric absorption rings
      for (let i = absorptionRings.length - 1; i >= 0; i--) {
        const ring = absorptionRings[i];
        ring.r += 0.75 * tick;
        ring.alpha *= 0.91;
        if (ring.alpha < 0.04) {
          absorptionRings.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(147, 197, 253, ${ring.alpha})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      // Lower collector busbar pill under the panel
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.roundRect(cx - 34, busbarY - 5, 68, 10, 5);
      ctx.fill();

      // Jagged, energetic DC charge particles traveling from Panel Busbar -> Inverter
      for (let i = 0; i < dcParticles.length; i++) {
        const dp = dcParticles[i];
        dp.prog = (dp.prog + dp.speed * 0.016 * tick) % 1;
        const ox = conduitOffsets[dp.lane];
        const y = busbarY + 6 + dp.prog * (inverterTopY - busbarY - 10);
        // Erratic high-frequency DC jitter before regulation
        const jitterX = Math.sin(time * 18 + dp.jitterPhase + dp.prog * 14) * 3.5;
        ctx.beginPath();
        ctx.arc(cx + ox + jitterX, y, 2.4, 0, Math.PI * 2);
        ctx.fillStyle = dp.lane === 1 ? '#2563EB' : '#0284C7';
        ctx.fill();
      }

      // =========================================================================
      // STAGE 2: SYSTEM — INVERTER & VOLTAGE REGULATION BUS
      // =========================================================================
      const invW = Math.min(width * 0.72, 260);
      const invH = 104;
      const invX = cx - invW * 0.5;
      const invY = inverterY - invH * 0.5;

      // Subtle architectural shadow
      ctx.fillStyle = 'rgba(15, 23, 42, 0.06)';
      ctx.beginPath();
      ctx.roundRect(invX + 4, invY + 8, invW, invH, 16);
      ctx.fill();

      // Matte architectural inverter housing
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.12)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.roundRect(invX, invY, invW, invH, 16);
      ctx.fill();
      ctx.stroke();

      // Inverter header bar
      ctx.fillStyle = '#64748B';
      ctx.font = '600 9px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText('DC → AC REGULATOR', invX + 14, invY + 20);

      // Emerald live lock indicator dot
      ctx.beginPath();
      ctx.arc(invX + invW - 16, invY + 17, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = '#10B981';
      ctx.fill();

      // Oscilloscope viewport inside the inverter
      const oscX = invX + 14;
      const oscY = invY + 30;
      const oscW = invW - 28;
      const oscH = 58;
      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.07)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(oscX, oscY, oscW, oscH, 10);
      ctx.fill();
      ctx.stroke();

      // Center zero-axis line
      const oscMidY = oscY + oscH * 0.5;
      ctx.beginPath();
      ctx.moveTo(oscX + 8, oscMidY);
      ctx.lineTo(oscX + oscW - 8, oscMidY);
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)';
      ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Live oscillographic trace: noisy jagged DC on left -> silky-smooth emerald AC sine wave on right
      ctx.beginPath();
      const samples = 64;
      for (let s = 0; s <= samples; s++) {
        const frac = s / samples;
        const sx = oscX + 8 + frac * (oscW - 16);
        // Blend from noisy jitter (left) into pure 60Hz harmonic sine (right)
        const noiseWeight = Math.max(0, 1 - frac * 2.1);
        const cleanWave = Math.sin(frac * Math.PI * 4 - time * 4.5) * 16;
        const noisyWave =
          (Math.sin(frac * 37 - time * 14) * 9 + Math.cos(frac * 61 + time * 11) * 7) * noiseWeight;
        const sy = oscMidY + cleanWave * (0.45 + frac * 0.55) + noisyWave;
        if (s === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      const waveGrad = ctx.createLinearGradient(oscX, oscMidY, oscX + oscW, oscMidY);
      waveGrad.addColorStop(0, '#2563EB');
      waveGrad.addColorStop(0.42, '#059669');
      waveGrad.addColorStop(1, '#10B981');
      ctx.strokeStyle = waveGrad;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Synchronized luminous emerald AC pulses gliding steadily down conduits to Interface
      for (let i = 0; i < acPulses.length; i++) {
        const ap = acPulses[i];
        ap.prog = (ap.prog + ap.speed * 0.016 * tick) % 1;
        const ox = conduitOffsets[ap.lane];
        const py = inverterBotY + 4 + ap.prog * (uiTopY - inverterBotY + 12);

        // Soft luminous capsule pulse
        ctx.fillStyle = 'rgba(16, 185, 129, 0.9)';
        ctx.beginPath();
        ctx.roundRect(cx + ox - 2, py - 6, 4, 12, 2);
        ctx.fill();
      }

      // =========================================================================
      // STAGE 3: INTERFACE — FLOATING MINIMALIST GLASS CARD & WARM STUDIO HALO
      // =========================================================================
      const haloPulse = 1 + Math.sin(time * 2.0) * 0.06;
      const haloGrad = ctx.createRadialGradient(cx, uiY, 18, cx, uiY, 148 * haloPulse);
      haloGrad.addColorStop(0, 'rgba(244, 63, 94, 0.22)');
      haloGrad.addColorStop(0.45, 'rgba(251, 146, 60, 0.14)');
      haloGrad.addColorStop(1, 'rgba(250, 247, 242, 0)');
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(cx, uiY, 148 * haloPulse, 0, Math.PI * 2);
      ctx.fill();

      // Floating minimalist architectural glass interface card
      const cardW = Math.min(width * 0.76, 272);
      const cardH = 128;
      const cardX = cx - cardW * 0.5;
      const cardY = uiY - cardH * 0.5;

      // Soft elevation shadow
      ctx.fillStyle = 'rgba(244, 63, 94, 0.08)';
      ctx.beginPath();
      ctx.roundRect(cardX + 2, cardY + 12, cardW, cardH, 20);
      ctx.fill();

      // Crisp frosted white glass card surface
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.28)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(cardX, cardY, cardW, cardH, 20);
      ctx.fill();
      ctx.stroke();

      // Top status row inside glass card: Coral breathing dot + "SIGNAL CLEAR · READY"
      const dotPulse = 0.65 + Math.sin(time * 3) * 0.35;
      ctx.beginPath();
      ctx.arc(cardX + 20, cardY + 26, 4, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(244, 63, 94, ${dotPulse})`;
      ctx.fill();

      ctx.fillStyle = '#0F172A';
      ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText('SIGNAL CLEAR · READY', cardX + 32, cardY + 29);

      // Calm primary readout
      ctx.fillStyle = '#0F172A';
      ctx.font = '600 16px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillText('Prediction Verified', cardX + 18, cardY + 60);

      ctx.fillStyle = '#64748B';
      ctx.font = '400 11px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillText('Zero exposed complexity. Next action ready.', cardX + 18, cardY + 78);

      // Sleek animated progress bar at bottom of glass card
      const barX = cardX + 18;
      const barY = cardY + 98;
      const barW = cardW - 36;
      const barH = 6;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.07)';
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, barH, 3);
      ctx.fill();

      const fillFrac = 0.72 + Math.sin(time * 1.4) * 0.14;
      const barGrad = ctx.createLinearGradient(barX, barY, barX + barW * fillFrac, barY);
      barGrad.addColorStop(0, '#F43F5E');
      barGrad.addColorStop(1, '#FB923C');
      ctx.fillStyle = barGrad;
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW * fillFrac, barH, 3);
      ctx.fill();

      ctx.restore();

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
  }, [targetProgressRef, railFillRef]);

  const handleMouseMove = useCallback((e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseRef.current.targetX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    mouseRef.current.targetY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    mouseRef.current.ripple = 1;
  }, []);

  const handleMouseLeave = useCallback(() => {
    mouseRef.current.targetX = 0.5;
    mouseRef.current.targetY = 0.5;
  }, []);

  return (
    <canvas
      ref={canvasRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="block w-full h-full cursor-crosshair"
      aria-label="The Solar Conversion Pipeline interactive visualization"
    />
  );
}

// the site's own palette: cream paper, deep navy, the sunset, and night with the sun's glow on it
const INK = ['#0b1630', '#f4ede1', '#ffffff', '#f4ede1'];
const BG = ['#f4ede1', '#0b1630', '#f0603c', '#140f2a'];
const SLAB = [
  'radial-gradient(90% 70% at 100% 100%, rgb(255 171 74 / 0.35), transparent 60%), #f4ede1',
  'radial-gradient(80% 60% at 0% 0%, rgb(31 98 230 / 0.35), transparent 60%), #0b1630',
  'linear-gradient(135deg, #ff8a3c 0%, #f0603c 45%, #e0365e 100%)',
  'radial-gradient(70% 60% at 85% 100%, rgb(255 120 70 / 0.45), transparent 65%), linear-gradient(180deg, #1d1540, #0b1630)',
];

const unit = (v) => Math.max(0, Math.min(1, v));

/**
 * Approach: four laws as four slabs of colour that slam in over one another, the older ones sinking
 * back into the stack. The solar pipeline keeps running in a porthole above the stack, following
 * the same scroll, from raw light to the lit screen.
 */
export default function SolarApproach() {
  const targetProgressRef = useRef(0);
  const railFillRef = useRef(null);
  const slabs = useRef([]);
  const n = STAGES.length;

  const { outer, active, height, room, jump } = usePinned(n, (p) => {
    targetProgressRef.current = p;
    // (This used to also write `--p` on the stage. Nothing read it, but a custom property that changes every
    // frame re-styles the whole stage, and the canvas then paid for that when it set its font.)
    slabs.current.forEach((el, i) => {
      if (!el) return;
      const enter = i ? unit(p - (i - 1)) : 1;
      const e = 1 - (1 - enter) ** 3;
      const sink = unit(p - i);
      const y = (1 - e) * 104;
      const rot = (1 - e) * 7 - sink * 2.5;
      const scale = 1 - sink * 0.09;
      el.style.transform = `translate3d(0, ${y.toFixed(2)}%, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      el.style.filter = sink > 0.001 ? `brightness(${(1 - sink * 0.45).toFixed(3)}) saturate(${(1 - sink * 0.3).toFixed(3)})` : '';
      el.style.visibility = enter <= 0 ? 'hidden' : 'visible';
    });
  });

  const current = STAGES[active];

  return (
    <div className="ap-wrap">
      <div className="ap" ref={outer} style={{ height: room }}>
        <div className="ap__stage" style={{ height: height || undefined, '--accent': '#ff8a4c' }}>
          {STAGES.map((s, i) => (
            <article key={s.id} ref={(el) => { slabs.current[i] = el; }} className="ap__slab" data-on={i === active}
              aria-current={i === active ? 'step' : undefined}
              style={{ background: SLAB[i], color: INK[i], zIndex: i + 1, '--bg': BG[i], '--fg': INK[i] }}>
              <div className="ap__giant" aria-hidden="true">
                <div>{[0, 1].map((k) => <span key={k}>{`${s.layer} ✺ ${s.layer} ✺ `}</span>)}</div>
              </div>
              <div className="ap__copy">
                <p className="ap__n" aria-hidden="true">{s.index}</p>
                <p className="ap__meta"><span>Law {s.index}</span><span>{s.layer}</span><span>{s.telemetry}</span></p>
                <h3>{s.title}</h3>
                <p className="ap__body">{s.body}</p>
                <ul className="ap__tags">{s.tags.split(' · ').map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
            </article>
          ))}

          <header className="ap__head">
            <p>Approach · four laws</p>
            <h2 id="approach-h">How I build.</h2>
          </header>

          <div className="ap__port" aria-hidden="true">
            <svg className="ap__ring" viewBox="0 0 200 200">
              <defs><path id="ap-ring" d="M100 100m-88 0a88 88 0 1 1 176 0a88 88 0 1 1-176 0" /></defs>
              <text><textPath href="#ap-ring" textLength="548" lengthAdjust="spacing">SIGNAL ✺ MODEL ✺ SYSTEM ✺ INTERFACE ✺ SIGNAL ✺ MODEL ✺ SYSTEM ✺ INTERFACE ✺</textPath></text>
            </svg>
            <div className="ap__lens">
              <SolarPipelineCanvas targetProgressRef={targetProgressRef} railFillRef={railFillRef} />
            </div>
            <span className="ap__chip">{current.microLabel}</span>
          </div>

          <span className="ap__rail" aria-hidden="true"><i ref={railFillRef} /></span>

          <nav className="ap__laws" aria-label="The four laws">
            {STAGES.map((s, i) => (
              <button key={s.id} type="button" data-on={i === active} aria-current={i === active ? 'step' : undefined}
                onClick={() => jump(i)} aria-label={`Law ${s.index}, ${s.title}`}>
                <b>{s.index}</b><span>{s.layer}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      <footer className="ap__foot">
        <dl>
          <div><dt>Building</dt><dd><i />Log Anomaly Detection <small>(Flagship)</small></dd></div>
          <div><dt>Based in</dt><dd>Bengaluru, India</dd></div>
          <div><dt>Open to</dt><dd>Founding AI roles &amp; selective 0 → 1 builds</dd></div>
        </dl>
        <div className="ap__cta">
          <h3>Have something hard worth building?</h3>
          <a href={EMAIL}>Email me <span aria-hidden="true">→</span></a>
        </div>
      </footer>
    </div>
  );
}
