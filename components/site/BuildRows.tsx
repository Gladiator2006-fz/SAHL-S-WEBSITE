'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import BorderBeam from '@/components/smoothui/border-beam';
import { Diagram, DIAGRAMS } from './ProjectDiagrams';
import { BUILDS } from './content';
import { STORIES } from './stories';

const NARROW = '(max-width: 899px)';
/** How far down the screen the reading line sits: under the drawing on a phone. */
const line = () => (window.matchMedia(NARROW).matches ? 0.72 : 0.62);

// Read down the projects; the drawing beside them (above them on a phone) stays put and redraws itself for
// whichever one is at the reading line. "Behind the scenes" opens the build's own page.
export default function BuildRows() {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const steps = useRef<(HTMLElement | null)[]>([]);
  const stage = useRef<HTMLDivElement>(null);
  // hold the first drawing until the slide is on screen, so it is seen being drawn
  const seen = useInView(stage, { once: true, amount: 0.4 });
  // and take it down while it is off screen: the drawings loop for ever (pulses, travelling dots), and a loop
  // nobody can see is still a style update on every frame of whatever the visitor is scrolling past
  const near = useInView(stage, { margin: '240px 0px' });

  useEffect(() => {
    const narrow = window.matchMedia(NARROW);
    let watcher: IntersectionObserver | undefined;
    const watch = () => {
      watcher?.disconnect();
      const at = Math.round(line() * 100);
      watcher = new IntersectionObserver(
        (entries) => {
          for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
        },
        { rootMargin: `-${at}% 0px -${99 - at}% 0px` },
      );
      steps.current.forEach((s) => s && watcher!.observe(s));
    };
    watch();
    narrow.addEventListener('change', watch);
    return () => {
      narrow.removeEventListener('change', watch);
      watcher?.disconnect();
    };
  }, []);

  // the dots under the drawing: bring that project to the reading line. In the pinned deck the slide's own box
  // scrolls (and the deck moves the page to match); on a phone the page does.
  function show(i: number) {
    const step = steps.current[i];
    if (!step) return;
    const scroller = step.closest('.msh-card__scroll') as HTMLElement | null;
    const box = step.getBoundingClientRect();
    const by = box.top + box.height / 2 - window.innerHeight * line();
    if (scroller && getComputedStyle(scroller).overflowY !== 'visible') scroller.scrollTop += by;
    else window.scrollBy({ top: by, behavior: 'smooth' });
  }

  const current = BUILDS[active];
  const look = DIAGRAMS[current.mock];

  return (
    <div className="story">
      <div className="story__list">
        {BUILDS.map((b, i) => {
          return (
            <article
              key={b.mock}
              ref={(el) => {
                steps.current[i] = el;
              }}
              data-i={i}
              className={`story__step${i === active ? ' is-on' : ''}`}
              style={{ '--dc': DIAGRAMS[b.mock].color } as CSSProperties}
            >
              <span className="story__n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <h3>{b.name}</h3>
              <p className={`pill pill--${b.status === 'Shipped' ? 'shipped' : 'wip'}`}>
                {b.flagship && <span>• Flagship</span>}
                <span>• {b.status}</span>
              </p>
              <p className="story__what">{b.what}</p>
              <a className="story__more" href={`/projects/${STORIES.find((st) => st.kind === b.mock)!.slug}`}>
                Behind the scenes<span className="sr"> of {b.name}</span> <span aria-hidden="true">→</span>
              </a>
            </article>
          );
        })}
      </div>

      <div ref={stage} className="story__stage" style={{ '--dc': look.color, '--ds': look.soft } as CSSProperties}>
        <BorderBeam className="story__beam" radius={24} colorFrom={look.color} colorTo="#ffd27a" duration={8} size={200} borderWidth={2}>
          <div className="story__panel">
            <div className="story__head">
              <b>{current.name}</b>
              <span>{current.status === 'Shipped' ? 'How it works' : 'The plan'}</span>
            </div>
            <div className="story__art">
              <AnimatePresence mode="wait">
                {seen && near && (
                  <motion.div
                    key={current.mock}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.04 }}
                    transition={{ duration: reduce ? 0 : 0.22 }}
                  >
                    <Diagram kind={current.mock} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="story__dots">
              {BUILDS.map((b, i) => (
                <button key={b.mock} type="button" aria-label={`Show ${b.name}`} aria-current={i === active ? 'true' : undefined} onClick={() => show(i)} />
              ))}
            </div>
          </div>
        </BorderBeam>
      </div>
    </div>
  );
}
