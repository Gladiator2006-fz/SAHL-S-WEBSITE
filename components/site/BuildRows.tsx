'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import BorderBeam from '@/components/smoothui/border-beam';
import { CropMock, FederatedMock, LogMock, ProcureMock, TruthMock } from './Mocks';
import { Diagram, DIAGRAMS } from './ProjectDiagrams';
import { BUILDS } from './content';

const MOCKS = { log: LogMock, procure: ProcureMock, truth: TruthMock, crop: CropMock, federated: FederatedMock };
const NARROW = '(max-width: 899px)';
/** How far down the screen the reading line sits: under the drawing on a phone. */
const line = () => (window.matchMedia(NARROW).matches ? 0.72 : 0.62);

// Read down the projects; the drawing beside them (above them on a phone) stays put and redraws itself for
// whichever one is at the reading line. "Behind the scenes" opens the longer story, the stack and the screen.
export default function BuildRows() {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  const reduce = useReducedMotion();
  const steps = useRef<(HTMLElement | null)[]>([]);
  const stage = useRef<HTMLDivElement>(null);
  // hold the first drawing until the slide is on screen, so it is seen being drawn
  const seen = useInView(stage, { once: true, amount: 0.4 });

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

  // the dots under the drawing: bring that project to the reading line (the slide moves the page to match)
  function show(i: number) {
    const step = steps.current[i];
    if (!step) return;
    const scroller = step.closest('.msh-card__scroll');
    const box = step.getBoundingClientRect();
    if (scroller) scroller.scrollTop += box.top + box.height / 2 - window.innerHeight * line();
    else step.scrollIntoView({ block: 'center' });
  }

  const current = BUILDS[active];
  const look = DIAGRAMS[current.mock];

  return (
    <div className="story">
      <div className="story__list">
        {BUILDS.map((b, i) => {
          const Mock = MOCKS[b.mock];
          const on = open === b.mock;
          const id = `behind-${b.mock}`;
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
              <button type="button" className="story__more" aria-expanded={on} aria-controls={on ? id : undefined} onClick={() => setOpen(on ? null : b.mock)}>
                Behind the scenes<span className="sr"> of {b.name}</span> <span aria-hidden="true">→</span>
              </button>
              <AnimatePresence initial={false}>
                {on && (
                  <motion.div
                    id={id}
                    className="story__behind"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: reduce ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div>
                      <p>{b.behind}</p>
                      <ul className="chips">{b.stack.split(', ').map((t) => <li key={t}>{t}</li>)}</ul>
                      {b.href && <a className="more" href={b.href} target="_blank" rel="noopener">View the code<span className="sr"> for {b.name}</span> ↗</a>}
                      <div className="story__screen"><Mock /></div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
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
                {seen && (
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
