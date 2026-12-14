'use client';

import { useState } from 'react';
import { EMAIL_ADDRESS } from './content';

// Copies the address, then says so for two seconds. The live region reads the change out.
export default function CopyEmail({ className = 'btn btn--secondary' }: { className?: string }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS);
      setDone(true);
      window.setTimeout(() => setDone(false), 2000);
    } catch {
      window.location.href = `mailto:${EMAIL_ADDRESS}`;
    }
  };
  return (
    <button type="button" className={className} onClick={copy}>
      <span aria-live="polite">{done ? 'Address copied' : 'Copy the address'}</span>
    </button>
  );
}
