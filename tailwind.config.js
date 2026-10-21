/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        serif: ['"Fraunces"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        ink: {
          50: '#f6f7f9',
          100: '#eceef2',
          200: '#d5d9e2',
          300: '#b0b8c7',
          400: '#828da3',
          500: '#5f6b82',
          600: '#475268',
          700: '#363f52',
          800: '#262d3d',
          900: '#1a2030',
          950: '#0f1320',
        },
        amberx: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
        },
        brand: {
          50: '#eef6ff',
          100: '#d9ebff',
          200: '#bcdcff',
          300: '#8ec6ff',
          400: '#59a6ff',
          500: '#3385fb',
          600: '#1d66f0',
          700: '#1551dc',
          800: '#1742b3',
          900: '#1a3c8d',
          950: '#142657',
        },
        emeraldx: {
          400: '#34d399',
          500: '#10b981',
          600: '#059669',
        },
        rosx: {
          400: '#fb7185',
          500: '#f43f5e',
          600: '#e11d48',
        },
      },
      boxShadow: {
        soft: '0 1px 2px rgba(15,19,32,0.04), 0 8px 24px -8px rgba(15,19,32,0.08)',
        lift: '0 2px 4px rgba(15,19,32,0.05), 0 20px 40px -12px rgba(15,19,32,0.18)',
        glow: '0 0 0 1px rgba(245,158,11,0.3), 0 8px 30px -6px rgba(245,158,11,0.45)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'pulse-amber': {
          '0%': { backgroundColor: 'rgba(252,211,77,0.0)' },
          '30%': { backgroundColor: 'rgba(252,211,77,0.55)' },
          '100%': { backgroundColor: 'rgba(252,211,77,0.18)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'spin-slow': {
          to: { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.4s ease both',
        'pulse-amber': 'pulse-amber 1.6s ease-out both',
        shimmer: 'shimmer 1.4s linear infinite',
        'spin-slow': 'spin-slow 1.1s linear infinite',
      },
    },
  },
  plugins: [],
};
