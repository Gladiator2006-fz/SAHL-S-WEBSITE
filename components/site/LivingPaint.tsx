'use client';

import { useEffect, useRef } from 'react';

// The hero's living painting. The painting itself is an <img> (it paints first and is the page's largest
// element); this canvas lies over it and, once a person is there (a pointer move, a touch, a key, a scroll,
// or after 8 s), draws the same painting with its brushstrokes slowly breathing, plus a stream of paint dabs
// that rise and spiral out of the figure's head into the sky: thoughts, in oil.
// Raw WebGL, one context. It pauses off screen and when the tab is hidden; under reduced motion it draws one
// still frame with the dabs frozen mid-flight.

const QUAD_V = `attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}`;
const PAINT_F = `precision mediump float;varying vec2 v;uniform sampler2D tex;uniform vec2 sc;uniform float t;uniform vec2 m;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<3;i++){s+=a*n(p);p*=2.03;a*=.5;}return s;}
void main(){
  vec2 uv=(v-.5)*sc+.5; uv.y=1.-uv.y;
  float sky=smoothstep(.62,.05,uv.y);
  vec2 q=uv*3.2+vec2(t*.018,-t*.012);
  vec2 flow=vec2(fbm(q),fbm(q+7.3))-.5;
  flow+= (m-.5)*.25*sky;
  uv+=flow*(.0035+.0065*sky);
  vec3 c=texture2D(tex,uv).rgb;
  c*=1.+.05*sin(t*.4+fbm(uv*5.)*6.)*sky;
  gl_FragColor=vec4(c,1.);
}`;

const DAB_V = `attribute float sd;attribute float k;uniform float t;uniform vec2 o;uniform float asp;uniform float px;uniform float still;
varying vec3 vc;varying float va;varying float rot;
vec3 pal(float x){
  if(x<.2)return vec3(.96,.70,.37);
  if(x<.38)return vec3(.95,.53,.17);
  if(x<.56)return vec3(.73,.65,.85);
  if(x<.72)return vec3(.36,.47,.86);
  if(x<.86)return vec3(.96,.92,.86);
  return vec3(.55,.80,.86);
}
void main(){
  float spd=.045+.05*fract(sd*13.1);
  float age=fract(t*spd*(1.-still)+sd+still*fract(sd*7.7));
  float ang=sd*6.2831+age*(4.+3.*fract(sd*3.3))*(fract(sd*9.1)<.5?1.:-1.);
  float rad=.015+age*(.18+.22*fract(sd*5.9));
  vec2 p=o;
  p.y+=age*(.72+.25*fract(sd*2.7));
  p.x+=age*.22+sin(ang)*rad/asp;
  p.y+=cos(ang)*rad*.55;
  gl_Position=vec4(p*2.-1.,0.,1.);
  float life=smoothstep(0.,.08,age)*(1.-smoothstep(.62,1.,age));
  gl_PointSize=px*(4.+16.*fract(sd*4.1))*(.45+age*1.1);
  vc=pal(k);va=life*(.55+.45*fract(sd*6.3));rot=ang+sd*3.;
}`;
const DAB_F = `precision mediump float;varying vec3 vc;varying float va;varying float rot;
void main(){
  vec2 d=gl_PointCoord-.5;float c=cos(rot),s=sin(rot);d=vec2(c*d.x-s*d.y,s*d.x+c*d.y);
  d.y*=2.3;float r=length(d);
  float edge=.5-.08*sin(atan(d.y,d.x)*5.+rot*3.);
  float a=smoothstep(edge,edge-.12,r)*va;
  if(a<.01)discard;
  float streak=.85+.15*sin(d.x*40.+rot);
  gl_FragColor=vec4(vc*streak*a,a);
}`;

const N = 900;

export default function LivingPaint({ src, headSelector }: { src: string; headSelector: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let started = false;
    let dispose = () => {};
    const EVENTS = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'] as const;
    const kick = () => {
      if (started) return;
      started = true;
      EVENTS.forEach((e) => removeEventListener(e, kick));
      clearTimeout(timer);
      requestAnimationFrame(() => { dispose = setup(canvas, src, headSelector); });
    };
    EVENTS.forEach((e) => addEventListener(e, kick, { passive: true }));
    addEventListener('door-opened', kick);
    const timer = window.setTimeout(kick, 8000);
    return () => {
      EVENTS.forEach((e) => removeEventListener(e, kick));
      removeEventListener('door-opened', kick);
      clearTimeout(timer);
      dispose();
    };
  }, [src, headSelector]);

  return <canvas ref={ref} className="living" aria-hidden="true" />;
}

