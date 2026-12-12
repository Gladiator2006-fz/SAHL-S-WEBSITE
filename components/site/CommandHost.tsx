'use client';

import { useEffect, useState, type ComponentType } from 'react';

// A tiny listener that loads the command menu (and its animation library) the first time it is asked for:
// Ctrl+K / ⌘K, or the nav's button. Nothing of the menu is downloaded with the page.
export default function CommandHost() {
  const [Menu, setMenu] = useState<ComponentType<{ startOpen?: boolean }> | null>(null);

  useEffect(() => {
    if (Menu) return;
    const load = (e?: Event) => {
      if (e instanceof KeyboardEvent) {
        if (!((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) return;
        e.preventDefault();
      }
      removeEventListener('keydown', load);
      removeEventListener('open-command-menu', load);
      import('./CommandMenu').then((m) => setMenu(() => m.default));
    };
    addEventListener('keydown', load);
    addEventListener('open-command-menu', load);
    return () => { removeEventListener('keydown', load); removeEventListener('open-command-menu', load); };
  }, [Menu]);

  return Menu ? <Menu startOpen /> : null;
}

export function CommandButton({ className = '' }: { className?: string }) {
  return (
    <button type="button" className={`cmdbtn ${className}`} onClick={() => dispatchEvent(new Event('open-command-menu'))}>
      <span className="cmdbtn__label">Quick menu</span>
      <kbd className="cmdbtn__kbd"><span className="sr">shortcut </span>Ctrl K</kbd>
    </button>
  );
}
