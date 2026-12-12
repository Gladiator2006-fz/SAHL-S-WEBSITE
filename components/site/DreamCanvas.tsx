'use client';

import { useEffect, useRef } from 'react';

// The page's background: a slow, domain-warped colour field, the "dream". Raw WebGL, no library.
// Drawn at half resolution (it is meant to be soft), at most ~30fps, only while the tab is visible.
// It starts after the page has loaded, so it never competes with the first paint; under reduced motion
// it draws one still frame. Its colours drift with the scroll: biology (cell pink, chlorophyll) near the
// top, synapse cyan further down, so the background tells the same story as the page.

const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const FRAG = `precision mediump float;
uniform vec2 r;uniform float t;uniform vec2 m;uniform float s;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 R=mat2(.8,.6,-.6,.8);for(int i=0;i<4;i++){v+=a*n(p);p=R*p*2.02;a*=.5;}return v;}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*r)/min(r.x,r.y);
  p+=(m-.5)*.12;
  float tt=t*.035;
  vec2 q=vec2(fbm(p*1.25+vec2(0.,tt)),fbm(p*1.25+vec2(5.2,1.3)-tt));
  vec2 w=vec2(fbm(p*1.5+2.2*q+vec2(1.7,9.2)+tt*1.3),fbm(p*1.5+2.2*q+vec2(8.3,2.8)-tt));
  float f=fbm(p*1.35+2.6*w);
  vec3 deep=vec3(.055,.043,.18);
  vec3 cyan=vec3(.31,.89,1.),pink=vec3(1.,.48,.78),lime=vec3(.72,1.,.42),violet=vec3(.33,.22,.85);
  float bio=1.-smoothstep(.0,.55,s);
  vec3 c=deep;
  c=mix(c,violet*.55,smoothstep(.25,.85,f)*.75);
  c=mix(c,mix(cyan,pink,bio)*.5,smoothstep(.45,.95,w.x)*.6);
  c=mix(c,mix(cyan*.9,lime,bio*.8)*.42,smoothstep(.62,.98,f*q.y*1.6)*.5);
  c+=.035*sin(vec3(0.,2.1,4.2)+f*7.+tt*4.);
  c*=mix(1.,.5,smoothstep(.35,1.25,length(p*vec2(.9,1.2))));
  c=mix(deep,c,.8);
  c+=(h(gl_FragCoord.xy+fract(t)*91.)-.5)*.028;
  gl_FragColor=vec4(c,1.);
}`;

export default function DreamCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let stop = false;
    let raf = 0;
    let cleanup = () => {};

    const start = () => {
      if (stop) return;
      const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power', preserveDrawingBuffer: false });
      if (!gl) return; // the CSS gradient under it stays
      const sh = (type: number, src: string) => {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
      };
      const prog = gl.createProgram()!;
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
      gl.useProgram(prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'a');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const uR = gl.getUniformLocation(prog, 'r');
      const uT = gl.getUniformLocation(prog, 't');
      const uM = gl.getUniformLocation(prog, 'm');
      const uS = gl.getUniformLocation(prog, 's');

      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
      const scale = 0.5;
      const resize = () => {
        const w = Math.max(1, Math.round(innerWidth * scale));
        const hgt = Math.max(1, Math.round(innerHeight * scale));
        if (canvas.width !== w || canvas.height !== hgt) {
          canvas.width = w;
          canvas.height = hgt;
          gl.viewport(0, 0, w, hgt);
        }
      };
      const scrollShare = () => {
        const max = document.documentElement.scrollHeight - innerHeight;
        return max > 0 ? Math.min(1, scrollY / max) : 0;
      };
      const draw = (time: number) => {
        resize();
        mouse.x += (mouse.tx - mouse.x) * 0.04;
        mouse.y += (mouse.ty - mouse.y) * 0.04;
        gl.uniform2f(uR, canvas.width, canvas.height);
        gl.uniform1f(uT, 20 + time / 1000);
        gl.uniform2f(uM, mouse.x, mouse.y);
        gl.uniform1f(uS, scrollShare());
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };

      let last = 0;
      const loop = (now: number) => {
        raf = requestAnimationFrame(loop);
        if (document.hidden || now - last < 33) return;
        last = now;
        draw(now);
      };
      const onMove = (e: PointerEvent) => { mouse.tx = e.clientX / innerWidth; mouse.ty = 1 - e.clientY / innerHeight; };
      const still = () => draw(9000);

      if (reduce) {
        still();
        addEventListener('resize', still);
        addEventListener('scroll', still, { passive: true });
      } else {
        raf = requestAnimationFrame(loop);
        addEventListener('pointermove', onMove, { passive: true });
      }
      canvas.classList.add('is-on');
      cleanup = () => {
        cancelAnimationFrame(raf);
        removeEventListener('pointermove', onMove);
        removeEventListener('resize', still);
        removeEventListener('scroll', still);
      };
    };

    // on the first sign of a person (a pointer move, a touch, a key, a scroll), or after 8 s: never during load,
    // so the text paints first and low-end phones are not working on the shader while the page boots
    const EVENTS = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'] as const;
    let started = false;
    const kick = () => {
      if (started) return;
      started = true;
      EVENTS.forEach((e) => removeEventListener(e, kick));
      clearTimeout(timer);
      requestAnimationFrame(start);
    };
    EVENTS.forEach((e) => addEventListener(e, kick, { passive: true, once: true }));
    const timer = window.setTimeout(kick, 8000);

    return () => {
      stop = true;
      EVENTS.forEach((e) => removeEventListener(e, kick));
      clearTimeout(timer);
      cleanup();
    };
  }, []);

  return <canvas ref={ref} className="dream" aria-hidden="true" />;
}
