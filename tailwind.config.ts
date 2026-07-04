import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Türkan Emlak marka renkleri
        base: {
          DEFAULT: '#0a0a0a', // ana siyah zemin (dark mode)
          light: '#ffffff',   // ana zemin (light mode)
        },
        gold: {
          DEFAULT: '#c9a961', // vurgu / buton / link
          light: '#e0c78a',
          dark: '#a8894f',
        },
        gray: {
          panel: '#1a1a1a',
          card: '#2a2a2a',
          muted: '#9ca3af',
        },
      },
      fontFamily: {
        heading: ['var(--font-playfair)', 'serif'],
        body: ['var(--font-inter)', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
