/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#080506',
          900: '#10090B',
          850: '#170D10',
          800: '#241419',
          700: '#3D2229',
          600: '#59333C',
        },
        stage: {
          950: '#090506',
          900: '#10080A',
          850: '#180D10',
          800: '#231318',
          700: '#371C24',
        },
        brand: {
          50: '#FDF2F4',
          100: '#FCE7EA',
          200: '#F8CFD6',
          300: '#F1A6B3',
          400: '#E27488',
          500: '#C84B5C',
          600: '#8B1E32',
          700: '#6E1828',
          800: '#56121F',
          900: '#3D0C16',
          950: '#24060C',
        },
      },
      boxShadow: {
        'glass': '0 4px 24px 0 rgba(0, 0, 0, 0.25)',
        'float': '0 14px 32px -8px rgba(110, 24, 40, 0.28), 0 8px 14px -6px rgba(0, 0, 0, 0.35)',
        'crimson': '0 10px 28px -6px rgba(139, 30, 50, 0.45)',
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        serif: ['Cormorant Garamond', 'Playfair Display', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}
