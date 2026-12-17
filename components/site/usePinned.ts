'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { FLAT_QUERY } from './flat';
import { pageScroll, syncPageScroll } from './pageScroll';

/**
 * A stage pinned while its section scrolls through `count` steps. `onProgress` gets the continuous position
 * (0 .. count-1) every frame, without a render; the hook only re-renders when the nearest step changes.
 *
 * Two homes, same maths:
 * - in the pinned deck (wide screens) the card's own box scrolls: the deck sets its scrollTop from the page
 *   scroll and fires a window scroll event, so this reads both;
 * - flat (phones, see FLAT_QUERY) and outside the deck, the page itself scrolls and the stage is a plain
 *   `position: sticky` one, held under the fixed bar (`--msh-offset`).
 */
export function usePinned(count: number, onProgress?: (p: number) => void) {
  const outer = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [height, setHeight] = useState(0);
  // null until the first effect has looked at the screen
  const [flat, setFlat] = useState<boolean | null>(null);
  const cb = useRef(onProgress);
  cb.current = onProgress;
  // what the pin scrolls with right now (the card's box in the deck, null for the page), its height, where it sticks
  const boxRef = useRef<HTMLElement | null>(null);
  const hRef = useRef(0);
  const stickRef = useRef(0);

  useEffect(() => {
    const query = window.matchMedia(FLAT_QUERY);
    const sync = () => setFlat(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (flat === null) return;
    const el = outer.current!;
    const box = flat ? null : (el.closest('.msh-card__scroll') as HTMLElement | null);
    boxRef.current = box;

    // On the page the stage is measured on a probe the size of the pinned stage. 100svh holds still when a
    // phone's address bar slides away; window.innerHeight does not, and a stage that resizes mid-scroll jumps.
    let probe: HTMLElement | null = null;
    if (!box) {
      probe = document.createElement('div');
      probe.setAttribute('aria-hidden', 'true');
      probe.style.cssText = 'position:fixed;left:0;top:var(--msh-offset,0px);width:1px;height:calc(100svh - var(--msh-offset,0px));visibility:hidden;pointer-events:none';
      (el.closest('.msh-root') ?? document.body).appendChild(probe);
    }

    let h = 0;
    let last = -1;
    // the last position handed to onProgress: scrolling far above or below the section clamps to the same end,
    // so nothing is redrawn (and no layout is forced) for a section nobody can see
    let lastP = Number.NaN;
    // flat only: where the section starts on the page. Measured when the layout changes, so a scroll tick is
    // arithmetic on scrollY and never a forced layout
    let pageTop = 0;
    const measureTop = () => {
      if (!box) pageTop = el.getBoundingClientRect().top + syncPageScroll();
    };
    const size = () => {
      if (box) h = box.clientHeight;
      else {
        h = probe!.offsetHeight;
        stickRef.current = probe!.getBoundingClientRect().top;
        measureTop();
      }
      hRef.current = h;
      setHeight(h);
      lastP = Number.NaN;
      read();
    };
    const read = () => {
      if (!h) return;
      const top = box ? box.getBoundingClientRect().top : stickRef.current;
      const here = box ? el.getBoundingClientRect().top : pageTop - pageScroll();
      // a short dwell at each end, so the first and last steps hold before moving
      const raw = (top - here) / h - 0.2;
      const p = Math.max(0, Math.min(count - 1, raw));
      if (p === lastP) return;
      lastP = p;
      cb.current?.(p);
      const near = Math.round(p);
      if (near !== last) {
        last = near;
        setActive(near);
      }
    };
    // anything above the section growing or shrinking (an image or a font arriving) moves it: measure again
    const moved = () => {
      measureTop();
      lastP = Number.NaN;
      read();
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(box ?? probe!);
    const bodyRo = box ? null : new ResizeObserver(moved);
    bodyRo?.observe(document.body);
    window.addEventListener('scroll', read, { passive: true });
    box?.addEventListener('scroll', read, { passive: true });
    return () => {
      ro.disconnect();
      bodyRo?.disconnect();
      probe?.remove();
      window.removeEventListener('scroll', read);
      box?.removeEventListener('scroll', read);
    };
  }, [count, flat]);

  /** Move the page (in the deck: the card, and the deck follows) to a step. Call from a click. */
  const jump = useCallback((i: number) => {
    const el = outer.current;
    if (!el) return;
    const box = boxRef.current;
    const h = hRef.current;
    if (!h) return;
    const offset = el.getBoundingClientRect().top - (box ? box.getBoundingClientRect().top : stickRef.current);
    const target = (box ? box.scrollTop : window.scrollY) + offset + (i + 0.2) * h;
    (box ?? window).scrollTo({ top: target, behavior: 'smooth' });
  }, []);

  // the scroll room: one screen per step after the first, plus the two dwells
  const room = height ? height * (count + 0.4) : undefined;
  return { outer, active, height, room, jump };
}
