'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Panel } from './Clock';

/**
 * Cmd+K command bar — Spotlight/Raycast style.
 * - Press Cmd/Ctrl+K anywhere to open
 * - Type to fuzzy-filter links + quick actions
 * - Enter to run, arrows to navigate, Esc to close
 * Replaces the static link grid with something genuinely fast.
 */

type Action = {
  id: string;
  label: string;
  hint: string;
  group: 'Navigate' | 'Search' | 'System';
  keywords?: string;
  run: () => void;
};

const LINKS = [
  { name: 'GitHub', url: 'https://github.com', tag: 'DEV' },
  { name: 'Discord', url: 'https://discord.com/app', tag: 'CHAT' },
  { name: 'Gmail', url: 'https://mail.google.com', tag: 'MAIL' },
  { name: 'YouTube', url: 'https://youtube.com', tag: 'MEDIA' },
  { name: 'MDN Docs', url: 'https://developer.mozilla.org', tag: 'REF' },
  { name: 'ChatGPT', url: 'https://chat.openai.com', tag: 'AI' },
  { name: 'n8n', url: 'https://n8n.io', tag: 'AUTO' },
  { name: 'Vercel', url: 'https://vercel.com/dashboard', tag: 'DEPLOY' },
];

export function CommandBar() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Build the action list
  const actions = useMemo<Action[]>(() => {
    const nav: Action[] = LINKS.map((l) => ({
      id: `nav-${l.name}`,
      label: l.name,
      hint: l.tag,
      group: 'Navigate',
      keywords: `${l.name} ${l.tag}`.toLowerCase(),
      run: () => window.open(l.url, '_blank', 'noopener'),
    }));

    const search: Action[] = [
      {
        id: 'search-google',
        label: 'Search Google',
        hint: 'WEB',
        group: 'Search',
        run: () => window.open(`https://google.com/search?q=${encodeURIComponent(query)}`, '_blank', 'noopener'),
      },
      {
        id: 'search-github',
        label: 'Search GitHub',
        hint: 'CODE',
        group: 'Search',
        run: () => window.open(`https://github.com/search?q=${encodeURIComponent(query)}`, '_blank', 'noopener'),
      },
      {
        id: 'search-yt',
        label: 'Search YouTube',
        hint: 'VIDEO',
        group: 'Search',
        run: () => window.open(`https://youtube.com/results?search_query=${encodeURIComponent(query)}`, '_blank', 'noopener'),
      },
    ];

    const system: Action[] = [
      { id: 'sys-reload', label: 'Reload OS', hint: 'REFRESH', group: 'System', run: () => location.reload() },
      {
        id: 'sys-notes',
        label: 'Focus quick notes',
        hint: 'WIDGET',
        group: 'System',
        run: () => {
          const el = document.querySelector('textarea, input[type="text"]');
          (el as HTMLElement | null)?.focus();
        },
      },
    ];

    return [...nav, ...search, ...system];
  }, [query]);

  // Filter by query (fuzzy: simple includes on label + keywords)
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.keywords?.includes(q) ||
        a.group.toLowerCase().includes(q)
    );
  }, [actions, query]);

  // Global hotkey: Cmd/Ctrl+K
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Focus input + reset when opening
  useEffect(() => {
    if (open) {
      setQuery('');
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  // Reset active when filter changes
  useEffect(() => {
    setActive(0);
  }, [query]);

  // Group the filtered results for display
  const grouped = useMemo(() => {
    const g: Record<string, Action[]> = {};
    filtered.forEach((a) => {
      (g[a.group] ||= []).push(a);
    });
    return g;
  }, [filtered]);

  const runActive = () => {
    const a = filtered[active];
    if (a) {
      a.run();
      setOpen(false);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      runActive();
    }
  };

  // running index across groups for active highlighting
  let flatIndex = -1;

  return (
    <>
      {/* Trigger widget (also a hint to press Cmd+K) */}
      <Panel label="● COMMAND · PRESS ⌘K" accent="var(--accent)">
        <button
          onClick={() => setOpen(true)}
          className="group flex w-full items-center gap-3 rounded-xl border border-border bg-white/[0.02] px-4 py-3 text-left transition-colors hover:border-accent/40"
        >
          <span className="text-muted transition-colors group-hover:text-accent">⌕</span>
          <span className="mono flex-1 text-sm text-muted">Search or run a command…</span>
          <kbd className="mono rounded border border-border bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-muted">⌘K</kbd>
        </button>
      </Panel>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-[100] flex items-start justify-center px-4 pt-[15vh]"
            onClick={() => setOpen(false)}
            onKeyDown={onKeyDown}
          >
            {/* backdrop */}
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

            {/* palette */}
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="panel relative w-full max-w-xl overflow-hidden p-0"
              style={{ borderColor: 'rgba(0,255,198,0.2)' }}
            >
              {/* input row */}
              <div className="flex items-center gap-3 border-b border-border px-4 py-3">
                <span className="text-accent">⌕</span>
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Type a command or search…"
                  className="mono flex-1 bg-transparent text-sm text-fg outline-none placeholder:text-muted/50"
                />
                <kbd className="mono rounded border border-border bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-muted">ESC</kbd>
              </div>

              {/* results */}
              <div className="max-h-[50vh] overflow-y-auto py-2">
                {filtered.length === 0 && (
                  <div className="px-4 py-6 text-center text-sm text-muted">No matches for "{query}"</div>
                )}
                {Object.entries(grouped).map(([group, items]) => (
                  <div key={group} className="mb-1">
                    <div className="mono px-4 py-1 text-[9px] tracking-[0.22em] uppercase text-muted/60">
                      {group}
                    </div>
                    {items.map((a) => {
                      flatIndex++;
                      const isActive = flatIndex === active;
                      const idx = flatIndex;
                      return (
                        <button
                          key={a.id}
                          onMouseEnter={() => setActive(idx)}
                          onClick={() => {
                            a.run();
                            setOpen(false);
                          }}
                          className="flex w-full items-center gap-3 px-4 py-2 text-left transition-colors"
                          style={{
                            background: isActive ? 'rgba(0,255,198,0.08)' : 'transparent',
                          }}
                        >
                          <span
                            className="mono text-[9px] tracking-widest"
                            style={{ color: isActive ? 'var(--accent)' : 'var(--muted)', minWidth: 40 }}
                          >
                            {a.hint}
                          </span>
                          <span
                            className="flex-1 text-sm"
                            style={{ color: isActive ? 'var(--accent)' : 'var(--fg)' }}
                          >
                            {a.label}
                          </span>
                          {isActive && <span className="text-accent">↵</span>}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>

              {/* footer */}
              <div className="flex items-center justify-between border-t border-border px-4 py-2 mono text-[9px] tracking-widest text-muted/60">
                <span>↑↓ NAVIGATE · ↵ RUN</span>
                <span>{filtered.length} RESULTS</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
