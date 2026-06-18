'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

/**
 * Centerpiece widget — big animated clock + date + uptime.
 * Timezone: Europe/Vilnius.
 */
export function Clock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!now) {
    return (
      <Panel label="● CHRONO" accent="var(--accent)">
        <div className="mono text-5xl text-muted">--:--:--</div>
      </Panel>
    );
  }

  const time = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZone: 'Europe/Vilnius',
  }).format(now);

  const date = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(now);

  // seconds-of-day progress
  const secondsOfDay =
    now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const dayPct = (secondsOfDay / 86400) * 100;

  return (
    <Panel label="● CHRONO · LOCAL TIME" accent="var(--accent)" className="flex flex-col justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        className="mono text-5xl font-medium tracking-tight md:text-7xl"
        style={{ color: 'var(--accent)', textShadow: '0 0 30px rgba(0,255,198,0.4)' }}
      >
        {time}
        <span className="blink ml-1 text-accent">_</span>
      </motion.div>

      <div className="mt-3 text-sm text-muted">{date}</div>
      <div className="mt-1 mono text-[11px] tracking-wider text-muted/70">
        VILNIUS · UTC+3 · DAY {Math.floor(dayPct)}% COMPLETE
      </div>

      {/* Day progress bar */}
      <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-border">
        <motion.div
          className="h-full rounded-full"
          style={{
            width: `${dayPct}%`,
            background: 'linear-gradient(90deg, var(--accent-2), var(--accent))',
          }}
        />
      </div>
    </Panel>
  );
}

export function Panel({
  children,
  label,
  accent = 'var(--accent)',
  className = '',
}: {
  children: React.ReactNode;
  label?: string;
  accent?: string;
  className?: string;
}) {
  return (
    <div className={`panel p-5 ${className}`}>
      {label && (
        <div className="mb-4 flex items-center gap-2">
          <span className="pulse-dot inline-block h-1.5 w-1.5 rounded-full" style={{ background: accent }} />
          <span className="panel-label">{label}</span>
        </div>
      )}
      {children}
    </div>
  );
}
