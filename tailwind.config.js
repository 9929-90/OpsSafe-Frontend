/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Open Sans"', 'sans-serif'],
        display: ['"Open Sans"', 'sans-serif'],
      },
      colors: {
        brand: {
          50:  '#eefdf4',
          100: '#d6f9e4',
          200: '#b0f2cc',
          300: '#7ae7aa',
          400: '#3dd380',
          500: '#16b85e',
          600: '#0c974c',
          700: '#0c773f',
          800: '#0e5e34',
          900: '#0d4d2c',
          950: '#052b17',
        },
        surface: {
          900: '#0a0d0f',
          800: '#111418',
          700: '#181d23',
          600: '#1e242c',
          500: '#252d38',
          400: '#2e3a48',
        },
        zinc: {
          400: '#a1a1aa',
          500: '#71717a',
          600: '#52525b',
          700: '#3f3f46',
          800: '#27272a',
          900: '#18181b',
        }
      },
      backgroundImage: {
        'grid-pattern': "linear-gradient(rgba(22,184,94,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(22,184,94,0.04) 1px, transparent 1px)",
      },
      backgroundSize: {
        'grid': '40px 40px',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        }
      }
    },
  },
  plugins: [],
}