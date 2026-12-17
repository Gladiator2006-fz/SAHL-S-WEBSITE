'use client';

import { useEffect, useRef } from 'react';
import { FLAT_QUERY } from './flat';
import { pageScroll, syncPageScroll } from './pageScroll';

const SHIP_SRC = '/img/ship.webp';

// The page's background: a heavy sea at sunset, rendered live, with a ship crossing it as you scroll.
// - The sea is a ray-marched height field of choppy swells: fresnel reflections of the sky, light glowing
//   through the crests, foam on the peaks, and the sun's path glittering on the water.
// - The sky is a sunset gradient with storm clouds lit from below. It starts rough (taller waves, heavier
//   cloud) and calms into a clear gold evening by the foot of the page.
// - The ship is a backlit silhouette placed in the 3D scene: it rides the actual wave height, pitches with
//   the slope under it, and the water in front hides its hull. It starts on the right of the first screen
//   and, at the end of the page, its bow reaches the left edge, heading into the sun.
// The sea renders at reduced resolution, about 30 frames a second, and pauses when the tab is hidden or the
// landing page covers it. On a phone (FLAT_QUERY) it is lighter still: about a third of the pixels, fewer wave
// and march steps, 20 frames a second.
// Reduced motion: a still sea; the ship still follows the scroll (the visitor drives it).

