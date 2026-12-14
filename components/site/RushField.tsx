'use client';

import { useEffect, useRef } from 'react';

// The page's atmosphere, one quad. Scroll is a descent: a blurred too-bright sun, then the sea surface,
// then under it, then a darker place where the light is only a memory. Vision stays soft the whole way,
// with a second ghost image and a few shapes that are not really there. Paused off-tab. Reduced motion
// holds one still, less smeared frame.

const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_res;
uniform float u_time;
uniform float u_scroll;
uniform vec2 u_mouse;
uniform float u_still;
uniform float u_narrow;
uniform float u_canvasAspect;
uniform float u_duskAspect;
uniform float u_deepAspect;
uniform sampler2D u_dusk;
uniform sampler2D u_deep;

float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p);
  vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);
}
float fbm(vec2 p){
  float s=0., a=.5;
  for(int i=0;i<3;i++){ s+=a*noise(p); p=p*2.03+vec2(1.7,9.2); a*=.5; }
  return s;
}
vec2 cover(vec2 uv, float imgAspect){
  vec2 scale=vec2(1.);
  if(u_canvasAspect>imgAspect) scale.y=imgAspect/u_canvasAspect;
  else scale.x=u_canvasAspect/imgAspect;
  vec2 c=(uv-.5)*scale+.5;
  if(u_canvasAspect>imgAspect) c.y+=(1.-scale.y)*.18;
  return clamp(c,.001,.999);
}
float disc(vec2 p, vec2 c, float r){
  float d=length((p-c)*vec2(max(u_canvasAspect,1.),1.));
  return smoothstep(r, r*.25, d);
}
float ring(vec2 p, vec2 c, float r, float w){
  float d=length((p-c)*vec2(max(u_canvasAspect,1.),1.));
  return smoothstep(w, 0., abs(d-r));
}

vec3 tap(vec2 p, float sea, float deep, float abyss, vec2 drift){
  float ripple=sin((p.x*18.+p.y*30.)+drift.x*6.)*.006*sea;
  vec2 warp=drift*.5;
  vec2 skyBias=vec2(0., .04*(1.-sea));
  vec3 dusk=texture2D(u_dusk, cover(p+warp+skyBias+vec2(ripple, ripple*.4), u_duskAspect)).rgb;
  vec2 water=p+warp*1.4+vec2(0., .08*(1.-deep));
  water.x+=ripple*2.;
  vec3 below=texture2D(u_deep, cover(water, u_deepAspect)).rgb;
  vec3 col=mix(dusk, mix(dusk*.85+vec3(.15,.08,0.), below, .62), sea);
  col=mix(col, below, deep);
  vec3 dark=below*vec3(.12,.22,.32)+vec3(.015,.03,.045);
  col=mix(col, dark, abyss);
  return col;
}

