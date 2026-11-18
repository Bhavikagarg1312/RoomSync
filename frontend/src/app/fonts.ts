import { Cormorant_Garamond, DM_Sans } from 'next/font/google';

export const displayFont = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  variable: '--font-display',
  fallback: ['serif'],
});

export const uiFont = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  fallback: ['sans-serif'],
});