const FRAG = `precision highp float;
uniform vec2 r;uniform float t,p,ship,texAsp,hasTex,draft;uniform sampler2D tex;
float amp;vec3 SUN;
float hash(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 q){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){v+=a*noise(q);q=m*q;a*=.5;}return v;}
const mat2 WR=mat2(.8,.6,-.6,.8);
float wv(vec2 x,vec2 d,float f){float ph=dot(d,x)*f+t*sqrt(f*9.8)*.62;float w=1.-abs(sin(ph*.5));return w*w-.42;}
float seaLo(vec2 x){float h=0.,a=1.,f=.62;vec2 d=vec2(.95,.31);
  for(int i=0;i<4;i++){h+=a*wv(x,d,f);a*=.44;f*=1.86;d=WR*d;}return h*amp;}
float seaHi(vec2 x){float h=0.,a=1.,f=.62;vec2 d=vec2(.95,.31);
  for(int i=0;i<7;i++){h+=a*wv(x,d,f);a*=.44;f*=1.86;d=WR*d;}return h*amp;}
vec3 sky(vec3 rd){
  float y=max(rd.y,0.);
  vec3 c=mix(vec3(1.,.66,.31),vec3(1.,.48,.33),smoothstep(0.,.07,y));
  c=mix(c,vec3(.90,.43,.44),smoothstep(.05,.22,y));
  c=mix(c,vec3(.22,.33,.60),smoothstep(.2,.65,y));
  float sd=max(dot(rd,SUN),0.);
  c+=vec3(1.,.70,.36)*pow(sd,7.)*.5+vec3(1.,.86,.56)*pow(sd,70.)*.9;
  c=mix(c,vec3(1.,.97,.86)*1.5,smoothstep(.99945,.99975,sd));
  if(rd.y>.004){
    vec2 cu=rd.xz/(rd.y+.05)*.55+vec2(t*.018,0.);
    float cl=fbm(cu*.55+fbm(cu*.35+t*.004)*.9);
    float cov=mix(.54,.70,p);
    float cd=smoothstep(cov,cov+.24,cl)*smoothstep(.005,.09,rd.y);
    vec3 cc=mix(vec3(1.,.68,.43),vec3(.30,.26,.30),smoothstep(.05,.45,cl-cov+y*.9));
    cc+=vec3(1.,.58,.30)*pow(sd,5.)*.7;
    c=mix(c,cc,cd*.93);
  }
  return c;
}
void main(){
  vec2 uv=(gl_FragCoord.xy/r)*2.-1.;float asp=r.x/r.y;
  amp=mix(.42,.3,smoothstep(0.,1.,p));
  SUN=normalize(vec3(mix(.38,-.46,smoothstep(0.,1.,p)),.035+.03*(1.-p),1.));
  float roll=.018*sin(t*.45)*amp;uv=mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*uv;
  vec3 ro=vec3(0.,3.1+.22*sin(t*.6)*amp,0.);
  float F=1.75;
  vec3 rd=normalize(vec3(uv.x*asp,uv.y+.12,F));
  vec3 hor=sky(normalize(vec3(rd.x,.001,rd.z)));
  vec3 col;float tw=-1.;vec3 hp;
  if(rd.y<0.){
    float tt=max((ro.y-1.3*amp)/-rd.y,0.);
    for(int i=0;i<56;i++){vec3 q=ro+rd*tt;float d=q.y-seaLo(q.xz);if(d<.003*tt||tt>420.)break;tt+=max(d*.6,.012+.0025*tt);}
    tw=tt;hp=ro+rd*tt;
    float e=.012+tt*.0016;
    vec3 n=normalize(vec3(seaHi(hp.xz-vec2(e,0.))-seaHi(hp.xz+vec2(e,0.)),2.*e,seaHi(hp.xz-vec2(0.,e))-seaHi(hp.xz+vec2(0.,e))));
    n=normalize(mix(n,vec3(0.,1.,0.),smoothstep(60.,380.,tt)));
    vec3 rf=reflect(rd,n);rf.y=abs(rf.y);
    float fr=.02+.98*pow(1.-max(dot(n,-rd),0.),5.);
    vec3 water=vec3(.03,.085,.12)+hor*.07;
    float crest=clamp(hp.y/amp*.7+.32,0.,1.);
    vec3 sss=vec3(.10,.30,.27)*crest*(.45+1.4*pow(max(dot(rd,SUN),0.),2.));
    col=mix(water+sss,sky(rf),min(fr*1.25,1.));
    col+=vec3(1.,.80,.52)*pow(max(dot(rf,SUN),0.),240.)*3.2;
    float fm=smoothstep(.5*amp,.95*amp,hp.y+.28*amp*(noise(hp.xz*1.4+t*.25)-.5));
    col=mix(col,vec3(1.,.92,.84),fm*.7*smoothstep(160.,20.,tt));
    col=mix(col,hor,1.-exp(-tt*.0095));
  } else col=sky(rd);
  // the ship, a billboard in the scene at distance ZS
  if(hasTex>.5){
    float ZS=20.,WS=15.;float HS=WS/texAsp;
    float X=ship*asp*ZS/F;
    float hc=seaLo(vec2(X,ZS)),hf=seaLo(vec2(X-WS*.38,ZS)),hb=seaLo(vec2(X+WS*.38,ZS));
    float sy=(hc+hf+hb)/3.*.9-.08;float a=-atan(hf-hb,WS*.76)*.8;
    float ts=(ZS-ro.z)/rd.z;vec3 ps=ro+rd*ts;
    vec2 l=vec2(ps.x-X,ps.y-sy);l=mat2(cos(a),-sin(a),sin(a),cos(a))*l;
    vec2 su=vec2(l.x/WS+.5,(l.y+HS*draft)/HS);
    if(su.x>0.&&su.x<1.&&su.y>0.&&su.y<1.&&(tw<0.||ts<tw)){
      vec4 sc=texture2D(tex,su);
      float rim=sc.a*(1.-texture2D(tex,su+vec2(-.003,.016)).a);
      vec3 shc=sc.rgb+rim*vec3(1.,.64,.34)*1.5;
      shc=mix(shc,hor,1.-exp(-ts*.0045));
      col=mix(col,shc,sc.a);
    }
    if(tw>0.){float dz=abs(hp.z-ZS),dx=hp.x-X;
      float wake=smoothstep(2.2,0.,dz)*smoothstep(WS*.55,WS*.3,abs(dx-WS*.05))*(.5+.5*noise(hp.xz*2.+t));
      col=mix(col,vec3(1.,.93,.86),wake*.3);}
  }
  col=pow(col,vec3(.95));
  col+=(hash(gl_FragCoord.xy+t)-.5)*.015;
  gl_FragColor=vec4(col,1.);
}`;
const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';

