'use client';

import { useEffect, useRef, useState, type ComponentType } from 'react';
import { EMAIL_ADDRESS } from './content';

// The contact section's copy button: SmoothUI's ButtonCopy (from the @smoothui registry), loaded only when the
// contact section comes near, so its animation library is not part of the page's first load. Until then a
// plain button of the same size does the same job.
type CopyProps = { className?: string; loadingDuration?: number; onCopy?: () => Promise<void> };

const copy = async () => { await navigator.clipboard.writeText(EMAIL_ADDRESS); };

export default function EmailCopy() {
  const ref = useRef<HTMLSpanElement>(null);
  const [Smooth, setSmooth] = useState<ComponentType<CopyProps> | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      import('@/components/smoothui/button-copy').then((m) => setSmooth(() => m.default));
    }, { rootMargin: '600px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <span ref={ref} className="emailcopy-slot">
      {Smooth ? (
        <Smooth className="emailcopy" loadingDuration={350} onCopy={copy} />
      ) : (
        <button type="button" className="emailcopy emailcopy--plain" aria-label="Copy email address" onClick={() => { copy().catch(() => {}); }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="8" y="8" width="14" height="14" rx="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" /></svg>
        </button>
      )}
    </span>
  );
}
