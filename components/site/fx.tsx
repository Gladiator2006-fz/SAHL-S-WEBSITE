'use client';

// The page's motion kit (framer-motion). Every piece either answers the visitor (pointer, scroll into view)
// or plays once; all of it rests under reduced motion.
import { createElement, Fragment, useEffect, useRef, useState, type ReactNode, type PointerEvent as RPointerEvent } from 'react';
import { motion, useInView, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';

const EASE = [0.16, 1, 0.3, 1] as const;

// ---- words that rise out of a mask, line by line -------------------------------------------------------------
type Part = { text: string; className?: string };
export function SplitWords({ parts, as = 'h2', id, className, trigger = 'view', delay = 0, stagger = 0.045 }: {
  parts: Part[]; as?: 'h1' | 'h2' | 'h3' | 'p'; id?: string; className?: string; trigger?: 'view' | 'door'; delay?: number; stagger?: number;
}) {
  const reduce = useReducedMotion();
  const [doorOpen, setDoorOpen] = useState(trigger !== 'door');
  // the heading is watched, not the words: a word still below its mask is never "in view"
  const box = useRef<HTMLElement>(null);
  const inView = useInView(box, { once: true });
  const go = trigger === 'door' ? doorOpen : inView;
  useEffect(() => {
    if (trigger !== 'door') return;
    const html = document.documentElement;
    const check = () => { if (html.classList.contains('is-in')) setDoorOpen(true); };
    check();
    const mo = new MutationObserver(check);
    mo.observe(html, { attributes: true, attributeFilter: ['class'] });
    return () => mo.disconnect();
  }, [trigger]);

  let n = 0;
  const words = parts.map((p, pi) => (
    <span key={pi} className={p.className}>
      {p.text.split(' ').map((w, wi, arr) => {
        const i = n++;
        const word = reduce
          ? <span className="sw">{w}</span>
          : (
            <motion.span className="sw" initial={{ y: '112%' }} animate={{ y: go ? '0%' : '112%' }}
              transition={{ duration: 1.1, ease: EASE, delay: delay + i * stagger }}>{w}</motion.span>
          );
        return <Fragment key={wi}><span className="sw-wrap">{word}</span>{wi < arr.length - 1 ? ' ' : ''}</Fragment>;
      })}
      {pi < parts.length - 1 ? ' ' : ''}
    </span>
  ));
  return createElement(as, { id, className, ref: box }, words);
}

// ---- a card that lights up from inside under the pointer, with a glowing rim near it --------------------
export function Glow({ as = 'div', className = '', children, ...rest }: { as?: 'div' | 'article' | 'li' | 'section'; className?: string; children: ReactNode } & Record<string, unknown>) {
  const ref = useRef<HTMLElement>(null);
  const move = (e: RPointerEvent<HTMLElement>) => {
    const el = ref.current; if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  return createElement(as, {
    ref, className: `glow ${className}`, onPointerMove: move,
    onPointerEnter: () => ref.current?.classList.add('is-lit'),
    onPointerLeave: () => ref.current?.classList.remove('is-lit'),
    ...rest,
  }, children);
}

// ---- a button that leans toward the pointer -------------------------------------------------------------
export function Magnetic({ children, strength = 0.28 }: { children: ReactNode; strength?: number }) {
  const reduce = useReducedMotion();
  const x = useSpring(0, { stiffness: 260, damping: 18, mass: 0.4 });
  const y = useSpring(0, { stiffness: 260, damping: 18, mass: 0.4 });
  if (reduce) return <>{children}</>;
  return (
    <motion.span
      className="magnetic"
      style={{ x, y }}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * strength);
        y.set((e.clientY - r.top - r.height / 2) * strength);
      }}
      onPointerLeave={() => { x.set(0); y.set(0); }}
    >{children}</motion.span>
  );
}

// ---- a card that tilts toward the pointer, with a sheen that slides across ------------------------------
export function Tilt({ className = '', children, max = 5 }: { className?: string; children: ReactNode; max?: number }) {
  const reduce = useReducedMotion();
  const px = useMotionValue(0.5), py = useMotionValue(0.5);
  const rx = useSpring(useTransform(py, [0, 1], [max, -max]), { stiffness: 140, damping: 18 });
  const ry = useSpring(useTransform(px, [0, 1], [-max, max]), { stiffness: 140, damping: 18 });
  const sheen = useTransform(px, [0, 1], ['-30%', '130%']);
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={`tilt ${className}`}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 1200 }}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return;
        const r = e.currentTarget.getBoundingClientRect();
        px.set((e.clientX - r.left) / r.width); py.set((e.clientY - r.top) / r.height);
      }}
      onPointerLeave={() => { px.set(0.5); py.set(0.5); }}
    >
      {children}
      <motion.span className="tilt__sheen" aria-hidden="true" style={{ left: sheen }} />
    </motion.div>
  );
}

// ---- a warm light that follows the pointer across the page ---------------------------------------------
export function Aura() {
  const reduce = useReducedMotion();
  const x = useSpring(-400, { stiffness: 120, damping: 22, mass: 0.6 });
  const y = useSpring(-400, { stiffness: 120, damping: 22, mass: 0.6 });
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (reduce || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    setOn(true);
    const m = (e: PointerEvent) => { x.set(e.clientX); y.set(e.clientY); };
    addEventListener('pointermove', m, { passive: true });
    return () => removeEventListener('pointermove', m);
  }, [reduce, x, y]);
  if (!on) return null;
  return <motion.div className="aura" aria-hidden="true" style={{ x, y }} />;
}
