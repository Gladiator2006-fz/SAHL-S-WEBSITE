'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * A stage pinned inside its slide's card while the card's own scroll plays through `count` steps.
 * The deck sets the card's scrollTop from the page scroll and fires a window scroll event, so this
 * reads both. `onProgress` gets the continuous position (0 .. count-1) every frame, without a render;
 * the hook only re-renders when the nearest step changes. Outside the deck it pins to the window.
 */
export function usePinned(count: number, onProgress?: (p: number) => void) {
  const outer = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [height, setHeight] = useState(0);
  const cb = useRef(onProgress);
  cb.current = onProgress;

  const scroller = () => outer.current?.closest('.msh-card__scroll') as HTMLElement | null;

  useEffect(() => {
    const el = outer.current!;
    const box = scroller();
    let h = 0;
    let last = -1;
    const size = () => {
      h = box ? box.clientHeight : window.innerHeight;
      setHeight(h);
      read();
    };
    const read = () => {
      if (!h) return;
      const top = box ? box.getBoundingClientRect().top : 0;
      // a short dwell at each end, so the first and last steps hold before moving
      const raw = (top - el.getBoundingClientRect().top) / h - 0.2;
      const p = Math.max(0, Math.min(count - 1, raw));
      cb.current?.(p);
      const near = Math.round(p);
      if (near !== last) {
        last = near;
        setActive(near);
      }
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(box ?? document.documentElement);
    window.addEventListener('scroll', read, { passive: true });
    box?.addEventListener('scroll', read, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener('scroll', read);
      box?.removeEventListener('scroll', read);
    };
  }, [count]);

  /** Move the card (and with it the page) to a step. Call from a click so the deck follows. */
  const jump = useCallback((i: number) => {
    const el = outer.current;
    if (!el) return;
    const box = scroller();
    const h = box ? box.clientHeight : window.innerHeight;
    const offset = el.getBoundingClientRect().top - (box ? box.getBoundingClientRect().top : 0);
    const target = (box ? box.scrollTop : window.scrollY) + offset + (i + 0.2) * h;
    (box ?? window).scrollTo({ top: target, behavior: 'smooth' });
  }, []);

  // the scroll room: one screen per step after the first, plus the two dwells
  const room = height ? height * (count + 0.4) : undefined;
  return { outer, active, height, room, jump };
}
