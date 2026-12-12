'use client';

import { useEffect, useRef } from 'react';

// The journey's particle field: 2,000 points that hold four shapes and move between them as the visitor
// reads the chapters. 0: a DNA helix (biology, NEET). 1: a loose cloud (the switch). 2: a neural network
// (AI). 3: a helix built from network nodes (medicine came back: clinic sites, rare-disease research).
// Raw WebGL points; the chapter on screen sets the target shape (data-stage), the field eases there.
// It pauses off screen and under reduced motion jumps straight to each shape.

const N = 2000;

function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

type V3 = [number, number, number];
const CELL: V3 = [0.95, 0.53, 0.17];   // marigold
const CHLORO: V3 = [0.96, 0.78, 0.42]; // dusk gold
const SYNAPSE: V3 = [0.62, 0.9, 0.92]; // pale aqua
const MOON: V3 = [0.97, 0.93, 0.86];   // canvas
const VIOLET: V3 = [0.73, 0.65, 0.88]; // lavender
const mixc = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

function shapes() {
  const r = rng(7);
  const pos = [new Float32Array(N * 3), new Float32Array(N * 3), new Float32Array(N * 3), new Float32Array(N * 3)];
  const col = [new Float32Array(N * 3), new Float32Array(N * 3), new Float32Array(N * 3), new Float32Array(N * 3)];
  const seed = new Float32Array(N);
  const put = (k: number, i: number, p: V3, c: V3) => { pos[k].set(p, i * 3); col[k].set(c, i * 3); };

  // helix geometry shared by shapes 0 and 3
  const TURNS = 2.3, H = 2.3, R = 0.48;
  const strand = (u: number, side: number): V3 => {
    const a = u * TURNS * Math.PI * 2 + side * Math.PI;
    return [Math.cos(a) * R, (u - 0.5) * H, Math.sin(a) * R];
  };
  // network geometry
  const layers = [4, 7, 8, 6, 3];
  const nodes: V3[][] = layers.map((count, li) => {
    const x = -1.15 + (2.3 * li) / (layers.length - 1);
    return Array.from({ length: count }, (_, ni) => [x, (ni - (count - 1) / 2) * 0.3, (r() - 0.5) * 0.25] as V3);
  });
  const allNodes = nodes.flat();

  for (let i = 0; i < N; i++) {
    seed[i] = r();
    const kind = r();
    // 0: DNA helix, two strands and rungs
    if (kind < 0.36 || kind >= 0.72) {
      const side = kind < 0.36 ? 0 : 1;
      const u = r();
      const p = strand(u, side);
      const j = 0.03;
      put(0, i, [p[0] + (r() - 0.5) * j, p[1] + (r() - 0.5) * j, p[2] + (r() - 0.5) * j], mixc(CELL, CHLORO, u));
    } else {
      const k = Math.floor(r() * 26), u = (k + 0.5) / 26;
      const a = strand(u, 0), b = strand(u, 1), t = r();
      put(0, i, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], mixc(CHLORO, MOON, 0.5));
    }
    // 1: a loose cloud
    {
      const th = r() * Math.PI * 2, ph = Math.acos(2 * r() - 1), rad = 0.35 + Math.pow(r(), 0.6) * 0.95;
      put(1, i, [Math.sin(ph) * Math.cos(th) * rad * 1.25, Math.cos(ph) * rad, Math.sin(ph) * Math.sin(th) * rad], mixc(VIOLET, mixc(CELL, SYNAPSE, r()), 0.6));
    }
    // 2: a neural network, nodes and the links between layers
    if (r() < 0.42) {
      const nd = allNodes[Math.floor(r() * allNodes.length)];
      const j = 0.045;
      put(2, i, [nd[0] + (r() - 0.5) * j, nd[1] + (r() - 0.5) * j, nd[2] + (r() - 0.5) * j], mixc(SYNAPSE, MOON, 0.35));
    } else {
      const li = Math.floor(r() * (layers.length - 1));
      const a = nodes[li][Math.floor(r() * layers[li])], b = nodes[li + 1][Math.floor(r() * layers[li + 1])], t = r();
      put(2, i, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], mixc(SYNAPSE, VIOLET, 0.4));
    }
    // 3: a helix made of network nodes, beads on the strands with links across
    {
      const beads = 22;
      if (r() < 0.55) {
        const side = r() < 0.5 ? 0 : 1, k = Math.floor(r() * beads), u = (k + 0.5) / beads;
        const p = strand(u, side), j = 0.05;
        put(3, i, [p[0] + (r() - 0.5) * j, p[1] + (r() - 0.5) * j, p[2] + (r() - 0.5) * j], mixc(CELL, SYNAPSE, u));
      } else {
        const k = Math.floor(r() * beads), u = (k + 0.5) / beads;
        const cross = r() < 0.5;
        const a = strand(u, 0), b = cross ? strand(u, 1) : strand(Math.min(1, u + 1 / beads), 0), t = r();
        put(3, i, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], mixc(SYNAPSE, CHLORO, u * 0.6));
      }
    }
  }
  return { pos, col, seed };
}

