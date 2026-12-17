"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ProgressiveBlur } from "@/components/unlumen-ui/progressive-blur";
import { FLAT_QUERY } from "@/components/site/flat";

/* ------------------------------------------------------------------------------------------
 * Multiplane Scroll Hero, as a slide deck
 *
 * The template's photograph, split into aligned depth planes (farthest first), stays pinned while
 * the page scrolls. Each slide adds the next plane (it flies in from below, the template's own
 * motion) and lays its content on the picture in a card. A card taller than the screen plays
 * through as the page keeps scrolling, then the next plane and card arrive. The depth stops at
 * the foot are the slides. Give as many planes as slides.
 * Respects prefers-reduced-motion (planes and cards swap without flying).
 *
 * Below FLAT_QUERY (phones, small tablets) there is no deck at all: the slides are stacked one after
 * another as an ordinary page and the browser scrolls it natively. Driving a pinned stage from script on
 * every scroll frame is more than a phone's main thread can keep up with.
 * ---------------------------------------------------------------------------------------- */

export interface MultiplanePlane {
  /** Image URL. Every plane shares the same canvas size and registration. */
  src: string;
  /** Short name of the plane. */
  name: string;
  alt?: string;
}

export interface MultiplaneSlide {
  /** Matches the section's id, so links like href="#work" jump to this slide. */
  id: string;
  title: string;
  /** One short line under the title on the slide's curtain. */
  line?: string;
  content: ReactNode;
}

export interface MultiplaneScrollHeroProps {
  planes: readonly MultiplanePlane[];
  slides: readonly MultiplaneSlide[];
  /** CSS object-position for the artwork. */
  focus?: string;
  /** object-position on tall phones. */
  phoneFocus?: string;
  /** Accessible description of the picture and deck. */
  description?: string;
  className?: string;
  style?: CSSProperties;
}

/* scroll distances, in screen heights: a slide arriving, a beat before its content moves, a beat after */
const ENTER = 0.75;
const PAUSE = 0.2;
const REST = 0.3;
/* each slide arrives behind a curtain with its name: it holds closed, then parts down the middle */
const HOLD = 0.15;
const OPEN = 0.55;
/** Opacity only covers the first part of a plane's journey, so overlapping planes stay solid. */
const fadeSpan = 0.2;
/** Seconds for the painted scene to close half the gap to the scroll position. */
const smoothingHalfLife = 0.06;
const reducedQuery = "(prefers-reduced-motion: reduce)";

const unit = (value: number) => Math.max(0, Math.min(1, value));
const ease = (t: number) => t * t * (3 - 2 * t);
const pad = (value: number) => String(value).padStart(2, "0");

function posePlane(plane: HTMLElement, index: number, count: number, entered: number) {
  if (entered >= 1) {
    plane.style.transform = "none";
    plane.style.opacity = "1";
    return;
  }
  const depth = index / Math.max(1, count - 1);
  const approaching = 1 - entered;
  const x = -approaching * (0.35 + depth * 1.35);
  const y = approaching * (12 + depth * 77);
  const scale = 1 + approaching * (0.035 + depth * 0.12);
  plane.style.transform = `translate3d(${x.toFixed(3)}%, ${y.toFixed(3)}%, 0) scale(${scale.toFixed(5)})`;
  plane.style.opacity = unit(entered / fadeSpan).toFixed(4);
}

