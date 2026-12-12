'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

// The threshold. A painted door, ajar, light spilling through. The visitor knocks (click, tap, Enter or
// Space): the door shudders twice, then the view pushes through the gap of light into the dusk painting.
// It opens on its own after a few seconds, shows once per visit (sessionStorage), and under reduced
// motion simply fades. While it is shown the page behind it is inert, so the keyboard stays on the door.
// Before hydration a head script hides it for returning visitors (html.entered), so there is no flash.

type Phase = 'closed' | 'knock' | 'open' | 'gone';
const AUTO_MS = 6500;

export default function Door() {
  const [phase, setPhase] = useState<Phase>('closed');
  const button = useRef<HTMLButtonElement>(null);
  const timers = useRef<number[]>([]);

  const finish = useCallback(() => {
    setPhase('gone');
    try { sessionStorage.setItem('entered', '1'); } catch {}
    document.documentElement.classList.add('entered');
    document.getElementById('main')?.removeAttribute('inert');
    document.querySelector('.nav')?.removeAttribute('inert');
    dispatchEvent(new Event('door-opened'));
  }, []);

  const knock = useCallback(() => {
    setPhase((p) => {
      if (p !== 'closed') return p;
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      timers.current.push(window.setTimeout(() => setPhase('open'), reduce ? 0 : 950));
      timers.current.push(window.setTimeout(finish, reduce ? 450 : 2600));
      return 'knock';
    });
  }, [finish]);

  useEffect(() => {
    let entered = false;
    try { entered = sessionStorage.getItem('entered') === '1'; } catch {}
    if (entered || document.documentElement.classList.contains('entered')) { setPhase('gone'); return; }
    document.getElementById('main')?.setAttribute('inert', '');
    document.querySelector('.nav')?.setAttribute('inert', '');
    button.current?.focus({ preventScroll: true });
    timers.current.push(window.setTimeout(knock, AUTO_MS));
    const all = timers.current;
    return () => { all.forEach(clearTimeout); };
  }, [knock]);

  if (phase === 'gone') return null;

  return (
    <div className={`door door--${phase}`} role="dialog" aria-modal="true" aria-labelledby="door-name">
      <img className="door__art" src="/art/door.webp" srcSet="/art/door-m.webp 1200w, /art/door.webp 2400w" sizes="100vw" alt="" width={2400} height={1350} fetchPriority="high" />
      <div className="door__light" aria-hidden="true" />
      <div className="door__words">
        <p className="door__kicker">the portfolio of</p>
        <p className="door__name" id="door-name">Sahl Anser</p>
        <button ref={button} type="button" className="door__knock" onClick={knock}>
          <span className="door__ring" aria-hidden="true" />
          Knock to enter
        </button>
        <p className="door__hint">or wait a moment, it opens on its own</p>
      </div>
    </div>
  );
}
