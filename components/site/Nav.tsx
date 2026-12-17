'use client';

import { useEffect, useRef, useState } from 'react';
import { EMAIL } from './content';
import { pageScroll, syncPageScroll } from './pageScroll';

const LINKS = [
  { href: '#work', label: 'Work' },
  { href: '#projects', label: 'Projects' },
  { href: '#journey', label: 'Journey' },
  { href: '#approach', label: 'Approach' },
];

// The top bar: the name on the left, a small route meter in the middle that fills as the page is read
// (biology to AI, the same voyage the ship is on), the links and the email button on the right.
export default function Nav() {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const meter = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let raf = 0;
    // how far the page can scroll: measured when the layout changes, not read (a forced layout) on every frame
    let max = 0;
    const measure = () => { max = document.documentElement.scrollHeight - innerHeight; syncPageScroll(); };
    // the meter is hidden on small screens (see .route in globals.css): nothing to draw there
    const small = matchMedia('(max-width: 999px)');
    const on = () => {
      raf = 0;
      const y = pageScroll();
      setSolid(y > 24);
      if (!small.matches) meter.current?.style.setProperty('--p', String(max > 0 ? Math.min(1, y / max) : 0));
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(on); };
    const resized = () => { measure(); ask(); };
    const ro = new ResizeObserver(resized);
    ro.observe(document.body);
    measure();
    on();
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', resized);
    return () => { ro.disconnect(); removeEventListener('scroll', ask); removeEventListener('resize', resized); cancelAnimationFrame(raf); };
  }, []);

  return (
    <header className={`bar${solid ? ' is-solid' : ''}${open ? ' is-open' : ''}`}>
      <a className="skip" href="#main">Skip to content</a>
      <div className="bar__in">
        <a className="bar__name" href="#top" onClick={() => setOpen(false)}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M3 14h18l-2.6 4.2a2 2 0 0 1-1.7.8H7.3a2 2 0 0 1-1.7-.8L3 14Zm4-1V9h6v4H7Zm7 0V6h2v7h-2ZM10 8V4h1.5v4H10Z" fill="currentColor" /><path d="M2 21c2 0 2-1 4-1s2 1 4 1 2-1 4-1 2 1 4 1 2-1 4-1" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
          Sahl Anser
        </a>
        <span className="route" ref={meter} aria-hidden="true">
          <b>BIO</b><span className="route__line"><i /></span><b>AI</b>
        </span>
        <nav className="bar__links" aria-label="Sections">
          {LINKS.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
          <a className="bar__cta" href={EMAIL}>Email me</a>
        </nav>
        <button type="button" className="bar__menu" aria-expanded={open} aria-controls="bar-sheet" aria-label="Menu" onClick={() => setOpen((o) => !o)}>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d={open ? 'M4 4l10 10M14 4 4 14' : 'M2 6h14M2 12h14'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
        </button>
      </div>
      <nav id="bar-sheet" className="bar__sheet" aria-label="Sections" hidden={!open}>
        {LINKS.map((l) => <a key={l.href} href={l.href} onClick={() => setOpen(false)}>{l.label}</a>)}
        <a href="#tools" onClick={() => setOpen(false)}>Tools</a>
        <a className="bar__cta" href={EMAIL}>Email me</a>
      </nav>
    </header>
  );
}
