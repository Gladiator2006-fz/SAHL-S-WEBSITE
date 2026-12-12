import { findPhoto } from './Photo';

// The figure on the riverbank whose thoughts rise into the sky. With public/photos/figure.png (a cut-out of
// Sahl, transparent background) it shows him; until then a seated silhouette, seen from behind and looking
// up, its edges roughened like paint. .figure__head marks where the thoughts start (LivingPaint reads it).
export default function Figure() {
  const photo = findPhoto('figure');
  if (photo) {
    return (
      <div className="figure figure--photo" aria-hidden="true">
        <img src={photo} alt="" decoding="async" />
        <span className="figure__head figure__head--photo" />
      </div>
    );
  }
  return (
    <svg className="figure" viewBox="0 0 240 300" aria-hidden="true">
      <defs>
        <filter id="paint-edge" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="7" />
        </filter>
        <linearGradient id="rim" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0.62" stopColor="#141726" />
          <stop offset="1" stopColor="#4a3a3a" />
        </linearGradient>
      </defs>
      <g filter="url(#paint-edge)" fill="url(#rim)">
        {/* back and shoulders, seated on the bank */}
        <path d="M22 300 C18 236 30 182 60 150 C76 133 98 124 122 123 C150 122 172 133 188 154 C210 184 220 236 226 300 Z" />
        {/* neck */}
        <path d="M104 132 C104 116 108 104 118 100 C130 98 140 104 142 120 L144 134 Z" />
        {/* head, tilted up towards the sky */}
        <ellipse className="figure__head" cx="128" cy="76" rx="30" ry="34" transform="rotate(-14 128 76)" />
        {/* hair */}
        <path d="M98 70 C96 46 112 34 132 36 C152 38 162 52 158 70 C150 58 138 52 124 54 C112 56 104 62 98 70 Z" />
      </g>
    </svg>
  );
}
