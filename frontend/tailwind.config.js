/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: "#0F172A",
        secondary: "#1E293B",
        cta: "#22C55E",
        background: "#020617",
        text: "#F8FAFC",
        cyber: {
          green: "#22C55E",
          blue: "#3B82F6",
          purple: "#A855F7",
          pink: "#EC4899",
          red: "#EF4444",
        }
      },
      fontFamily: {
        mono: ['Fira Code', 'monospace'],
        sans: ['Fira Sans', 'sans-serif'],
      },
      animation: {
        'countdown': 'countdown 30s linear',
        'pulse-slow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'glitch': 'glitch 1s linear infinite',
      },
      keyframes: {
        countdown: {
          '0%': { width: '100%' },
          '100%': { width: '0%' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        glitch: {
          '0%, 100%': { transform: 'translate(0)' },
          '33%': { transform: 'translate(-2px, 2px)' },
          '66%': { transform: 'translate(2px, -2px)' },
        }
      },
      backgroundImage: {
        'gradient-cyber': 'linear-gradient(to right, #22C55E, #3B82F6, #A855F7)',
      }
    },
  },
  plugins: [],
}
