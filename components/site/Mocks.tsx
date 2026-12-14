// The pictures inside the AI project cards: each project's own screen, drawn in HTML at its real size and
// cut by the panel's edge. Names in them are the project's own; rows are examples of what each app works on.

export function ProcureMock() {
  const rows = [
    { name: 'Vendor 03', price: '₹41,200', rating: '4.8', days: '3 days', score: 92, pick: true },
    { name: 'Vendor 11', price: '₹38,900', rating: '4.3', days: '6 days', score: 81 },
    { name: 'Vendor 07', price: '₹44,750', rating: '4.6', days: '2 days', score: 78 },
    { name: 'Vendor 02', price: '₹36,400', rating: '3.9', days: '9 days', score: 64 },
  ];
  return (
    <div className="mk mk-procure" role="img" aria-label="Procure AI ranking four vendors by price, rating and delivery time, with the top one marked as the recommended pick">
      <div className="mk__bar"><span className="mk__dot" /><b>Procure AI</b><span className="mk__sp" /><span className="mk__chip">Office chairs, 40 units</span></div>
      <div className="mk-procure__head"><span>Vendor</span><span>Price</span><span>Rating</span><span>Delivery</span><span>Score</span></div>
      {rows.map((r) => (
        <div key={r.name} className={`mk-procure__row${r.pick ? ' is-pick' : ''}`}>
          <span>{r.name}{r.pick && <em>Pick</em>}</span><span>{r.price}</span><span>★ {r.rating}</span><span>{r.days}</span>
          <span className="mk-bar"><i style={{ width: `${r.score}%` }} /><b>{r.score}</b></span>
        </div>
      ))}
      <div className="mk-procure__note"><span className="mk__spark" aria-hidden="true">✦</span>GPT-4o-mini: Vendor 03 costs 6% more than the cheapest but delivers in 3 days and rates 4.8.</div>
    </div>
  );
}

export function TruthMock() {
  return (
    <div className="mk mk-truth" role="img" aria-label="TruthSeeker AI checking a claim against Wikipedia, a news source and web search, and marking it not supported">
      <div className="mk__bar"><span className="mk__dot" /><b>TruthSeeker AI</b></div>
      <div className="mk-truth__claim"><span className="mk__label">Claim</span>The Great Wall of China is visible from the Moon with the naked eye.</div>
      <div className="mk-truth__verdict"><span className="mk-truth__badge">Not supported</span><span>3 of 3 sources disagree</span></div>
      <ul className="mk-truth__list">
        <li><span className="mk-src mk-src--w">W</span><div><b>Wikipedia</b><span>Astronauts report it cannot be seen from the Moon.</span></div></li>
        <li><span className="mk-src mk-src--n">N</span><div><b>News archive</b><span>Space agency: “not visible to the naked eye from orbit.”</span></div></li>
        <li><span className="mk-src mk-src--s">S</span><div><b>Web search</b><span>12 results, most marked as a myth.</span></div></li>
      </ul>
    </div>
  );
}

export function CropMock() {
  const fruit = [
    { x: 14, y: 22, s: 18, c: 'ripe', p: '0.94' }, { x: 44, y: 14, s: 15, c: 'turning', p: '0.88' },
    { x: 70, y: 30, s: 17, c: 'ripe', p: '0.91' }, { x: 28, y: 56, s: 14, c: 'unripe', p: '0.86' },
    { x: 58, y: 60, s: 16, c: 'ripe', p: '0.95' },
  ];
  return (
    <div className="mk mk-crop" role="img" aria-label="CropSense AI detecting fruit in a field photo with boxes and ripeness labels, beside a yield estimate">
      <div className="mk__bar"><span className="mk__dot" /><b>CropSense AI</b><span className="mk__sp" /><span className="mk__chip">YOLOv8</span></div>
      <div className="mk-crop__view">
        {fruit.map((f, i) => (
          <span key={i} className={`mk-crop__fruit is-${f.c}`} style={{ left: `${f.x}%`, top: `${f.y}%`, width: `${f.s}%` }}>
            <i>{f.c} {f.p}</i>
          </span>
        ))}
      </div>
      <div className="mk-crop__stats"><div><span className="mk__label">Yield</span><b>1.8 t / acre</b></div><div><span className="mk__label">Ripe</span><b>3 of 5</b></div><div><span className="mk__label">Soil</span><b>Moist</b></div></div>
    </div>
  );
}

