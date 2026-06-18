import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}', './src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        bg: '#05070d',
        panel: '#0a0e18',
        border: '#161c2e',
        fg: '#e6ecff',
        muted: '#6b7794',
        accent: '#00ffc6',
        'accent-2': '#5b8cff',
        warn: '#ffb347',
      },
      fontFamily: {
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 40px -10px rgba(0,255,198,0.35)',
        'glow-blue': '0 0 40px -10px rgba(91,140,255,0.4)',
      },
    },
  },
  plugins: [],
};

export default config;
