'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Panel } from './Clock';

interface Note {
  id: string;
  text: string;
  ts: number;
}

const STORAGE_KEY = 'os-notes-v1';

/**
 * Quick notes — persists to localStorage. Type, Enter to save, click to delete.
 */
export function Notes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setNotes(JSON.parse(raw));
    } catch { /* ignore */ }
  }, []);

  const persist = (next: Note[]) => {
    setNotes(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const add = () => {
    const text = draft.trim();
    if (!text) return;
    persist([{ id: crypto.randomUUID(), text, ts: Date.now() }, ...notes].slice(0, 12));
    setDraft('');
  };

  const remove = (id: string) => persist(notes.filter((n) => n.id !== id));

  return (
    <Panel label="● MEMORY · QUICK NOTES" accent="var(--accent)" className="flex flex-col">
      <div className="flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
          placeholder="Capture a thought…"
          className="mono flex-1 rounded-lg border border-border bg-white/[0.03] px-3 py-2 text-sm text-fg outline-none transition-colors placeholder:text-muted/50 focus:border-accent/50"
        />
        <button onClick={add} className="btn-ghost">SAVE</button>
      </div>

      <div className="mt-4 flex-1 space-y-2 overflow-y-auto" style={{ maxHeight: 220 }}>
        <AnimatePresence initial={false}>
          {notes.length === 0 && (
            <div className="py-6 text-center text-xs text-muted/50">
              No notes yet. Stored locally on this device.
            </div>
          )}
          {notes.map((n) => (
            <motion.div
              key={n.id}
              layout
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.25 }}
              onClick={() => remove(n.id)}
              className="group flex cursor-pointer items-start gap-3 rounded-lg border border-border/60 bg-white/[0.02] px-3 py-2 transition-colors hover:border-accent/40 hover:bg-white/[0.04]"
            >
              <span className="mt-1 text-[9px] text-muted">{timeAgo(n.ts)}</span>
              <span className="flex-1 text-sm text-fg/90">{n.text}</span>
              <span className="mono text-[9px] text-muted opacity-0 transition-opacity group-hover:opacity-100">DEL</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Panel>
  );
}

function timeAgo(ts: number): string {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return 'now';
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  return `${Math.floor(s / 86400)}d`;
}
