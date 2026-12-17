// One place that reads the page's scroll position, so the scroll handlers do not each do it.
//
// Reading `window.scrollY` makes the browser bring layout up to date first. On its own that is cheap, but several
// handlers each read it after another had already changed the DOM (the pinned sections redraw themselves as you
// scroll), so each read forced its own layout inside the same frame. This listener is added when the module loads,
// before any component's effect runs, so it is the first scroll listener on the window: it reads once, while layout
// is still clean, and everything else reads the stored number.

import { FLAT_QUERY } from './flat';

let y = 0;

/** How long after the last scroll event the page counts as "still" again. */
const SETTLE_MS = 150;

let moving = false;
let settle = 0;
const watchers = new Set<(moving: boolean) => void>();

const setMoving = (next: boolean) => {
  if (next === moving) return;
  moving = next;
  watchers.forEach((fn) => fn(next));
};

if (typeof window !== 'undefined') {
  y = window.scrollY;
  const phone = window.matchMedia(FLAT_QUERY);
  window.addEventListener(
    'scroll',
    () => {
      y = window.scrollY;
      // Only on phones: the desktop deck is driven by the wheel, and its glow and diagrams should keep going.
      if (!phone.matches) return;
      setMoving(true);
      window.clearTimeout(settle);
      settle = window.setTimeout(() => setMoving(false), SETTLE_MS);
    },
    { passive: true },
  );
}

/** The page's scroll position as of the latest scroll event (call `syncPageScroll` after a layout change). */
export const pageScroll = () => y;

/** Read it fresh. Only from places that already run after layout (a ResizeObserver callback, an effect). */
export const syncPageScroll = () => (y = window.scrollY);

/**
 * True while a phone is being scrolled, and for a moment after. Endless decorations (the glowing border, the
 * project diagrams) hold still for that time so a scroll frame has nothing else to redraw, then carry on.
 * Always false on wider screens.
 */
export const isScrolling = () => moving;

/** Called with `true` when scrolling starts and `false` when it settles. Returns the way to stop listening. */
export const onScrolling = (fn: (moving: boolean) => void) => {
  watchers.add(fn);
  return () => {
    watchers.delete(fn);
  };
};
