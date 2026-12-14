'use client';

import { useEffect, useRef, useState } from 'react';

// The hero's film: a calm sunset at sea with a ship on the horizon (Pexels clip 12944865, free to use).
// Muted, looping, inline. It waits for the door to open before it plays, pauses off screen, has a pause
// button, and stays on its first frame under reduced motion.
export default function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const userPaused = useRef(false);

  useEffect(() => {
    const v = ref.current!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) { userPaused.current = true; setPaused(true); return; }
    let inView = true;
    const sync = () => {
      const open = document.documentElement.classList.contains('is-in');
      if (open && inView && !userPaused.current && !document.hidden) v.play().catch(() => {});
      else v.pause();
    };
    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); });
    io.observe(v);
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('visibilitychange', sync);
    sync();
    return () => { io.disconnect(); mo.disconnect(); document.removeEventListener('visibilitychange', sync); };
  }, []);

  const toggle = () => {
    const v = ref.current!;
    userPaused.current = !userPaused.current;
    setPaused(userPaused.current);
    if (userPaused.current) v.pause(); else v.play().catch(() => {});
  };

  return (
    <>
      <video ref={ref} className={`hero__video${paused ? ' is-still' : ''}`} src="/video/sunset-ship.mp4" poster="/video/sunset-ship-poster.webp" muted loop playsInline preload="auto" aria-hidden="true" tabIndex={-1} />
      <button type="button" className="hero__pause" onClick={toggle} aria-pressed={paused} aria-label={paused ? 'Play the background film' : 'Pause the background film'}>
        {paused
          ? <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M5 3.5v9l7-4.5z" fill="currentColor" /></svg>
          : <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M5 3.5v9M11 3.5v9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>}
      </button>
    </>
  );
}
