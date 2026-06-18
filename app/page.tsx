'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Clock } from '@/components/Clock';
import { Weather } from '@/components/Weather';
import { Notes } from '@/components/Notes';
import { CommandBar } from '@/components/CommandBar';

const BOOT_LINES = [
  '> initializing OS kernel…',
  '> mounting /dev/personal … ok',
  '> establishing telemetry uplink … ok',
  '> loading widgets: chrono, atmosphere, memory, nav … ok',
  '> SYSTEM READY',
];

export default function Page() {
  const [booted, setBooted] = useState(false);

  useEffect(() => {
    // short boot sequence on first load
    const t = setTimeout(() => setBooted(true), 2200);
    return () => clearTimeout(t);
  }, []);

  return (
    <main className="relative min-h-screen px-4 py-6 md:px-8 md:py-10">
      <AnimatePresence mode="wait">
        {!booted ? (
          <BootScreen key="boot" />
        ) : (
          <motion.div
            key="os"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
          >
            <Header />
            <Dashboard />
            <Footer />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

function BootScreen() {
  const [lines, setLines] = useState<string[]>([]);

  useEffect(() => {
    let i = 0;
    let active = true;
    const id = setInterval(() => {
      if (!active) return;
      if (i < BOOT_LINES.length) {
        const next = BOOT_LINES[i];
        if (typeof next === 'string') {
          setLines((l) => [...l, next]);
        }
        i++;
      } else {
        clearInterval(id);
      }
    }, 320);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, []);

  return (
    <motion.div
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="flex min-h-screen flex-col items-center justify-center"
    >
      <div className="mono w-full max-w-md space-y-1 px-4 text-sm">
        {lines.filter((l): l is string => typeof l === 'string').map((l, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            className={typeof l === 'string' && l.includes('READY') ? 'text-accent' : 'text-muted'}
          >
            {l}
          </motion.div>
        ))}
        <span className="blink text-accent">█</span>
      </div>
    </motion.div>
  );
}

function Header() {
  return (
    <header className="mx-auto mb-8 flex max-w-6xl items-center justify-between">
      <div className="flex items-center gap-3">
        <span className="pulse-dot inline-block h-2 w-2 rounded-full bg-accent" />
        <div>
          <h1 className="font-display text-lg font-semibold tracking-tight">
            RAIGARDAS<span className="text-accent">/</span>OS
          </h1>
          <p className="mono text-[10px] tracking-widest text-muted">PERSONAL COMMAND CENTER · v1.0</p>
        </div>
      </div>
      <div className="hidden items-center gap-4 mono text-[10px] tracking-widest text-muted md:flex">
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-accent pulse-dot" /> ONLINE
        </span>
        <a href="/" className="transition-colors hover:text-accent">← BACK TO PORTFOLIO</a>
      </div>
    </header>
  );
}

function Dashboard() {
  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 md:grid-cols-3">
      {/* Clock spans full width on top */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="md:col-span-3"
      >
        <Clock />
      </motion.div>

      {/* Weather + Notes side by side */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="md:col-span-1"
      >
        <Weather />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        className="md:col-span-2"
      >
        <Notes />
      </motion.div>

      {/* Command bar — replaces the old link grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="md:col-span-3"
      >
        <CommandBar />
      </motion.div>
    </div>
  );
}

function Footer() {
  return (
    <footer className="mx-auto mt-10 max-w-6xl">
      <div className="flex flex-col items-center justify-between gap-2 border-t border-border pt-6 mono text-[10px] tracking-widest text-muted/60 md:flex-row">
        <span>RAIGARDAS/OS · BUILT WITH NEXT.JS</span>
        <span>ALL DATA STORED LOCALLY · NO TRACKING</span>
        <span>{new Date().getFullYear()}</span>
      </div>
    </footer>
  );
}