void main(){
  vec2 uv=gl_FragCoord.xy/u_res;
  float t=u_time*(1.-u_still);
  float s=u_scroll;
  float sun=1.-smoothstep(0.,.12,s);
  float sea=smoothstep(.04,.14,s)*(1.-smoothstep(.22,.38,s));
  float deep=smoothstep(.16,.32,s)*(1.-smoothstep(.46,.64,s));
  float abyss=smoothstep(.4,.62,s);
  float seaW=smoothstep(.03,.18,s);
  float deepW=smoothstep(.14,.36,s);
  float abyssW=smoothstep(.38,.66,s);

  vec2 q=uv*1.8+u_mouse*.08;
  vec2 flow=vec2(fbm(q+vec2(0.,t*.04)), fbm(q+vec2(4.2,-t*.03)))-.5;
  float blur=mix(.03, .018, smoothstep(.1,.28,s));
  blur=mix(blur, .026, deepW);
  blur=mix(blur, .04, abyssW);
  blur*=mix(1., .4, u_still);

  vec2 drift=flow*mix(.01,.04, sun*.6+abyssW*.8+deepW*.3);
  vec3 col=tap(uv, seaW, deepW, abyssW, drift);
  vec2 ghost=vec2(sin(t*.6), cos(t*.45))*(.05+blur)*(1.-u_still);
  vec3 twin=tap(uv+ghost, seaW, deepW, abyssW, drift);
  col=mix(col, twin, .45);
  col.r=mix(col.r, twin.r, .25);
  col.b=mix(col.b, tap(uv-ghost, seaW, deepW, abyssW, drift).b, .35*(1.-u_still));

  float sunY=mix(.74, .46, smoothstep(0.,.34,s));
  float sunR=mix(.2, .07, smoothstep(0.,.4,s));
  float sunDisc=disc(uv, vec2(.58, sunY), sunR);
  col+=vec3(1.,.7,.3)*sunDisc*(.42*sun+.18*sea);
  col+=vec3(1.,.5,.16)*disc(uv, vec2(.58, sunY), sunR*2.2)*.18*(sun+.15*sea);
  float falseSun=disc(uv, vec2(.3+sin(t*.35)*.04, .6), .055);
  col+=vec3(1.,.86,.55)*falseSun*sun*.32;
  float halo=ring(uv, vec2(.62+sin(t*.25)*.02, .66), .13, .02);
  col+=vec3(.98,.82,.5)*halo*sun*.16;

  float surface=disc(uv, vec2(.5, .9), .42);
  col+=vec3(.75,.92,.88)*surface*deep*.28;
  float shaft=smoothstep(.55,.95, uv.y)*smoothstep(.15,.0, abs(uv.x-.5+sin(uv.y*3.+t)*.04));
  col+=vec3(.65,.85,.8)*shaft*deep*.22;

  float motes=0.;
  for(int i=0;i<5;i++){
    float fi=float(i);
    vec2 mc=vec2(hash(vec2(fi,2.3)), fract(hash(vec2(fi,8.1))+t*.04*(.5+fi*.15)));
    motes+=disc(uv, mc, .015+.008*hash(vec2(fi,1.)));
  }
  col+=vec3(.8,.9,.95)*motes*(deep*.35+abyss*.7);

  float bloom=smoothstep(.72,1., dot(col, vec3(.3,.5,.2)));
  col+=col*bloom*.12*sun;

  float heroScrim=1.-smoothstep(.08,.62,uv.x);
  float journeyScrim=smoothstep(.38,.95,uv.x);
  float which=smoothstep(.1,.36,s);
  float scrim=mix(heroScrim, journeyScrim, which);
  scrim=mix(scrim, .48, abyss);
  col*=1.-.5*scrim;
  col*=mix(1., .82, u_narrow*sun);

  float g=hash(gl_FragCoord.xy+fract(t*9.));
  col+=(g-.5)*.03;
  float vig=smoothstep(1.2,.4, length((uv-.5)*vec2(u_canvasAspect*.5,1.)));
  col*=mix(.78,1.,vig);
  col=clamp(col, 0., 1.);
  gl_FragColor=vec4(col,1.);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error(gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export default function RushField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    if (!gl) return;

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.bindAttribLocation(prog, 0, 'a');
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(prog));
      return;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const loc = (name: string) => gl.getUniformLocation(prog, name);
    const uRes = loc('u_res');
    const uTime = loc('u_time');
    const uScroll = loc('u_scroll');
    const uMouse = loc('u_mouse');
    const uStill = loc('u_still');
    const uNarrow = loc('u_narrow');
    const uAspect = loc('u_canvasAspect');
    const uDuskAspect = loc('u_duskAspect');
    const uDeepAspect = loc('u_deepAspect');

    gl.uniform1i(loc('u_dusk'), 0);
    gl.uniform1i(loc('u_deep'), 1);

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let duskAspect = 16 / 9;
    let deepAspect = 16 / 9;
    let ready = 0;
    let raf = 0;
    let running = true;
    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    let scrollTarget = 0;
    let scroll = 0;
    const t0 = performance.now();

    const makeTex = (img: HTMLImageElement, unit: number) => {
      const tex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    };

    const load = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(src));
      img.src = src;
    });

    const resize = () => {
      // Half resolution, scaled up by the browser. That is the soft vision, and it keeps the page moving.
      const w = Math.max(2, Math.floor(canvas.clientWidth * 0.5));
      const h = Math.max(2, Math.floor(canvas.clientHeight * 0.5));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const draw = (now: number) => {
      resize();
      const ease = reduce ? 1 : 0.08;
      mouse.x += (mouse.tx - mouse.x) * ease;
      mouse.y += (mouse.ty - mouse.y) * ease;
      scroll += (scrollTarget - scroll) * (reduce ? 1 : 0.07);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, (now - t0) / 1000);
      gl.uniform1f(uScroll, scroll);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform1f(uStill, reduce ? 1 : 0);
      gl.uniform1f(uNarrow, window.innerWidth < 800 ? 1 : 0);
      gl.uniform1f(uAspect, canvas.width / Math.max(1, canvas.height));
      gl.uniform1f(uDuskAspect, duskAspect);
      gl.uniform1f(uDeepAspect, deepAspect);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = (now: number) => {
      if (!running) return;
      draw(now);
      if (!reduce && !document.hidden) raf = requestAnimationFrame(loop);
    };

    const onScroll = () => {
      const top = window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
      const height = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
      const max = height - window.innerHeight;
      scrollTarget = max > 0 ? Math.min(1, Math.max(0, top / max)) : 0;
      if (reduce) draw(performance.now());
    };
    const onMove = (e: PointerEvent) => {
      mouse.tx = e.clientX / Math.max(1, window.innerWidth);
      mouse.ty = 1 - e.clientY / Math.max(1, window.innerHeight);
    };
    const onVis = () => {
      if (!document.hidden && !reduce && ready >= 2) {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(loop);
      }
    };

    Promise.all([load('/art/dusk.webp'), load('/art/deep.webp')]).then(([dusk, deep]) => {
      if (!running) return;
      duskAspect = dusk.naturalWidth / dusk.naturalHeight;
      deepAspect = deep.naturalWidth / deep.naturalHeight;
      makeTex(dusk, 0);
      makeTex(deep, 1);
      ready = 2;
      onScroll();
      draw(performance.now());
      document.documentElement.classList.add('has-field');
      if (!reduce) raf = requestAnimationFrame(loop);
    }).catch((err) => console.error(err));

    const onResize = () => { if (reduce && ready) draw(performance.now()); };
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('resize', onResize);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('resize', onResize);
      document.documentElement.classList.remove('has-field');
    };
  }, []);

  return <canvas ref={ref} className="rush" aria-hidden="true" />;
}
