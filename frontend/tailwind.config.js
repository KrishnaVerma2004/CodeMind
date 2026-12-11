/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        midnight: {
          950: '#030712',
          900: '#060B18',
          800: '#0B132B',
          700: '#152243',
        },
        glass: {
          surface: 'rgba(15, 23, 42, 0.65)',
          panel: 'rgba(20, 30, 55, 0.55)',
          border: 'rgba(255, 255, 255, 0.08)',
          'border-hover': 'rgba(255, 255, 255, 0.18)',
          highlight: 'rgba(255, 255, 255, 0.05)',
        },
        cyan: {
          400: '#22d3ee',
          500: '#06b6d4',
          glow: 'rgba(6, 182, 212, 0.25)',
        },
        violet: {
          500: '#8b5cf6',
          glow: 'rgba(139, 92, 246, 0.25)',
        },
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        glass: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        'glass-glow': '0 0 25px rgba(6, 182, 212, 0.15)',
        'violet-glow': '0 0 25px rgba(139, 92, 246, 0.15)',
      },
    },
  },
  plugins: [],
};

