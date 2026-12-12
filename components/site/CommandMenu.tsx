'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { EMAIL, EMAIL_ADDRESS, GITHUB, LINKEDIN } from './content';

// Ctrl+K / ⌘K: jump to a section, copy the email, open a profile. Also opened by the nav's button.
type Item = { id: string; label: string; hint: string; run: () => void | Promise<void> };

const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });

export default function CommandMenu({ startOpen = false }: { startOpen?: boolean }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [note, setNote] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const reduce = useReducedMotion();

  const items: Item[] = useMemo(() => [
    { id: 'journey', label: 'Read the journey', hint: 'Section', run: () => go('journey') },
    { id: 'work', label: 'See the work', hint: 'Section', run: () => go('work') },
    { id: 'wins', label: 'See hackathon wins', hint: 'Section', run: () => go('wins') },
    { id: 'tools', label: 'See the toolbox', hint: 'Section', run: () => go('tools') },
    { id: 'contact', label: 'Get in touch', hint: 'Section', run: () => go('contact') },
    { id: 'copy', label: 'Copy email address', hint: EMAIL_ADDRESS, run: async () => { await navigator.clipboard.writeText(EMAIL_ADDRESS); setNote('Email address copied'); } },
    { id: 'mail', label: 'Write an email', hint: 'Opens your mail app', run: () => { location.href = EMAIL; } },
    { id: 'github', label: 'Open GitHub', hint: 'Gladiator2006-fz', run: () => { window.open(GITHUB, '_blank', 'noopener'); } },
    { id: 'linkedin', label: 'Open LinkedIn', hint: 'sahl-anser', run: () => { window.open(LINKEDIN, '_blank', 'noopener'); } },
  ], []);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? items.filter((i) => (i.label + ' ' + i.hint).toLowerCase().includes(q)) : items;
  }, [items, query]);

  const show = useCallback(() => {
    opener.current = document.activeElement as HTMLElement | null;
    setQuery(''); setActive(0); setNote(''); setOpen(true);
  }, []);
  const hide = useCallback(() => {
    setOpen(false);
    opener.current?.focus?.();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open ? hide() : show(); }
    };
    const onOpen = () => show();
    addEventListener('keydown', onKey);
    addEventListener('open-command-menu', onOpen);
    return () => { removeEventListener('keydown', onKey); removeEventListener('open-command-menu', onOpen); };
  }, [open, show, hide]);

  useEffect(() => { if (open) requestAnimationFrame(() => input.current?.focus()); }, [open]);
  // loaded by CommandHost on the first request: open at once for that request
  useEffect(() => { if (startOpen) show(); }, [startOpen, show]);

  const run = async (item: Item | undefined) => {
    if (!item) return;
    try { await item.run(); } catch { setNote('That did not work here. The address is ' + EMAIL_ADDRESS); return; }
    if (item.id === 'copy') setTimeout(hide, 900); else hide();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); hide(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(shown.length - 1, a + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); run(shown[active]); }
    else if (e.key === 'Tab') { e.preventDefault(); }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="cmd"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.18 }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) hide(); }}
        >
          <motion.div
            className="cmd__panel"
            role="dialog"
            aria-modal="true"
            aria-label="Quick menu"
            initial={reduce ? false : { opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: reduce ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
            onKeyDown={onKeyDown}
          >
            <label className="cmd__label" htmlFor="cmd-q">Go to, copy or open</label>
            <input
              id="cmd-q"
              ref={input}
              className="cmd__input"
              placeholder="Type to filter"
              autoComplete="off"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setActive(0); }}
              role="combobox"
              aria-expanded="true"
              aria-controls="cmd-list"
              aria-activedescendant={shown[active] ? `cmd-${shown[active].id}` : undefined}
            />
            <ul className="cmd__list" id="cmd-list" role="listbox" aria-label="Actions">
              {shown.map((item, i) => (
                <li
                  key={item.id}
                  id={`cmd-${item.id}`}
                  role="option"
                  aria-selected={i === active}
                  className="cmd__item"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => run(item)}
                >
                  <span>{item.label}</span>
                  <span className="cmd__hint">{item.hint}</span>
                </li>
              ))}
              {shown.length === 0 && <li className="cmd__empty">Nothing matches. Try “email” or “work”.</li>}
            </ul>
            <p className="cmd__note" role="status">{note}</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
