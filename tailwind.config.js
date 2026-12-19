/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        background: '#0B1220',
        surface: '#111C2E',
        'surface-elevated': '#162338',
        'surface-hover': '#1B2B45',
        border: '#1F314D',
        'border-strong': '#2B4266',
        cyan: {
          DEFAULT: '#00D4FF',
          dim: 'rgba(0, 212, 255, 0.14)',
        },
        brand: {
          blue: '#3B82F6',
          amber: '#F59E0B',
          red: '#EF4444',
          green: '#22C55E',
        },
      },
      boxShadow: {
        panel: '0 8px 30px rgba(0, 0, 0, 0.28)',
        'glow-cyan': '0 0 18px rgba(0, 212, 255, 0.22)',
        'glow-red': '0 0 18px rgba(239, 68, 68, 0.25)',
        'glow-amber': '0 0 18px rgba(245, 158, 11, 0.22)',
      },
      keyframes: {
        'pulse-node': {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.78', transform: 'scale(1.015)' },
        },
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'dash-flow': {
          to: { strokeDashoffset: '-24' },
        },
      },
      animation: {
        'pulse-node': 'pulse-node 2.4s ease-in-out infinite',
        'fade-in': 'fade-in 0.25s ease-out forwards',
        'dash-flow': 'dash-flow 1.2s linear infinite',
      },
    },
  },
  plugins: [],
};
