'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Panel } from './Clock';

interface WeatherData {
  temp: number;
  feels: number;
  desc: string;
  icon: string;
  humidity: number;
  wind: number;
  city: string;
}

/**
 * Live weather for Vilnius via Open-Meteo (free, no API key needed).
 * Falls back gracefully if the fetch fails.
 */
export function Weather() {
  const [data, setData] = useState<WeatherData | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const lat = 54.6892;
    const lon = 25.2798;
    fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m`
    )
      .then((r) => r.json())
      .then((d) => {
        const c = d.current;
        if (!c) throw new Error('no data');
        setData({
          temp: Math.round(c.temperature_2m),
          feels: Math.round(c.apparent_temperature),
          desc: codeToText(c.weather_code),
          icon: codeToIcon(c.weather_code),
          humidity: c.relative_humidity_2m,
          wind: Math.round(c.wind_speed_10m),
          city: 'Vilnius',
        });
      })
      .catch(() => setError(true));
  }, []);

  return (
    <Panel label="● ATMOSPHERE · WEATHER" accent="var(--accent-2)">
      {error ? (
        <div className="text-sm text-muted">Signal unavailable</div>
      ) : !data ? (
        <div className="mono text-sm text-muted">Fetching telemetry…</div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="text-4xl font-light" style={{ color: 'var(--accent)' }}>
                {data.temp}°
              </div>
              <div className="text-xs text-muted">{data.city} · {data.desc}</div>
            </div>
            <div className="text-4xl">{data.icon}</div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 mono text-[11px]">
            <Stat label="FEELS" value={`${data.feels}°`} />
            <Stat label="HUMID" value={`${data.humidity}%`} />
            <Stat label="WIND" value={`${data.wind}km/h`} />
          </div>
        </motion.div>
      )}
    </Panel>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-white/[0.02] px-2 py-2 text-center">
      <div className="text-[9px] tracking-widest text-muted">{label}</div>
      <div className="mt-0.5 text-fg">{value}</div>
    </div>
  );
}

function codeToText(code: number): string {
  const map: Record<number, string> = {
    0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
    45: 'Foggy', 48: 'Rime fog', 51: 'Light drizzle', 53: 'Drizzle',
    55: 'Heavy drizzle', 61: 'Light rain', 63: 'Rain', 65: 'Heavy rain',
    71: 'Light snow', 73: 'Snow', 75: 'Heavy snow', 77: 'Snow grains',
    80: 'Rain showers', 81: 'Showers', 82: 'Violent showers',
    85: 'Snow showers', 86: 'Heavy snow showers',
    95: 'Thunderstorm', 96: 'Storm w/ hail', 99: 'Severe storm',
  };
  return map[code] ?? 'Unknown';
}

function codeToIcon(code: number): string {
  if (code === 0) return '☀️';
  if (code <= 2) return '🌤️';
  if (code === 3) return '☁️';
  if (code <= 48) return '🌫️';
  if (code <= 65) return '🌧️';
  if (code <= 77 || code <= 86) return '🌨️';
  return '⛈️';
}
