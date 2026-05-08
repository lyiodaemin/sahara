/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}', './components/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#2563EB', dark: '#1D4ED8', light: '#3B82F6' },
        secondary: { DEFAULT: '#10B981', dark: '#059669', light: '#34D399' },
        accent: { DEFAULT: '#F59E0B', dark: '#D97706', light: '#FBBF24' },
        danger: '#EF4444',
      },
    },
  },
  plugins: [],
}