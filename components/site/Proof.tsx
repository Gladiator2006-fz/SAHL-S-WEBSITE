'use client';

import { useEffect, useRef } from 'react';
import { animate, useReducedMotion } from 'framer-motion';

const ITEMS = [
  { n: 2, suffix: '×', label: 'National 1st place' },
  { text: 'NZ', label: 'Cricket Board ML' },
  { n: 2, label: 'Live client sites' },
  { n: 5, label: 'AI builds' },
];

// The proof under the landing headline. Once the door opens, each number counts up from zero.
export default function Proof() {
  const reduce = useReducedMotion();
  const nums = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    if (reduce) return;
    const html = document.documentElement;
    const stops: (() => void)[] = [];
    let ran = false;
    const run = () => {
      if (ran || !html.classList.contains('is-in')) return;
      ran = true;
      ITEMS.forEach((it, i) => {
        const el = nums.current[i];
        if (!el || it.n === undefined) return;
        el.textContent = `0${it.suffix ?? ''}`;
        const c = animate(0, it.n, { duration: 1.4, delay: 1.5 + i * 0.12, ease: [0.16, 1, 0.3, 1],
          onUpdate: (v) => { el.textContent = `${Math.round(v)}${it.suffix ?? ''}`; } });
        stops.push(() => c.stop());
      });
    };
    run();
    const mo = new MutationObserver(run);
    mo.observe(html, { attributes: true, attributeFilter: ['class'] });
    return () => { mo.disconnect(); stops.forEach((s) => s()); };
  }, [reduce]);

  return (
    <ul className="proof" aria-label="Proof">
      {ITEMS.map((it, i) => (
        <li key={it.label}>
          <b ref={(el) => { nums.current[i] = el; }}>{it.text ?? `${it.n}${it.suffix ?? ''}`}</b>
          <span>{it.label}</span>
        </li>
      ))}
    </ul>
  );
}
