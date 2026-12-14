'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';

// The first screen: a cabin door with "Sahl's space" written across its seam. A boarding count runs to
// 100, then the visitor steps in (the button, Enter, Space, a scroll or a swipe) and the two panels slide
// apart, splitting the words, onto the sky behind. Shown once per visit (sessionStorage); a head script in
// the layout hides it before the first paint for a returning visitor. Reduced motion: no slide, a fade.
// While it is up, the page behind is inert and does not scroll.

const KEY = 'sahl-door';

function Words() {
  return (
    <span className="door__words">
      <span className="door__kicker">Pier 27, boarding now</span>
      <span className="door__title">Sahl&apos;s space</span>
    </span>
  );
}

function Panel({ side }: { side: 'l' | 'r' }) {
  return (
    <div className={`door__panel door__panel--${side}`}>
      <div className="door__face"><Words /></div>
      <span className="door__window" aria-hidden="true"><i /></span>
      <span className="door__rivets" aria-hidden="true" />
    </div>
  );
}

export default function Door() {
  const reduce = useReducedMotion();
  const [state, setState] = useState<'shut' | 'opening' | 'gone'>('shut');
  const count = useMotionValue(0);
  const shown = useTransform(count, (v) => `${Math.round(v)}%`);
  const [ready, setReady] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);

  // already through the door this visit
  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem(KEY) === '1'; } catch {}
    if (seen) { setState('gone'); document.documentElement.classList.add('is-in'); return; }
    document.documentElement.classList.add('door-up');
    document.getElementById('main')?.setAttribute('inert', '');
    const c = animate(count, 100, { duration: reduce ? 0 : 1.6, ease: [0.4, 0, 0.2, 1], onComplete: () => setReady(true) });
    btn.current?.focus({ preventScroll: true });
    return () => c.stop();
  }, [count, reduce]);

  const open = useCallback(() => {
    if (state !== 'shut') return;
    try { sessionStorage.setItem(KEY, '1'); } catch {}
    setState('opening');
    document.documentElement.classList.remove('door-up');
    document.documentElement.classList.add('is-in');
    document.getElementById('main')?.removeAttribute('inert');
  }, [state]);

  // a scroll, a swipe or a key also opens it
  useEffect(() => {
    if (state !== 'shut') return;
    const onKey = (e: KeyboardEvent) => { if (['Enter', ' ', 'ArrowDown', 'PageDown', 'Escape'].includes(e.key)) { e.preventDefault(); open(); } };
    const onWheel = (e: WheelEvent) => { if (e.deltaY > 8) open(); };
    let y0 = 0;
    const onStart = (e: TouchEvent) => { y0 = e.touches[0].clientY; };
    const onMove = (e: TouchEvent) => { if (y0 - e.touches[0].clientY > 40) open(); };
    addEventListener('keydown', onKey);
    addEventListener('wheel', onWheel, { passive: true });
    addEventListener('touchstart', onStart, { passive: true });
    addEventListener('touchmove', onMove, { passive: true });
    return () => { removeEventListener('keydown', onKey); removeEventListener('wheel', onWheel); removeEventListener('touchstart', onStart); removeEventListener('touchmove', onMove); };
  }, [state, open]);

  if (state === 'gone') return null;

  const opening = state === 'opening';
  const slide = { duration: reduce ? 0 : 1.15, ease: [0.76, 0, 0.24, 1] as const };

  return (
    <motion.div
      className="door"
      role="dialog"
      aria-modal="true"
      aria-label="Sahl's space"
      data-live={opening ? '' : undefined}
      animate={opening ? { opacity: reduce ? 0 : 1 } : { opacity: 1 }}
      transition={{ duration: reduce ? 0.3 : 0 }}
      onAnimationComplete={() => { if (opening && reduce) setState('gone'); }}
    >
      <motion.div className="door__half door__half--l" initial={false} animate={{ x: opening ? '-102%' : '0%' }} transition={slide}
        onAnimationComplete={() => { if (opening && !reduce) setState('gone'); }}>
        <Panel side="l" />
      </motion.div>
      <motion.div className="door__half door__half--r" initial={false} animate={{ x: opening ? '102%' : '0%' }} transition={slide}>
        <Panel side="r" />
      </motion.div>

      <motion.div className="door__ui" animate={{ opacity: opening ? 0 : 1, y: opening ? 12 : 0 }} transition={{ duration: 0.25 }}>
        <p className="door__count"><span>Boarding</span><motion.b>{shown}</motion.b></p>
        <motion.button
          ref={btn}
          type="button"
          className="door__enter"
          onClick={open}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0, scale: ready && !reduce ? [1, 1.05, 1] : 1 }}
          transition={{ opacity: { delay: 0.4 }, y: { delay: 0.4 }, scale: { duration: 1.8, repeat: ready ? Infinity : 0, ease: 'easeInOut' } }}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.96 }}
        >
          Step inside
        </motion.button>
        <p className="door__hint">or scroll, or press Enter</p>
      </motion.div>
    </motion.div>
  );
}
