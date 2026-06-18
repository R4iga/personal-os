'use client';

import { motion } from 'framer-motion';
import { Panel } from './Clock';

/**
 * Link/command grid — daily shortcuts. Edit LINKS below to customize.
 */
const LINKS = [
  { name: 'GitHub', url: 'https://github.com', tag: 'DEV', icon: '◆' },
  { name: 'Discord', url: 'https://discord.com/app', tag: 'CHAT', icon: '◈' },
  { name: 'Gmail', url: 'https://mail.google.com', tag: 'MAIL', icon: '✉' },
  { name: 'YouTube', url: 'https://youtube.com', tag: 'MEDIA', icon: '▶' },
  { name: 'Docs', url: 'https://developer.mozilla.org', tag: 'REF', icon: '☰' },
  { name: 'ChatGPT', url: 'https://chat.openai.com', tag: 'AI', icon: '✦' },
  { name: 'n8n', url: 'https://n8n.io', tag: 'AUTO', icon: '⬡' },
  { name: 'Vercel', url: 'https://vercel.com/dashboard', tag: 'DEPLOY', icon: '▲' },
];

export function LinkGrid() {
  return (
    <Panel label="● NAVIGATION · SHORTCUTS" accent="var(--accent-2)">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {LINKS.map((l, i) => (
          <motion.a
            key={l.name}
            href={l.url}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
            whileHover={{ y: -3 }}
            className="group flex flex-col items-center justify-center gap-1 rounded-xl border border-border bg-white/[0.02] py-4 transition-colors hover:border-accent/40 hover:bg-white/[0.05]"
          >
            <span className="text-xl text-muted transition-colors group-hover:text-accent">{l.icon}</span>
            <span className="text-xs font-medium text-fg/80 group-hover:text-fg">{l.name}</span>
            <span className="mono text-[8px] tracking-widest text-muted/60">{l.tag}</span>
          </motion.a>
        ))}
      </div>
    </Panel>
  );
}
