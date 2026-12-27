import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // ─── Semantic tokens — switch via CSS variables ──────────────
        ground:  'var(--color-ground)',
        surface: 'var(--color-surface)',
        ink:     'var(--color-ink)',
        muted:   'var(--color-muted)',
        line:    'var(--color-line)',
        hover:   'var(--color-hover)',

        // ─── Brand ───────────────────────────────────────────────────
        brand: { DEFAULT: '#D62A6E', deep: 'var(--color-brand-deep)', press: '#B51C5B', light: 'var(--color-brand-light)' },

        // ─── Category colors (vibrant, readable on both modes) ───────
        sci:    '#7C5FFF',
        tech:   '#0B7FAB',
        engr:   '#BF5F00',
        envi:   '#0E8558',
        soci:   '#B0369A',
        health: '#E63946',
        agri:   '#4D7C0F',
        arts:   '#8B5CF6',

        alert: '#F04455',
      },
      fontFamily: {
        sans:    ['var(--font-body)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'var(--font-body)', 'sans-serif'],
      },
      borderRadius: { card: '12px' },
      boxShadow: {
        lift: 'var(--shadow-lift)',
      },
    },
  },
  plugins: [],
};
export default config;
