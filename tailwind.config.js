/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: '#060B14',
        surface: '#0E1420',
        danger: '#EF4444',
        warning: '#F59E0B',
        safe: '#10B981',
        muted: 'rgba(240,237,232,0.5)',
      },
      fontFamily: {
        syne: ['Syne', 'sans-serif'],
        dm: ['DM Sans', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
