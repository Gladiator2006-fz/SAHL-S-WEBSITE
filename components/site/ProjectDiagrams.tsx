'use client';

import { animate, motion, useMotionValue, useReducedMotion } from 'framer-motion';
import type { MotionValue } from 'framer-motion';
import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import type { Build } from './content';
import { isScrolling, onScrolling } from './pageScroll';

// One drawing per project: how it works, in the order it happens. Each plays in as its project reaches the
// middle of the screen, then keeps moving. Drawn from the project's own description; the unfinished ones are
// labelled as plans. All share a 400 × 320 canvas and take their colour from --dc on the panel.

const W = '0 0 400 320';
const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Runs forever, except while a phone is scrolling: then it holds still and picks up from the same spot, so a scroll
 * frame has nothing of this to redraw. Each track is a motion value and the frames it loops through; `timing` is the
 * shared duration and ease. The tracks and timing are read once, so pass constants (motion values are stable).
 */
type Track = [MotionValue<number>, number[]];
function useLoop(still: boolean | null, tracks: Track[], timing: { duration: number; ease: 'linear' | 'easeOut' | 'easeInOut' }) {
  const spec = useRef({ tracks, timing });
  useEffect(() => {
    if (still) return;
    const runs = spec.current.tracks.map(([value, frames]) => animate(value, frames, { ...spec.current.timing, repeat: Infinity }));
    const hold = (moving: boolean) => runs.forEach((run) => (moving ? run.pause() : run.play()));
    if (isScrolling()) hold(true);
    const stop = onScrolling(hold);
    return () => {
      stop();
      runs.forEach((run) => run.stop());
    };
  }, [still]);
}

/** Rises in after `at` seconds. */
function In({ at = 0, children }: { at?: number; children: ReactNode }) {
  const still = useReducedMotion();
  return (
    <motion.g initial={still ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: at, duration: 0.5, ease: EASE }}>
      {children}
    </motion.g>
  );
}

/** Springs in from its own centre. */
function Pop({ at = 0, children }: { at?: number; children: ReactNode }) {
  const still = useReducedMotion();
  return (
    <motion.g
      initial={still ? false : { opacity: 0, scale: 0.4 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: at, type: 'spring', stiffness: 320, damping: 18 }}
      style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
    >
      {children}
    </motion.g>
  );
}

/** A connector that draws itself, then carries dots along it. `back` sends them the other way. */
function Wire({ d, at = 0, every = 2.2, back = false }: { d: string; at?: number; every?: number; back?: boolean }) {
  const still = useReducedMotion();
  return (
    <g>
      <motion.path className="dg__wire" d={d} initial={still ? false : { pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ delay: at, duration: 0.55, ease: 'easeOut' }} />
      {!still && (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: at + 0.55 }}>
          {[0, 0.5].map((offset) => (
            <circle key={offset} className="dg__dot" r="3.6">
              <animateMotion dur={`${every}s`} begin={`-${offset * every}s`} repeatCount="indefinite" path={d} {...(back ? { keyPoints: '1;0', keyTimes: '0;1', calcMode: 'linear' } : {})} />
            </circle>
          ))}
        </motion.g>
      )}
    </g>
  );
}

