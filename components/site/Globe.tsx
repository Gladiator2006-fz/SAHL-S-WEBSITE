'use client';
// The ticket's little world: land drifting past, meridians turning, a paper plane going round.
// All motion is CSS, so it rests when motion is turned down. It also rests while it is off screen: these are
// SVG transforms, which the browser re-styles and lays out on the main thread every frame, and on a phone
// that was a cost paid on every scroll, however far from the ticket.
import { useEffect, useRef } from 'react';

const LAND = 'M6 30c5-6 13-7 17-3s-1 7 3 10-2 9-7 6-4-7-9-7-7-2-4-6zM24 52c6-3 12 1 11 7s-5 7-6 12-6 4-6-2-6-7-4-12zM40 27c5-4 15-5 20-1s-2 6-5 8 3 8-2 11-8-2-9-7-8-7-4-11zM50 60c4-2 9 0 9 4s-6 6-9 3-3-5 0-7z';

export default function Globe() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    // `data-live` is what lets the CSS run the animations (see .globe in globals.css)
    const io = new IntersectionObserver(([entry]) => svg.toggleAttribute('data-live', entry.isIntersecting));
    io.observe(svg);
    return () => io.disconnect();
  }, []);

  return (
    <svg ref={ref} className="globe" viewBox="0 0 100 100" aria-hidden="true">
      <clipPath id="globe-disc"><circle cx="50" cy="50" r="32" /></clipPath>
      <circle className="globe__sea" cx="50" cy="50" r="32" />
      <g clipPath="url(#globe-disc)">
        <g className="globe__land">
          {[0, 64, 128].map((x) => <path key={x} d={LAND} transform={`translate(${x} 4)`} />)}
        </g>
      </g>
      <g className="globe__lines">
        <circle cx="50" cy="50" r="32" />
        <path d="M18 50h64M22 34h56M22 66h56" />
        {[0, 1, 2].map((i) => <ellipse key={i} className="globe__meridian" cx="50" cy="50" rx="32" ry="32" style={{ animationDelay: `${-i * 2}s` }} />)}
      </g>
      <circle className="globe__orbit" cx="50" cy="50" r="43" />
      <g className="globe__plane">
        <path d="M44 3l14 4-14 4 3-4z" />
      </g>
    </svg>
  );
}