function setup(canvas: HTMLCanvasElement, src: string, headSelector: string): () => void {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power', premultipliedAlpha: true });
  if (!gl) return () => {};
  const prog = (vs: string, fs: string) => {
    const mk = (type: number, s: string) => { const x = gl.createShader(type)!; gl.shaderSource(x, s); gl.compileShader(x); return x; };
    const p = gl.createProgram()!;
    gl.attachShader(p, mk(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
  };
  const paint = prog(QUAD_V, PAINT_F);
  const dabs = prog(DAB_V, DAB_F);
  if (!paint || !dabs) return () => {};

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const seeds = new Float32Array(N), kinds = new Float32Array(N);
  let s = 11;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < N; i++) { seeds[i] = rnd(); kinds[i] = rnd(); }
  const bSeed = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bSeed); gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);
  const bKind = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bKind); gl.bufferData(gl.ARRAY_BUFFER, kinds, gl.STATIC_DRAW);

  const tex = gl.createTexture();
  let imgW = 16, imgH = 9, ready = false;
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    imgW = img.naturalWidth; imgH = img.naturalHeight; ready = true;
    frame(performance.now());
    canvas.classList.add('is-on');
  };
  img.src = src;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
  const origin = { x: 0.25, y: 0.35 };
  const resize = () => {
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (w && h && (canvas.width !== w || canvas.height !== h)) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    const head = document.querySelector(headSelector);
    const cr = canvas.getBoundingClientRect();
    if (head && cr.width) {
      const hr = head.getBoundingClientRect();
      origin.x = (hr.left + hr.width / 2 - cr.left) / cr.width;
      origin.y = 1 - (hr.top + hr.height * 0.25 - cr.top) / cr.height;
    }
  };
  const t0 = performance.now();
  const frame = (now: number) => {
    if (!ready) return;
    resize();
    const t = reduce ? 30 : (now - t0) / 1000;
    mouse.x += (mouse.tx - mouse.x) * 0.03; mouse.y += (mouse.ty - mouse.y) * 0.03;
    const ca = canvas.width / canvas.height, ia = imgW / imgH;
    // the painting, covering the canvas like object-fit: cover
    gl.disable(gl.BLEND);
    gl.useProgram(paint);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    const la = gl.getAttribLocation(paint, 'a'); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(gl.getUniformLocation(paint, 'sc'), ca > ia ? 1 : ca / ia, ca > ia ? ia / ca : 1);
    gl.uniform1f(gl.getUniformLocation(paint, 't'), t);
    gl.uniform2f(gl.getUniformLocation(paint, 'm'), mouse.x, mouse.y);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disableVertexAttribArray(la);
    // the thoughts, as paint dabs
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(dabs);
    const ls = gl.getAttribLocation(dabs, 'sd'), lk = gl.getAttribLocation(dabs, 'k');
    gl.bindBuffer(gl.ARRAY_BUFFER, bSeed); gl.enableVertexAttribArray(ls); gl.vertexAttribPointer(ls, 1, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, bKind); gl.enableVertexAttribArray(lk); gl.vertexAttribPointer(lk, 1, gl.FLOAT, false, 0, 0);
    gl.uniform1f(gl.getUniformLocation(dabs, 't'), t);
    gl.uniform2f(gl.getUniformLocation(dabs, 'o'), origin.x, origin.y);
    gl.uniform1f(gl.getUniformLocation(dabs, 'asp'), ca);
    gl.uniform1f(gl.getUniformLocation(dabs, 'px'), dpr * Math.min(1.3, Math.max(0.6, canvas.clientHeight / 820)));
    gl.uniform1f(gl.getUniformLocation(dabs, 'still'), reduce ? 1 : 0);
    gl.drawArrays(gl.POINTS, 0, N);
    gl.disableVertexAttribArray(ls); gl.disableVertexAttribArray(lk);
  };

  let raf = 0, visible = true, last = 0;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    if (!visible || document.hidden || now - last < 33) return;
    last = now;
    frame(now);
  };
  const onMove = (e: PointerEvent) => { mouse.tx = e.clientX / innerWidth; mouse.ty = 1 - e.clientY / innerHeight; };
  const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
  seen.observe(canvas);
  const onResize = () => { if (reduce) frame(0); };
  if (reduce) addEventListener('resize', onResize);
  else { raf = requestAnimationFrame(loop); addEventListener('pointermove', onMove, { passive: true }); }
  return () => { cancelAnimationFrame(raf); seen.disconnect(); removeEventListener('pointermove', onMove); removeEventListener('resize', onResize); };
}
