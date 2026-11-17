/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0fdfa',
          100: '#ccfbf1',
          500: '#14b8a6',
          600: '#0d9488',
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a',
        },
        accent: {
          500: '#f59e0b',
          600: '#d97706',
        },
        status: {
          passed: '#10b981',
          pending: '#f59e0b',
          flagged: '#f97316',
          rejected: '#ef4444',
          expired: '#6b7280'
        }
      },
    },
  },
  plugins: [],
}