// ---------------------------------------------------------------- log lines → model → spike → root cause
function LogDiagram() {
  const still = useReducedMotion();
  const widths = [86, 62, 94, 70];
  const scroll = useMotionValue(0);
  const spin = useMotionValue(0);
  const alarmR = useMotionValue(8);
  const alarmO = useMotionValue(0.9);
  useLoop(still, [[scroll, [0, -72]]], { duration: 3, ease: 'linear' });
  useLoop(still, [[spin, [0, 360]]], { duration: 14, ease: 'linear' });
  useLoop(still, [[alarmR, [8, 20]], [alarmO, [0.9, 0]]], { duration: 1.5, ease: 'easeOut' });
  return (
    <>
      <In at={0.05}>
        <text className="dg__m" x="18" y="34">Server logs</text>
        <rect className="dg__box" x="16" y="44" width="118" height="150" rx="14" />
      </In>
      <clipPath id="dg-logs"><rect x="18" y="50" width="114" height="138" /></clipPath>
      <g clipPath="url(#dg-logs)">
        <motion.g style={still ? undefined : { y: scroll }}>
          {Array.from({ length: 12 }, (_, i) => (
            <rect key={i} className={i % 4 === 2 ? 'dg__hot' : 'dg__bar'} x="28" y={58 + i * 18} width={widths[i % 4]} height="8" rx="4" />
          ))}
        </motion.g>
      </g>

      <Wire d="M134 119 H168" at={0.35} every={1.4} />

      <Pop at={0.55}>
        <motion.circle className="dg__ring" cx="200" cy="119" r="40" style={{ rotate: still ? 0 : spin, transformBox: 'fill-box', transformOrigin: '50% 50%' }} />
        <circle className="dg__fill" cx="200" cy="119" r="30" />
        <path className="dg__glyph" d="M182 119h8l5-13 9 26 6-18 3 5h6" />
        <text className="dg__m" x="200" y="178" textAnchor="middle">Model</text>
      </Pop>

      <Wire d="M232 119 H254" at={0.75} every={1.4} />

      <In at={0.9}>
        <text className="dg__m" x="256" y="34">Error rate</text>
        <rect className="dg__box" x="254" y="44" width="130" height="150" rx="14" />
      </In>
      <motion.path className="dg__line" d="M266 162 L280 156 L292 164 L304 154 L312 160 L322 78 L332 154 L344 158 L356 150 L374 158" initial={still ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 1.1, duration: 1.1, ease: 'easeInOut' }} />
      <Pop at={1.75}>
        <motion.circle className="dg__alarm" cx="322" cy="78" r={still ? 10 : alarmR} style={still ? undefined : { opacity: alarmO }} />
        <circle className="dg__hotdot" cx="322" cy="78" r="6" />
        <text className="dg__hottext" x="322" y="62" textAnchor="middle">spike</text>
      </Pop>

      <Wire d="M319 194 V246 Q319 260 305 260 H272" at={2} every={1.8} />

      <Pop at={2.35}>
        <rect className="dg__soft" x="90" y="232" width="182" height="58" rx="16" />
        <text className="dg__m" x="181" y="255" textAnchor="middle">Root cause</text>
        <text className="dg__b" x="181" y="276" textAnchor="middle">db pool timeout</text>
      </Pop>
    </>
  );
}

// ---------------------------------------------------------------- vendors race → a pick → noted on chain
function ProcureDiagram() {
  const still = useReducedMotion();
  const vendors = [
    { x: 24, name: 'Vendor A', bars: [0.55, 0.6, 0.45] },
    { x: 150, name: 'Vendor B', bars: [0.82, 0.94, 0.88], pick: true },
    { x: 276, name: 'Vendor C', bars: [0.7, 0.4, 0.62] },
  ];
  return (
    <>
      {vendors.map((v, i) => (
        <In key={v.name} at={i * 0.12}>
          <rect className={v.pick ? 'dg__box dg__box--on' : 'dg__box'} x={v.x} y="24" width="100" height="130" rx="14" />
          <text className="dg__b" x={v.x + 50} y="47" textAnchor="middle">{v.name}</text>
          {v.bars.map((h, k) => (
            <g key={k}>
              <motion.rect
                className={v.pick ? 'dg__fill' : 'dg__bar'}
                x={v.x + 17 + k * 24} width="18" rx="5"
                initial={still ? false : { height: 0, y: 128 }}
                animate={{ height: h * 62, y: 128 - h * 62 }}
                transition={{ delay: 0.4 + i * 0.12 + k * 0.1, duration: 0.8, ease: EASE }}
              />
              <text className="dg__m" x={v.x + 26 + k * 24} y="145" textAnchor="middle">{['₹', '★', 'd'][k]}</text>
            </g>
          ))}
        </In>
      ))}
      <Pop at={1.5}>
        <rect className="dg__fill" x="172" y="9" width="56" height="24" rx="12" />
        <text className="dg__w" x="200" y="26" textAnchor="middle">Pick</text>
      </Pop>

      <Wire d="M200 154 V180" at={1.65} every={1.2} />
      <Pop at={1.85}>
        <rect className="dg__soft" x="88" y="182" width="224" height="36" rx="18" />
        <text className="dg__b" x="200" y="205" textAnchor="middle">✦ Best overall: B</text>
      </Pop>
      <Wire d="M200 218 V236 Q200 244 208 244 H272 Q280 244 280 250" at={2.05} every={1.6} />

      {[92, 172, 252].map((x, i) => (
        <motion.g key={x} initial={still ? false : { opacity: 0, y: i === 2 ? -30 : 0 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i === 2 ? 2.6 : 1.9 + i * 0.12, type: 'spring', stiffness: 260, damping: 14 }}>
          <rect className={i === 2 ? 'dg__fill' : 'dg__box'} x={x} y="250" width="56" height="42" rx="10" />
          {i === 2 ? <path className="dg__glyph" d={`M${x + 18} 271l7 7 13-14`} /> : <path className="dg__wire" d={`M${x + 14} 265h28M${x + 14} 277h18`} />}
        </motion.g>
      ))}
      <path className="dg__wire" d="M148 271 H172 M228 271 H252" />
      <In at={2.4}><text className="dg__m" x="200" y="312" textAnchor="middle">Settled on Algorand</text></In>
    </>
  );
}