const VERT = `attribute vec3 p0,p1,p2,p3,c0,c1,c2,c3;attribute float sd;
uniform float u_p,u_t,u_asp,u_px,u_still;varying vec3 vc;varying float va;
void main(){
  float p=clamp(u_p,0.,3.);float k=floor(min(p,2.999));float f=p-k;
  float e=clamp((f-sd*.35)/.65,0.,1.);e=e*e*(3.-2.*e);
  vec3 a=k<.5?p0:k<1.5?p1:p2;vec3 b=k<.5?p1:k<1.5?p2:p3;
  vec3 ca=k<.5?c0:k<1.5?c1:c2;vec3 cb=k<.5?c1:k<1.5?c2:c3;
  vec3 q=mix(a,b,e);
  float mid=sin(e*3.14159)*(1.-u_still);
  q+=mid*.32*vec3(sin(sd*41.+u_t*.7),cos(sd*29.+u_t*.6),sin(sd*17.+u_t*.5));
  q+=.012*(1.-u_still)*vec3(sin(u_t*1.3+sd*50.),cos(u_t*1.1+sd*40.),0.);
  float an=u_t*.16;float cs=cos(an),sn=sin(an);
  q=vec3(cs*q.x+sn*q.z,q.y,-sn*q.x+cs*q.z);
  float z=q.z+3.2;
  vec2 pr=q.xy/z*2.75;pr.x/=u_asp;
  gl_Position=vec4(pr,0.,1.);
  gl_PointSize=(2.1+2.7*sd)*u_px*(3.2/z);
  vc=mix(ca,cb,e);va=.5+.5*clamp(1.-(z-2.4)/1.6,0.,1.);
}`;

const FRAG = `precision mediump float;varying vec3 vc;varying float va;
void main(){vec2 d=gl_PointCoord-.5;float r=dot(d,d);if(r>.25)discard;float a=smoothstep(.25,.0,r)*va;gl_FragColor=vec4(vc*a,a);}`;

export default function JourneyMorph({ targetSelector }: { targetSelector: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let dispose = () => {};
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      dispose = setup(canvas, targetSelector);
    }, { rootMargin: '400px 0px' });
    near.observe(canvas);
    return () => { near.disconnect(); dispose(); };
  }, [targetSelector]);

  return <canvas ref={ref} className="morph" aria-hidden="true" />;
}

function setup(canvas: HTMLCanvasElement, targetSelector: string): () => void {
  {
    const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: true, alpha: true, powerPreference: 'low-power' });
    if (!gl) return () => {};
    const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return () => {};
    gl.useProgram(prog);

    const { pos, col, seed } = shapes();
    const attr = (name: string, data: Float32Array, size: number) => {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      const l = gl.getAttribLocation(prog, name);
      gl.enableVertexAttribArray(l);
      gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0);
    };
    pos.forEach((d, k) => attr(`p${k}`, d, 3));
    col.forEach((d, k) => attr(`c${k}`, d, 3));
    attr('sd', seed, 1);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const uP = u('u_p'), uT = u('u_t'), uA = u('u_asp'), uPx = u('u_px'), uS = u('u_still');
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.clearColor(0, 0, 0, 0);

    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(devicePixelRatio || 1, 1.75);
    let cur = 0, target = 0, visible = false, raf = 0, t0 = performance.now();

    const resize = () => {
      const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
      if (w && h && (canvas.width !== w || canvas.height !== h)) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    };
    const draw = (time: number) => {
      resize();
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uP, cur);
      gl.uniform1f(uT, reduce ? 4 : time);
      gl.uniform1f(uA, canvas.width / Math.max(1, canvas.height));
      gl.uniform1f(uPx, dpr * Math.min(1.25, canvas.clientHeight / 620));
      gl.uniform1f(uS, reduce ? 1 : 0);
      gl.drawArrays(gl.POINTS, 0, N);
    };
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      cur += (target - cur) * 0.035;
      if (Math.abs(target - cur) < 0.0005) cur = target;
      draw((now - t0) / 1000);
    };
    const run = () => { if (!raf && !reduce) raf = requestAnimationFrame(loop); };
    const halt = () => { cancelAnimationFrame(raf); raf = 0; };

    const section = canvas.closest('section');
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) { run(); if (reduce) draw(0); } else halt();
    });
    if (section) seen.observe(section);

    const chapters = Array.from(document.querySelectorAll<HTMLElement>(targetSelector));
    const pick = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        target = Number((e.target as HTMLElement).dataset.stage || 0);
        if (reduce) { cur = target; draw(0); }
      }
    }, { rootMargin: '-45% 0px -45% 0px' });
    chapters.forEach((c) => pick.observe(c));

    const onResize = () => { if (reduce) draw(0); };
    addEventListener('resize', onResize);
    draw(0);
    return () => { halt(); seen.disconnect(); pick.disconnect(); removeEventListener('resize', onResize); };
  }
}
