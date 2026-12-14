'use client';

import { useEffect, useMemo, useRef } from 'react';
import { usePinned } from './usePinned';

// Journey as one line on a chart: time runs to the right, and the work moves from biology (bottom) to AI (top).
// The line draws itself through the five turns as the card is scrolled; the turn at the tip is told beside it.
const TURNS = [
  { when: '2021 – 2023', year: 2022, ai: 0.1, title: 'Cells before code.', body: 'Two years deep in NEET prep: biology, genetics, and how living systems hold together. I didn’t become a doctor, but I learned to read complex systems before I touched a keyboard.' },
  { when: 'Dec 2023', year: 2023.95, ai: 0.42, title: 'The hard pivot.', body: 'I walked off the medical track and into a B.Tech in CS, AI and ML at Presidency University. Same curiosity, sharper tools: code, data and trained models.' },
  { when: 'Hackathons', year: 2024.8, ai: 0.74, title: 'Shipping on a 24-hour clock.', body: '1st at IIHR Chip-to-Crop and Innovate to Incubate, 2nd at SHELeads, a Mini SIH finalist. Tight deadlines turned into Procure AI, TruthSeeker AI and CropSense AI.' },
  { when: 'Freelance', year: 2025.6, ai: 0.6, title: 'Medicine came back, as clients.', body: 'I designed and built production sites for a Bengaluru polyclinic and nuhlth.ai. Knowing how doctors think turned into an engineering edge.' },
  { when: 'Sep – Nov 2026', year: 2026.75, ai: 0.94, title: 'Signal at international scale.', body: 'Predictive analytics, feature pipelines and decision dashboards for the New Zealand Cricket Board. Real stakes, real data, no room for toy models.' },
];

const W = 640;
const H = 440;
const BOX = { l: 64, r: 24, t: 28, b: 52 };
const X0 = 2021;
const X1 = 2027;
const x = (year: number) => BOX.l + ((year - X0) / (X1 - X0)) * (W - BOX.l - BOX.r);
const y = (ai: number) => H - BOX.b - ai * (H - BOX.t - BOX.b);
const PTS = TURNS.map((t) => [x(t.year), y(t.ai)] as const);

/** A smooth line through the points (Catmull-Rom as cubic Béziers), up to point `upto`. */
function curve(upto = PTS.length - 1) {
  let d = `M${PTS[0][0]} ${PTS[0][1]}`;
  for (let i = 0; i < upto; i++) {
    const p0 = PTS[i - 1] ?? PTS[i];
    const p1 = PTS[i];
    const p2 = PTS[i + 1];
    const p3 = PTS[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`;
  }
  return d;
}

export default function Journey() {
  const ink = useRef<SVGPathElement>(null);
  const tip = useRef<SVGGElement>(null);
  const marks = useRef<{ lens: number[]; total: number } | null>(null);
  const full = useMemo(() => curve(), []);
  const n = TURNS.length;
  const lastP = useRef(0);

  const draw = (p: number) => {
    const path = ink.current;
    const m = marks.current;
    if (!path || !m) return;
    const k = Math.min(n - 2, Math.floor(p));
    const len = m.lens[k] + (m.lens[k + 1] - m.lens[k]) * (p - k);
    path.style.strokeDashoffset = String(m.total - len);
    const at = path.getPointAtLength(len);
    tip.current?.setAttribute('transform', `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)})`);
  };

  const { outer, active, height, room, jump } = usePinned(n, (p) => {
    lastP.current = p;
    draw(p);
  });
  // where each turn sits along the line, so scroll between turns draws exactly the stretch between them
  useEffect(() => {
    const path = ink.current!;
    const total = path.getTotalLength();
    const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const lens = TURNS.map((_, i) => {
      if (!i) return 0;
      probe.setAttribute('d', curve(i));
      return probe.getTotalLength();
    });
    path.style.strokeDasharray = String(total);
    marks.current = { lens, total };
    draw(lastP.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const t = TURNS[active];

  return (
    <div className="jy" ref={outer} style={{ height: room }}>
      <div className="jy__stage" style={{ height: height || undefined }}>
        <header className="jy__head">
          <p className="jy__kicker">Journey</p>
          <h2 id="journey-h">Five turns. <em>Nothing wasted.</em></h2>
        </header>

        <figure className="jy__plot">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="A line rising from biology in 2021 to AI in 2026, through five turns">
            {[0.25, 0.5, 0.75].map((v) => <line key={v} className="jy__grid" x1={BOX.l} x2={W - BOX.r} y1={y(v)} y2={y(v)} />)}
            {[2021, 2022, 2023, 2024, 2025, 2026, 2027].map((yr) => (
              <g key={yr}>
                <line className="jy__tick" x1={x(yr)} x2={x(yr)} y1={H - BOX.b} y2={H - BOX.b + 6} />
                <text className="jy__year" x={x(yr)} y={H - BOX.b + 24} textAnchor="middle">{yr}</text>
              </g>
            ))}
            <line className="jy__axis" x1={BOX.l} x2={W - BOX.r} y1={H - BOX.b} y2={H - BOX.b} />
            <line className="jy__axis" x1={BOX.l} x2={BOX.l} y1={BOX.t} y2={H - BOX.b} />
            <text className="jy__ylab" x={BOX.l - 12} y={y(1) + 4} textAnchor="end">AI</text>
            <text className="jy__ylab" x={BOX.l - 12} y={y(0) + 4} textAnchor="end">Bio</text>

            <path className="jy__ghost" d={full} />
            <path ref={ink} className="jy__ink" d={full} />

            {PTS.map(([px, py], i) => (
              <g key={i} className="jy__pt" data-state={i < active ? 'past' : i === active ? 'now' : 'next'} transform={`translate(${px} ${py})`}>
                <circle className="jy__halo" r="16" />
                <circle className="jy__dot" r="6" />
                <text y={i === 3 ? 26 : -16} textAnchor="middle">{String(i + 1).padStart(2, '0')}</text>
              </g>
            ))}
            <g ref={tip} className="jy__tip"><circle r="4" /></g>
          </svg>
        </figure>

        <div className="jy__text" aria-live="polite">
          <p className="jy__when"><b>{String(active + 1).padStart(2, '0')}</b><span>{t.when}</span></p>
          <h3 key={`h${active}`}>{t.title}</h3>
          <p key={`b${active}`} className="jy__body">{t.body}</p>
        </div>

        <nav className="jy__steps" aria-label="The five turns">
          {TURNS.map((s, i) => (
            <button key={s.when} type="button" aria-current={i === active ? 'step' : undefined} onClick={() => jump(i)}>
              <span>{String(i + 1).padStart(2, '0')}</span>{s.when}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