// ---------------------------------------------------------------- a claim → three sources → verdict with evidence
function TruthDiagram() {
  const sources = [
    { x: 70, name: 'Search', icon: <><circle className="dg__glyph" cx="67" cy="147" r="10" /><path className="dg__glyph" d="M75 155l9 9" /></> },
    { x: 200, name: 'Wikipedia', icon: <text className="dg__big" x="200" y="160" textAnchor="middle">W</text> },
    { x: 330, name: 'News', icon: <path className="dg__glyph" d="M317 138h26v24h-26zM323 146h14M323 153h9" /> },
  ];
  return (
    <>
      <Pop at={0}>
        <path className="dg__box dg__box--on" d="M104 12h192a18 18 0 0 1 18 18v22a18 18 0 0 1-18 18h-80l-16 13-6-13h-90a18 18 0 0 1-18-18V30a18 18 0 0 1 18-18z" />
        <text className="dg__b" x="200" y="47" textAnchor="middle">“Is this claim true?”</text>
      </Pop>

      <Wire d="M150 72 C150 100 70 90 70 118" at={0.3} />
      <Wire d="M200 84 V118" at={0.3} />
      <Wire d="M250 72 C250 100 330 90 330 118" at={0.3} />

      {sources.map((s, i) => (
        <Pop key={s.name} at={0.6 + i * 0.14}>
          <circle className="dg__fill" cx={s.x} cy="150" r="30" />
          {s.icon}
          <text className="dg__m" x={s.x} y="200" textAnchor="middle">{s.name}</text>
        </Pop>
      ))}

      <Wire d="M70 208 C70 236 130 226 140 246" at={1.15} />
      <Wire d="M200 208 V246" at={1.15} />
      <Wire d="M330 208 C330 236 270 226 260 246" at={1.15} />

      <Pop at={1.5}>
        <rect className="dg__soft" x="96" y="248" width="208" height="62" rx="16" />
        <text className="dg__b" x="200" y="272" textAnchor="middle">Verdict + evidence</text>
      </Pop>
      {[152, 200, 248].map((x, i) => (
        <Pop key={x} at={1.8 + i * 0.18}>
          <circle className="dg__fill" cx={x} cy="292" r="10" />
          <path className="dg__glyph" d={`M${x - 5} 292l3.5 3.5 6.5-7`} />
        </Pop>
      ))}
    </>
  );
}