// A small expedition trawler, bow to the left: the hull below the waterline sits in the lowest fifth,
// so the sea can swallow it. Drawn for this page; lit windows and mast lights for the dusk.
const SHIP_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 300">
<g fill="#0c111d">
<path d="M14 176 C 40 172, 70 178, 110 186 L 560 192 L 664 186 L 690 184 L 684 222 C 676 250, 640 290, 600 300 L 150 300 C 100 286, 54 240, 14 176 Z"/>
<path d="M150 186 L 160 120 L 312 116 L 324 186 Z"/>
<path d="M176 120 L 186 82 L 292 80 L 300 118 Z"/>
<rect x="232" y="60" width="8" height="22"/>
<path d="M236 64 L 236 6 L 240 6 L 240 64 Z"/>
<path d="M214 30 L 262 30 L 262 34 L 214 34 Z"/>
<path d="M222 46 L 254 46 L 254 49 L 222 49 Z"/>
<path d="M340 186 L 346 110 L 380 108 L 384 186 Z"/>
<path d="M342 110 L 384 104 L 384 116 L 342 120 Z"/>
<path d="M600 192 L 612 92 L 620 92 L 612 192 Z"/>
<path d="M660 188 L 648 92 L 656 92 L 668 188 Z"/>
<path d="M606 92 L 660 92 L 660 100 L 606 100 Z"/>
<path d="M238 40 L 120 150 L 124 152 L 240 46 Z"/>
<path d="M240 40 L 470 150 L 468 154 L 238 46 Z"/>
<path d="M410 186 L 414 160 L 520 160 L 524 186 Z"/>
<path d="M110 182 L 560 188 L 560 192 L 110 186 Z"/>
</g>
<g fill="#ffcf7a">
<rect x="190" y="90" width="12" height="9" rx="1"/><rect x="208" y="90" width="12" height="9" rx="1"/><rect x="226" y="90" width="12" height="9" rx="1"/><rect x="244" y="90" width="12" height="9" rx="1"/><rect x="262" y="90" width="12" height="9" rx="1"/>
<rect x="172" y="140" width="8" height="7" rx="1" opacity=".8"/><rect x="200" y="140" width="8" height="7" rx="1" opacity=".6"/><rect x="290" y="140" width="8" height="7" rx="1" opacity=".8"/>
</g>
<circle cx="238" cy="8" r="4" fill="#fff6e0"/><circle cx="168" cy="128" r="3.5" fill="#ff4b4b"/><circle cx="676" cy="186" r="3" fill="#fff6e0"/>
</svg>`;

export default function Voyage() {
  const seaRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const sea = seaRef.current!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // phones and small tablets: a lighter sea (fewer pixels, wave and march steps, frames), their GPU is the slow part
    const lite = matchMedia(FLAT_QUERY).matches;

    const gl = sea.getContext('webgl', { antialias: false, alpha: false, powerPreference: lite ? 'default' : 'high-performance' });
    let drawSea = (_now: number, _p: number) => {};
    let shipNdc = (_p: number) => 0;
    if (gl) {
      // the wave and march loops need constant bounds, so the lighter sea is a different source, not a uniform
      const frag = lite ? FRAG.replace('i<56;', 'i<40;').replace('i<7;', 'i<5;') : FRAG;
      const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
      const prog = gl.createProgram()!;
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, frag));
      gl.linkProgram(prog);
      if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        gl.useProgram(prog);
        const b = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(prog, 'a');
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        const u = (n: string) => gl.getUniformLocation(prog, n);
        const U = { r: u('r'), t: u('t'), p: u('p'), ship: u('ship'), texAsp: u('texAsp'), hasTex: u('hasTex'), tex: u('tex'), draft: u('draft') };

        // the ship's picture becomes a texture
        // a real photograph of a ship (a cut-out, transparent around it, waterline at its foot) when the file is
        // there; the drawn trawler otherwise
        let hasTex = 0, texAsp = 700 / 300, draft = 0.2;
        const tex = gl.createTexture();
        const img = new Image();
        let usingPhoto = true;
        img.onerror = () => { if (usingPhoto) { usingPhoto = false; img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(SHIP_SVG)}`; } };
        img.onload = () => {
          const c = document.createElement('canvas');
          texAsp = usingPhoto ? img.naturalWidth / img.naturalHeight : 700 / 300;
          draft = usingPhoto ? 0.04 : 0.2;
          c.width = lite ? 700 : 1400; c.height = Math.round(c.width / texAsp);
          c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          hasTex = 1;
          drawSea(performance.now(), shown);
        };
        img.src = SHIP_SRC;

        // the ship's centre in screen units: right of the first screen at the top, bow on the left edge at the end
        shipNdc = (p) => {
          const asp = sea.width / Math.max(1, sea.height);
          const half = (15 / 2) * 1.75 / (asp * 20);
          const start = Math.min(0.5, 1 - half - 0.06);
          const end = -1 + half;
          return start + (end - start) * p;
        };
        const t0 = performance.now() - 20000;
        let drawn = false;
        drawSea = (now, p) => {
          gl.uniform2f(U.r, sea.width, sea.height);
          gl.uniform1f(U.t, reduced ? 20 : (now - t0) / 1000);
          gl.uniform1f(U.p, p);
          gl.uniform1f(U.ship, shipNdc(p));
          gl.uniform1f(U.texAsp, texAsp);
          gl.uniform1f(U.draft, draft);
          gl.uniform1f(U.hasTex, hasTex);
          gl.uniform1i(U.tex, 0);
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          if (!drawn) { drawn = true; sea.classList.add('is-drawn'); }
        };
      }
    }

    // the buffer's size: the sea is soft and the slides cover most of it
    let built = { w: 0, h: 0 };
    const size = () => {
      const w = innerWidth, h = innerHeight;
      // a phone's address bar sliding in or out changes the height by a few dozen pixels in the middle of a
      // scroll: keep the buffer then (rebuilding it mid-scroll is a hitch of its own; the browser stretches it)
      if (built.w && Math.abs(w - built.w) < 2 && Math.abs(h - built.h) < 160) return false;
      built = { w, h };
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const scale = lite
        ? Math.min(Math.max(dpr * 0.3, 0.45), 0.6, Math.sqrt(150000 / Math.max(1, w * h)))
        : Math.min(dpr * 0.5, Math.sqrt(380000 / Math.max(1, w * h)));
      sea.width = Math.max(2, Math.round(w * scale)); sea.height = Math.max(2, Math.round(h * scale));
      if (gl) gl.viewport(0, 0, sea.width, sea.height);
      return true;
    };

    // how far down the page we are, and where the landing page ends: measured when the layout changes, not every frame
    const hero = document.getElementById('top');
    let max = 0, heroEnd = 0, vh = innerHeight;
    const measure = () => {
      vh = innerHeight;
      max = Math.max(0, document.documentElement.scrollHeight - vh);
      heroEnd = hero ? hero.getBoundingClientRect().bottom + syncPageScroll() : 0;
    };
    const progress = () => (max > 0 ? Math.min(1, Math.max(0, pageScroll() / max)) : 0);

    const every = lite ? 50 : 33; // ms between sea frames: 20 a second on a phone, 30 elsewhere
    let shown = 0;
    let raf = 0, last = performance.now(), lastSea = 0, drew = false;
    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const target = progress();
      // while the landing page fills the screen the sea is behind its film: it is drawn once and left alone
      const covered = drew && pageScroll() + vh <= heroEnd + 1;
      if (covered) shown = target;
      else {
        shown += (target - shown) * (reduced ? 1 : Math.min(1, dt * 5));
        if (Math.abs(target - shown) < 0.0004) shown = target;
        if (now - lastSea >= every - 4) { drawSea(now, shown); lastSea = now; drew = true; }
      }
      if (!document.hidden && !covered && (!reduced || shown !== target)) raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };

    size();
    measure();
    frame(performance.now());
    const onResize = () => { if (size()) drawSea(performance.now(), shown); measure(); kick(); };
    addEventListener('resize', onResize);
    addEventListener('scroll', kick, { passive: true });
    document.addEventListener('visibilitychange', kick);
    const ro = new ResizeObserver(() => { measure(); kick(); });
    ro.observe(document.body);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
      removeEventListener('resize', onResize); removeEventListener('scroll', kick); document.removeEventListener('visibilitychange', kick);
    };
  }, []);

  return (
    <div className="voyage" aria-hidden="true">
      <canvas ref={seaRef} className="voyage__sea" />
    </div>
  );
}