export function MultiplaneScrollHero({
  planes, slides, focus = "50% 50%", phoneFocus, description, className, style,
}: MultiplaneScrollHeroProps) {
  const root = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const artwork = useRef<HTMLDivElement>(null);
  const deck = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const [peek, setPeek] = useState(false);
  const peeking = useRef(false);
  const controls = useRef<{ jump: (index: number) => void; repaint: () => void } | null>(null);
  // null until the first effect has looked: the markup is the same either way and the flat look is pure CSS
  const [flat, setFlat] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia(FLAT_QUERY);
    const sync = () => setFlat(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  // Flat: nothing follows the scroll. Each slide only notes once, when it first comes into view, so its pieces rise in.
  useEffect(() => {
    if (!flat) return;
    const cards = Array.from(deck.current!.children) as HTMLElement[];
    const arrived = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        (entry.target as HTMLElement).dataset.seen = "true";
        arrived.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -12% 0px" });
    cards.forEach(card => arrived.observe(card));
    return () => arrived.disconnect();
  }, [flat, slides.length]);

  useEffect(() => {
    if (flat !== false) return;
    const section = root.current!;
    const pin = viewport.current!;
    const layers = Array.from(artwork.current!.children) as HTMLElement[];
    const cards = Array.from(deck.current!.children) as HTMLElement[];
    const scrollers = cards.map(card => card.firstElementChild as HTMLElement);
    const still = window.matchMedia(reducedQuery).matches;
    const count = cards.length;
    const expected = cards.map(() => 0);
    const acted = cards.map(() => -Infinity);
    let screen = pin.clientHeight;
    let starts: number[] = [];
    let overs: number[] = [];
    let active = -1; // the first paint reports the slide, also when the deck is started again after a resize

    /** Scroll spent on a slide before its own content starts to move. */
    const lead = (i: number) => (i ? ENTER * screen : 0) + (HOLD + OPEN + PAUSE) * screen;
    /** How far the slide's curtain has parted, 0 closed to 1 gone. */
    const parted = (i: number, local: number) => unit((local - (i ? ENTER * screen : 0) - HOLD * screen) / (OPEN * screen));
    const top = () => section.getBoundingClientRect().top + window.scrollY;

    function measure() {
      screen = pin.clientHeight;
      let sum = 0;
      starts = [];
      overs = [];
      scrollers.forEach((scroller, i) => {
        starts[i] = sum;
        // the content's laid-out height: entrance animations that offset things must not count
        overs[i] = Math.max(0, Math.ceil((scroller.firstElementChild as HTMLElement).offsetHeight - scroller.clientHeight));
        sum += lead(i) + overs[i] + (i < count - 1 ? REST * screen : 0);
      });
      section.style.height = `${Math.round(sum + screen)}px`;
    }

    function paint(at: number) {
      const showAll = peeking.current;
      let now = 0;
      let moved = false;
      cards.forEach((card, i) => {
        const local = at - starts[i];
        const enter = i ? unit(local / (ENTER * screen)) : 1;
        const exit = i < count - 1 ? unit((at - starts[i + 1]) / (ENTER * screen)) : 0;
        // the leaving card goes up first and the next rises after it, the picture showing between them
        const arrive = !i ? 1 : still ? Number(enter > 0.5) : ease(unit((enter - 0.3) / 0.7));
        const leave = still ? Number(exit > 0.5) : ease(unit(exit / 0.65));
        if (i && layers[i]) {
          posePlane(layers[i], i - 1, layers.length - 1, showAll ? 1 : still ? Number(enter > 0.5) : ease(unit(enter / 0.8)));
        }
        const seen = !showAll && arrive > 0 && leave < 1;
        const raw = parted(i, local);
        const open = still ? Number(raw > 0.5) : ease(raw);
        card.style.setProperty("--open", open.toFixed(4));
        card.dataset.curtain = open >= 0.999 ? "open" : "closed";
        card.dataset.off = String(!seen);
        card.style.opacity = seen ? "1" : "0";
        card.style.transform = `translate3d(0, ${((1 - arrive - leave) * 108).toFixed(2)}svh, 0)`;
        if (arrive > 0.5) now = i;
        // once a slide has really arrived on screen its pieces play in
        if (seen && arrive > 0.6 && open > 0.55 && at > -screen * 0.4) card.dataset.seen = "true";
        const scroller = scrollers[i];
        const read = Math.min(overs[i], Math.max(0, local - lead(i)));
        if (Math.abs(scroller.scrollTop - read) >= 1) {
          scroller.scrollTop = read;
          moved = true;
        }
        expected[i] = scroller.scrollTop;
      });
      if (now !== active) {
        active = now;
        setCurrent(now);
      }
      // content that watches the window's scroll reads its new positions
      if (moved) window.dispatchEvent(new Event("scroll"));
    }

    // Ease the painted deck toward the scroll position so wheel notches glide instead of step.
    let shown = 0;
    let goal = 0;
    let frame = 0;
    let lastTime = 0;
    const scrolled = () => window.scrollY - top();
    function glide(time: number) {
      const seconds = Math.min(0.1, (time - lastTime) / 1000);
      lastTime = time;
      shown += (goal - shown) * (1 - 0.5 ** (seconds / smoothingHalfLife));
      if (Math.abs(goal - shown) < 0.5) shown = goal;
      paint(shown);
      frame = shown === goal ? 0 : requestAnimationFrame(glide);
    }
    function snap() {
      cancelAnimationFrame(frame);
      frame = 0;
      shown = goal = scrolled();
      paint(shown);
    }
    function follow() {
      goal = scrolled();
      if (still) return snap();
      if (frame) return;
      lastTime = performance.now();
      frame = requestAnimationFrame(glide);
    }
    function jump(i: number, behavior: ScrollBehavior = "smooth") {
      // land just as the curtain has parted, on the section itself
      window.scrollTo({ top: top() + starts[i] + lead(i) - PAUSE * screen, behavior: still ? "instant" : behavior });
    }

    // A click or a key inside a card can scroll it (a stage picker, keyboard focus): move the page to match.
    // Any other shift of the card's scroll is layout settling and leaves the page where it is.
    const onCardAct = cards.map((_, i) => () => {
      acted[i] = performance.now();
    });
    const onCardScroll = scrollers.map((scroller, i) => () => {
      if (Math.abs(scroller.scrollTop - expected[i]) <= 2) return;
      expected[i] = scroller.scrollTop;
      if (performance.now() - acted[i] > 1200) return;
      const at = starts[i] + lead(i) + scroller.scrollTop;
      cancelAnimationFrame(frame);
      frame = 0;
      shown = goal = at;
      window.scrollTo({ top: top() + at, behavior: "instant" });
    });
    const onFocus = cards.map((_, i) => () => {
      if (i !== active) jump(i, "instant");
    });
    function onLink(event: MouseEvent) {
      const link = (event.target as Element).closest?.('a[href^="#"]');
      const id = link?.getAttribute("href")?.slice(1);
      if (!id) return;
      const i = cards.findIndex(card => card.dataset.slide === id || card.querySelector(`[id="${id}"]`));
      if (i < 0) return;
      event.preventDefault();
      jump(i);
    }

    scrollers.forEach((scroller, i) => scroller.addEventListener("scroll", onCardScroll[i]));
    cards.forEach((card, i) => {
      card.addEventListener("focusin", onFocus[i]);
      card.addEventListener("click", onCardAct[i], true);
      card.addEventListener("keydown", onCardAct[i], true);
    });
    document.addEventListener("click", onLink, true);

    gsap.registerPlugin(ScrollTrigger);
    // a phone's address bar sliding away must not restart a scroll in progress
    ScrollTrigger.config({ ignoreMobileResize: true });
    measure();
    const trigger = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: () => {
        if (peeking.current) {
          peeking.current = false;
          setPeek(false);
        }
        follow();
      },
      onRefresh: snap,
    });
    snap();
    controls.current = { jump, repaint: snap };

    let timer = 0;
    const observer = new ResizeObserver(() => {
      measure();
      snap();
      window.clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    });
    observer.observe(pin);
    scrollers.forEach(scroller => observer.observe(scroller.firstElementChild!));

    const hashed = cards.findIndex(card => `#${card.dataset.slide}` === window.location.hash);
    // sections that size themselves after their first render change the slide positions: land again once settled
    const settle = hashed >= 0 ? window.setTimeout(() => jump(hashed, "instant"), 450) : 0;
    if (hashed >= 0) jump(hashed, "instant");

    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      window.clearTimeout(settle);
      cancelAnimationFrame(frame);
      trigger.kill();
      scrollers.forEach((scroller, i) => scroller.removeEventListener("scroll", onCardScroll[i]));
      cards.forEach((card, i) => {
        card.removeEventListener("focusin", onFocus[i]);
        card.removeEventListener("click", onCardAct[i], true);
        card.removeEventListener("keydown", onCardAct[i], true);
      });
      document.removeEventListener("click", onLink, true);
      controls.current = null;
    };
  }, [slides.length, planes.length, flat]);


  return (
    <div className={["msh-root", className].filter(Boolean).join(" ")}
      style={{ "--msh-focus": focus, "--msh-phone-focus": phoneFocus ?? focus, ...style } as CSSProperties}>
      <style>{STYLE}</style>
      <section ref={root} className="msh-deck" aria-label={description}>
        <div ref={viewport} className="msh-viewport" data-peek={peek ? "" : undefined}>
          <div ref={artwork} className="msh-art">
            {planes.map((plane, index) => (
              <div key={plane.src} className="msh-plane" style={{ opacity: index ? 0 : 1 }}>
                <img src={plane.src} alt={index === 0 ? (plane.alt ?? "") : ""} draggable={false} decoding="async" />
              </div>
            ))}
          </div>
          <div ref={deck} className="msh-cards">
            {slides.map((slide, index) => (
              <div key={slide.id} className="msh-card" data-slide={slide.id} data-off={index ? "true" : "false"}>
                <div className="msh-card__scroll">
                  <div className="msh-card__body">{slide.content}</div>
                </div>
                <div className="msh-curtain" aria-hidden="true">
                  {["l", "r"].map(side => (
                    <div key={side} className={`msh-curtain__half msh-curtain__half--${side}`}>
                      <div className="msh-curtain__face">
                        <p className="msh-curtain__count"><b>{pad(index + 1)}</b><i /><span>{pad(slides.length)}</span></p>
                        <p className="msh-curtain__title" aria-label={slide.title}>{Array.from(slide.title).map((ch, k) => <span key={k} className="msh-ch" style={{ "--k": k } as CSSProperties}>{ch === " " ? "\u00a0" : ch}</span>)}</p>
                        {slide.line && <p className="msh-curtain__line">{slide.line}</p>}
                        <p className="msh-curtain__cue"><span>Scroll to enter</span><span className="msh-curtain__arrow">↓</span></p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="msh-overlay">
            <ProgressiveBlur side="bottom" strength={7} tint={false} style={{ height: "var(--msh-bar, 86px)" }} />
            <div className="msh-bottom">
              <nav className="msh-depths" aria-label="Slides">
                <span className="msh-count" aria-label={`Slide ${current + 1} of ${slides.length}`}>
                  <b>{pad(current + 1)}</b><span>/</span>{pad(slides.length)}
                </span>
                <span className="msh-name">{slides[current]?.title}</span>
                <div className="msh-stops">
                  {slides.map((slide, index) => (
                    <button key={slide.id} type="button" className="msh-stop" data-in={index <= current}
                      aria-current={index === current ? "step" : undefined}
                      aria-label={`Show slide ${index + 1}, ${slide.title}`} onClick={() => controls.current?.jump(index)}>
                      <span className="msh-bar" aria-hidden="true" />
                      <span className="msh-tip" aria-hidden="true">{slide.title}</span>
                    </button>
                  ))}
                </div>
              </nav>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default MultiplaneScrollHero;

const STYLE = `
.msh-root{--msh-margin:clamp(22px,4.3vw,78px);--msh-paper:#f5f0e6;position:relative;width:100%;-webkit-font-smoothing:antialiased;color:var(--msh-paper)}
.msh-root *{box-sizing:border-box}
.msh-deck{position:relative;width:100%}
.msh-viewport{position:sticky;top:0;width:100%;height:100svh;overflow:clip;isolation:isolate;background:transparent}
.msh-art,.msh-overlay,.msh-plane,.msh-cards{position:absolute;inset:0}
.msh-art{pointer-events:none}
.msh-art::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgb(8 12 28 / .55),rgb(8 12 28 / .28) 45%,rgb(8 12 28 / .6));transition:opacity .45s}
[data-peek] .msh-art::after{opacity:0}
.msh-plane{transform-origin:50% 72%;will-change:transform,opacity}
.msh-plane img{display:block;width:100%;height:100%;max-width:none;object-fit:cover;object-position:var(--msh-focus,50% 50%);user-select:none}
.msh-cards{z-index:2;pointer-events:none}
.msh-card{position:absolute;top:calc(var(--msh-offset,0px) + 8px);bottom:82px;left:0;right:0;margin-inline:auto;width:min(1360px,calc(100% - 2 * clamp(14px,2.2vw,40px)));overflow:clip;border-radius:26px;pointer-events:auto;
  color:var(--ink,#0b1630);background:rgb(255 252 248 / .96);box-shadow:0 40px 80px -40px rgb(10 20 40 / .6),0 0 0 1px rgb(255 255 255 / .6)}
.msh-card[data-off="true"]{transform:translate3d(0,130svh,0)!important;pointer-events:none}
.msh-card__scroll{position:absolute;inset:0;overflow:hidden;scroll-behavior:auto}
.msh-card__body{min-height:100%;display:flex;flex-direction:column;justify-content:center}
.msh-overlay{z-index:3;pointer-events:none}
.msh-curtain{--o:var(--open,0);position:absolute;inset:0;z-index:5;pointer-events:none;overflow:hidden;border-radius:inherit}
.msh-card[data-curtain="closed"] .msh-curtain{pointer-events:auto}
.msh-card[data-curtain="open"] .msh-curtain{visibility:hidden}
.msh-curtain__half{position:absolute;top:0;bottom:0;width:50%;overflow:hidden;background:#f4ede1;will-change:transform}
.msh-curtain__half--l{left:0;transform:translate3d(calc(var(--o) * -101%),0,0)}
.msh-curtain__half--r{right:0;transform:translate3d(calc(var(--o) * 101%),0,0)}
.msh-curtain__half::after{content:"";position:absolute;top:0;bottom:0;width:1px;background:linear-gradient(180deg,transparent,#ff8a4c 30%,#f43f6e 70%,transparent);opacity:calc(.25 + var(--o) * 3)}
.msh-curtain__half--l::after{right:0}.msh-curtain__half--r::after{left:0}
.msh-curtain__face{position:absolute;top:0;bottom:0;width:200%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(14px,2.2vh,24px);padding:24px;text-align:center;color:#0b1630;
  background:radial-gradient(70% 60% at 50% 115%,rgb(255 150 90 / .28),transparent 70%),radial-gradient(50% 40% at 50% -10%,rgb(120 160 230 / .14),transparent 70%)}
.msh-curtain__half--l .msh-curtain__face{left:0}
.msh-curtain__half--r .msh-curtain__face{right:0}
.msh-curtain__count{display:flex;align-items:center;gap:12px;font:400 12px/1 ui-monospace,"SFMono-Regular",Consolas,monospace;letter-spacing:.2em;color:#0b163080}
.msh-curtain__count b{font-weight:700;color:#0b1630}
.msh-curtain__count i{display:block;width:42px;height:1px;background:linear-gradient(90deg,#ff8a4c,#f43f6e)}
.msh-curtain__title{font:300 clamp(64px,12vw,176px)/.86 var(--sans,system-ui);letter-spacing:-.065em;white-space:nowrap;
  transform:scale(calc(1 + var(--o) * .18));opacity:calc(1 - var(--o) * .6)}
.msh-curtain__line{max-width:36ch;font:400 clamp(14px,1.2vw,17px)/1.45 var(--sans,system-ui);color:#33415e}
.msh-curtain__cue{display:flex;align-items:center;gap:10px;margin-top:clamp(6px,2vh,22px);font:400 11px/1 ui-monospace,"SFMono-Regular",Consolas,monospace;letter-spacing:.22em;text-transform:uppercase;color:#0b163070}
.msh-curtain__arrow{font-size:15px;letter-spacing:0;animation:msh-bob 1.6s ease-in-out infinite}
@keyframes msh-bob{50%{transform:translateY(5px)}}
.msh-curtain__face>*{transition:opacity .9s cubic-bezier(.16,1,.3,1),transform 1.1s cubic-bezier(.16,1,.3,1),letter-spacing 1.4s cubic-bezier(.16,1,.3,1)}
.msh-card[data-off="true"] .msh-curtain__face>*{opacity:0;transform:translateY(30px)}
.msh-curtain__title{display:flex;justify-content:center;overflow:hidden;padding:.06em .04em .12em}
.msh-ch{display:inline-block;transition:transform 1.05s cubic-bezier(.16,1,.3,1) calc(.12s + var(--k) * 32ms),opacity .7s ease calc(.12s + var(--k) * 32ms)}
.msh-card[data-off="true"] .msh-ch{transform:translate3d(0,105%,0) rotate(6deg);opacity:0;transition-duration:0s;transition-delay:0s}
.msh-card[data-off="true"] .msh-curtain__title{transform:none;opacity:1}
.msh-curtain__face>:nth-child(2){transition-delay:.08s}.msh-curtain__face>:nth-child(3){transition-delay:.18s}.msh-curtain__face>:nth-child(4){transition-delay:.28s}
.msh-overlay button{pointer-events:auto;font-family:inherit;cursor:pointer}
.msh-overlay button:focus-visible{outline:2px solid currentColor;outline-offset:5px}
.msh-view{display:inline-flex;align-items:center;justify-content:center;gap:12px;min-height:36px;padding:7px 15px;border:1px solid #f5f0e655;border-radius:30px;color:var(--msh-paper);background:#0b14201f;font-size:12px;font-weight:550}
.msh-view:hover{background:#f5f0e622}
.msh-frame{width:12px;height:12px;background:linear-gradient(currentColor,currentColor) top left/5px 1.5px,linear-gradient(currentColor,currentColor) top left/1.5px 5px,linear-gradient(currentColor,currentColor) bottom right/5px 1.5px,linear-gradient(currentColor,currentColor) bottom right/1.5px 5px;background-repeat:no-repeat}
.msh-bottom{z-index:11;position:absolute;left:0;right:0;bottom:0;display:flex;align-items:center;justify-content:flex-end;gap:16px;padding-inline:var(--msh-margin);height:calc(78px + env(safe-area-inset-bottom,0px));padding-bottom:env(safe-area-inset-bottom,0px);background:linear-gradient(0deg,#141a2bd9,#141a2b00)}
.msh-bottom::before{content:"";position:absolute;top:0;left:var(--msh-margin);right:var(--msh-margin);border-top:1px solid #f2eee563}
.msh-cue,.msh-depths,.msh-stops,.msh-count{display:flex;align-items:center}
.msh-cue{gap:10px;font-size:12px;font-weight:550;white-space:nowrap}
.msh-arrow{font-size:19px;font-weight:400;line-height:1}
.msh-arrow[data-up="true"]{transform:rotate(180deg)}
.msh-depths{gap:18px}
.msh-count{gap:7px;font:400 11px/1.2 ui-monospace,"SFMono-Regular",Consolas,monospace;font-variant-numeric:tabular-nums}
.msh-count b{font-weight:700}.msh-count span{opacity:.6}
.msh-name{font-size:12px;font-weight:550;min-width:74px}
.msh-stop{position:relative;display:grid;place-items:center;border:0;background:none;color:var(--msh-paper);width:34px;min-height:44px;padding:2px}
.msh-bar{width:100%;height:3px;background:#f5f0e657;transition:height .15s}
.msh-stop[data-in="true"] .msh-bar{background:var(--msh-paper)}
.msh-stop:is(:hover,:focus-visible,[aria-current]) .msh-bar{height:5px}
.msh-tip{display:none;position:absolute;bottom:100%;left:50%;transform:translateX(-50%);white-space:nowrap;padding:5px 8px;border-radius:3px;background:#202634;color:#fff9ef;font-size:11px}
.msh-stop:is(:hover,:focus-visible) .msh-tip{display:block}
.msh-stop:last-child .msh-tip{left:auto;right:0;transform:none}
@media (max-width:899px){
  .msh-card{left:10px;right:10px;margin:0;width:auto;top:calc(var(--msh-offset,0px) + 8px);bottom:66px;border-radius:22px}
  .msh-view{display:none}
  .msh-viewport{--msh-bar:66px}
  .msh-bottom{height:calc(60px + env(safe-area-inset-bottom,0px));padding-inline:16px}
  .msh-bottom::before{left:16px;right:16px}
  .msh-cue span:last-child,.msh-name{display:none}
  .msh-depths{gap:10px}.msh-stop{width:28px}
}
/* flat (see FLAT_QUERY): no pinned stage, no curtains, no bottom bar. The slides are cards one after another
   and the browser scrolls the page. !important beats the inline poses the deck writes when it is running. */
@media (max-width:899px){
  .msh-deck{height:auto!important}
  .msh-viewport{position:static;height:auto;overflow:visible;isolation:auto}
  .msh-art,.msh-overlay,.msh-curtain{display:none}
  .msh-cards{position:static;z-index:auto;display:grid;gap:26px;padding:14px 10px calc(28px + env(safe-area-inset-bottom,0px));pointer-events:auto}
  .msh-card,.msh-card[data-off="true"]{position:relative;inset:auto;margin:0;width:auto;transform:none!important;opacity:1!important;pointer-events:auto}
  .msh-card__scroll{position:static;overflow:visible;-webkit-mask-image:none!important;mask-image:none!important}
  .msh-card__body{min-height:0;display:block}
}
@media (max-aspect-ratio:1/2) and (max-width:600px){
  .msh-art{top:calc(50% - 72vw + 20px);bottom:auto;height:144vw;overflow:hidden}
  .msh-plane img{object-position:var(--msh-phone-focus,50% 50%)}
}
@media (prefers-reduced-motion:reduce){.msh-bar{transition:none}.msh-ch{transition:none!important;transform:none!important;opacity:1!important}.msh-curtain__arrow{animation:none}.msh-curtain__face>*{transition:none}}
`;
