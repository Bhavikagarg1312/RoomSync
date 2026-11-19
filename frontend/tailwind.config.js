/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        espresso: '#302820',
        warmLinen: '#F5F0E8',
        clay: '#A66F52',
        sandstone: '#D9C8B3',
        mutedOlive: '#7D8065',
        oat: '#E8DED1',
        // Preserve existing status colours
        status: {
          passed: '#10b981',
          pending: '#f59e0b',
          flagged: '#f97316',
          rejected: '#ef4444',
          expired: '#6b7280',
        },
        // Keep existing brand colours for backward compatibility
        brand: {
          50: '#f0fdfa',
          100: '#ccfbf1',
          500: '#14b8a6',
          600: '#0d9488',
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a',
        },
        // Accent colours (used for verification states etc.)
        accent: {
          500: '#f59e0b',
          600: '#d97706',
        },
      },
      fontFamily: {
        display: ['var(--font-display)'],
        sans: ['var(--font-sans)'],
      },
      borderRadius: {
        btn: '6px',
        card: '8px',
      },
      boxShadow: {
        subtle: '0 1px 3px rgba(0,0,0,0.1)',
      },
    },
  },
  plugins: [],
};