// ---------------------------------------------------------------- field photo scanned → fruit boxed → yield
function CropDiagram() {
  const still = useReducedMotion();
  const scanY = useMotionValue(22);
  useLoop(still, [[scanY, [22, 224, 22]]], { duration: 3.6, ease: 'easeInOut' });
  const fruit = [
    { x: 62, y: 70, r: 17, c: '#e8402a', label: 'ripe' },
    { x: 178, y: 62, r: 15, c: '#f39a1f', label: 'turning' },
    { x: 126, y: 130, r: 19, c: '#e8402a', label: 'ripe' },
    { x: 214, y: 160, r: 14, c: '#a7d455', label: 'unripe' },
    { x: 66, y: 184, r: 16, c: '#e8402a', label: 'ripe' },
  ];
  return (
    <>
      <In at={0}>
        <rect x="16" y="18" width="244" height="214" rx="18" fill="#3f7a31" />
        <path d="M16 96 Q90 70 150 92 T260 84 M16 158 Q80 136 150 156 T260 148" fill="none" stroke="#69a544" strokeWidth="14" opacity=".65" />
      </In>
      {fruit.map((f, i) => (
        <g key={i}>
          <In at={0.15 + i * 0.05}><circle cx={f.x} cy={f.y} r={f.r} fill={f.c} /><circle cx={f.x - f.r * 0.3} cy={f.y - f.r * 0.3} r={f.r * 0.22} fill="#fff" opacity=".55" /></In>
          <Pop at={0.8 + i * 0.28}>
            <rect className="dg__detect" x={f.x - f.r - 5} y={f.y - f.r - 5} width={f.r * 2 + 10} height={f.r * 2 + 10} rx="5" />
            <rect x={f.x - f.r - 5} y={f.y - f.r - 22} width={f.label.length * 8 + 10} height="17" rx="4" fill="#fff" />
            <text className="dg__tag" x={f.x - f.r} y={f.y - f.r - 9.5}>{f.label}</text>
          </Pop>
        </g>
      ))}
      {!still && (
        <motion.rect x="18" width="240" height="3" rx="1.5" fill="#fff" style={{ y: scanY, opacity: 0.9 }} />
      )}

      <Pop at={0.5}>
        <rect className="dg__box" x="286" y="24" width="98" height="46" rx="14" />
        <circle cx="307" cy="47" r="9" fill="#ffb21f" />
        <text className="dg__m" x="324" y="52">Weather</text>
      </Pop>
      <Pop at={0.65}>
        <rect className="dg__box" x="286" y="82" width="98" height="46" rx="14" />
        <path d="M307 94c6 8 9 12 9 16a9 9 0 0 1-18 0c0-4 3-8 9-16z" fill="#2f8fe0" />
        <text className="dg__m" x="324" y="110">Soil</text>
      </Pop>
      <Wire d="M335 128 V150" at={0.9} every={1.2} />

      <In at={1.1}><path className="dg__gauge" d="M300 217 A42 42 0 1 1 370 217" /></In>
      <motion.path className="dg__gauge dg__gauge--on" d="M300 217 A42 42 0 1 1 370 217" initial={still ? false : { pathLength: 0 }} animate={{ pathLength: 0.72 }} transition={{ delay: 2.1, duration: 1.2, ease: EASE }} />
      <In at={2.2}><text className="dg__b" x="335" y="200" textAnchor="middle">Yield</text></In>

      <In at={2.4}>
        {[['#e8402a', 'ripe', 40], ['#f39a1f', 'turning', 128], ['#a7d455', 'unripe', 242]].map(([c, label, x]) => (
          <g key={label}>
            <circle cx={x as number} cy="263" r="7" fill={c as string} />
            <text className="dg__m" x={(x as number) + 14} y="268">{label}</text>
          </g>
        ))}
        <text className="dg__m" x="200" y="306" textAnchor="middle">YOLOv8 on field photos</text>
      </In>
    </>
  );
}

