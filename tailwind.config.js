/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        rdx: {
          primary: '#0891b2',
          'primary-light': '#e0f7fa',
          navy: '#1e3a5f',
          teal: '#0d9488',
          accent: '#06b6d4',
        },
      },
    },
  },
  plugins: [],
};