export function LogMock() {
  const pts = [22, 24, 21, 26, 23, 25, 22, 27, 24, 23, 26, 24, 88, 30, 25, 23, 26, 22, 24, 25];
  const d = pts.map((v, i) => `${i === 0 ? 'M' : 'L'}${(i / (pts.length - 1)) * 300},${100 - v}`).join(' ');
  return (
    <div className="mk mk-log" role="img" aria-label="A log anomaly detector plotting error rates over time, with one spike flagged as an anomaly">
      <div className="mk__bar"><span className="mk__dot" /><b>log-anomaly</b><span className="mk__sp" /><span className="mk__chip">In progress</span></div>
      <svg className="mk-log__chart" viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true">
        <path d={d} fill="none" stroke="currentColor" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
        <circle cx={(12 / 19) * 300} cy={12} r="4" className="mk-log__hit" />
      </svg>
      <div className="mk-log__lines">
        <code>12:04:49 INFO  api  GET /orders 200 44ms</code>
        <code>12:04:50 INFO  auth token refreshed user=7f3c</code>
        <code>12:04:51 INFO  api  GET /orders 200 41ms</code>
        <code className="is-hit">12:04:52 ERROR db   pool timeout ×312  score 0.97</code>
        <code>12:04:53 INFO  api  GET /orders 200 39ms</code>
        <code>12:04:54 WARN  db   slow query 380ms orders_by_day</code>
      </div>
    </div>
  );
}

export function FederatedMock() {
  return (
    <div className="mk mk-fed" role="img" aria-label="Three hospitals each training on their own data and sending only model weights to a shared model in the middle">
      <svg viewBox="0 0 320 220" aria-hidden="true">
        <g className="mk-fed__links">
          <path id="fl1" d="M60 46 C 110 60, 130 90, 160 110" />
          <path id="fl2" d="M260 46 C 210 60, 190 90, 160 110" />
          <path id="fl3" d="M160 196 L 160 132" />
        </g>
        <g className="mk-fed__pulses">
          <circle r="3.5"><animateMotion dur="3.2s" repeatCount="indefinite"><mpath href="#fl1" /></animateMotion></circle>
          <circle r="3.5"><animateMotion dur="3.2s" begin="1.06s" repeatCount="indefinite"><mpath href="#fl2" /></animateMotion></circle>
          <circle r="3.5"><animateMotion dur="3.2s" begin="2.13s" repeatCount="indefinite"><mpath href="#fl3" /></animateMotion></circle>
        </g>
        <g className="mk-fed__hub"><circle cx="160" cy="112" r="22" /><path d="M150 112h20M160 102v20M153 105l14 14M167 105l-14 14" /></g>
        <g className="mk-fed__site"><rect x="22" y="22" width="76" height="40" rx="9" /><text x="60" y="47">Site A</text></g>
        <g className="mk-fed__site"><rect x="222" y="22" width="76" height="40" rx="9" /><text x="260" y="47">Site B</text></g>
        <g className="mk-fed__site"><rect x="122" y="170" width="76" height="40" rx="9" /><text x="160" y="195">Site C</text></g>
      </svg>
      <div className="mk-fed__legend"><span><i className="mk-fed__k mk-fed__k--w" />weights move</span><span><i className="mk-fed__k mk-fed__k--d" />patient data stays</span></div>
    </div>
  );
}