// ---------------------------------------------------------------- hospitals keep records; only weights travel
function FederatedDiagram() {
  const still = useReducedMotion();
  const pulseR = useMotionValue(34);
  const pulseO = useMotionValue(0.7);
  useLoop(still, [[pulseR, [34, 56]], [pulseO, [0.7, 0]]], { duration: 2.4, ease: 'easeOut' });
  const sites = [
    { x: 18, y: 22, name: 'Hospital A' },
    { x: 268, y: 22, name: 'Hospital B' },
    { x: 143, y: 214, name: 'Hospital C' },
  ];
  const links = ['M132 80 C160 90 168 104 178 116', 'M268 80 C240 90 232 104 222 116', 'M200 214 V178'];
  return (
    <>
      {links.map((d) => (
        <g key={d}>
          <Wire d={d} at={0.7} every={2.4} />
          <Wire d={d} at={1.9} every={2.4} back />
        </g>
      ))}

      {sites.map((s, i) => (
        <Pop key={s.name} at={i * 0.14}>
          <rect className="dg__box" x={s.x} y={s.y} width="114" height="76" rx="16" />
          <text className="dg__b" x={s.x + 57} y={s.y + 23} textAnchor="middle">{s.name}</text>
          {/* its own little patient graph */}
          <path className="dg__wire" d={`M${s.x + 22} ${s.y + 56}L${s.x + 40} ${s.y + 40}L${s.x + 56} ${s.y + 60}L${s.x + 22} ${s.y + 56}M${s.x + 40} ${s.y + 40}L${s.x + 62} ${s.y + 42}`} />
          {[[22, 56], [40, 40], [56, 60], [62, 42]].map(([dx, dy]) => <circle key={`${dx}-${dy}`} className="dg__fill" cx={s.x + dx} cy={s.y + dy} r="4.5" />)}
          {/* and a lock on it */}
          <rect x={s.x + 80} y={s.y + 46} width="20" height="16" rx="4" fill="#0b1630" />
          <path d={`M${s.x + 84} ${s.y + 46}v-4a6 6 0 0 1 12 0v4`} fill="none" stroke="#0b1630" strokeWidth="2.4" />
        </Pop>
      ))}

      <Pop at={0.5}>
        <motion.circle className="dg__alarm" cx="200" cy="140" r={still ? 36 : pulseR} style={still ? undefined : { opacity: pulseO }} />
        <circle className="dg__fill" cx="200" cy="140" r="38" />
        <text className="dg__w" x="200" y="137" textAnchor="middle">Shared</text>
        <text className="dg__w" x="200" y="154" textAnchor="middle">model</text>
      </Pop>

      <In at={1.2}>
        <text className="dg__m" x="200" y="312" textAnchor="middle">Weights travel. Records stay.</text>
      </In>
    </>
  );
}

type Kind = Build['mock'];

export const DIAGRAMS: Record<Kind, { Draw: () => ReactNode; color: string; soft: string; alt: string }> = {
  log: { Draw: LogDiagram, color: '#ee4d38', soft: '#ffeae6', alt: 'Server logs feed an Isolation Forest model, which flags a spike in the error rate and traces it to a root cause' },
  procure: { Draw: ProcureDiagram, color: '#2f6bff', soft: '#e8efff', alt: 'Vendors compared on price, rating and delivery days; the best overall is picked and the settlement is recorded on Algorand' },
  truth: { Draw: TruthDiagram, color: '#0e9c8a', soft: '#e0f5f1', alt: 'A claim is checked against web search, Wikipedia and news, and returns a verdict with its evidence' },
  crop: { Draw: CropDiagram, color: '#3f9a3a', soft: '#e7f5e3', alt: 'A field photo is scanned, fruit is boxed and graded for ripeness, and weather and soil feed a yield estimate' },
  federated: { Draw: FederatedDiagram, color: '#e58a00', soft: '#fff0d6', alt: 'Planned approach: three hospitals keep their records and send only model weights to a shared model' },
};

export function Diagram({ kind }: { kind: Kind }) {
  const { Draw, alt } = DIAGRAMS[kind];
  const svg = useRef<SVGSVGElement>(null);
  // The dots that travel along the wires are SMIL, which the loops above cannot reach: the svg's own timeline is
  // paused and resumed instead.
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const hold = (moving: boolean) => (moving ? el.pauseAnimations() : el.unpauseAnimations());
    if (isScrolling()) hold(true);
    return onScrolling(hold);
  }, []);
  return (
    <svg ref={svg} className="dg" viewBox={W} role="img" aria-label={alt}>
      <Draw />
    </svg>
  );
}
