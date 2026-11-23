// Ensure global Tailwind styles are applied
import './globals.css';
import { displayFont, uiFont } from '@/app/fonts';

import { AuthProvider } from '@/context/AuthContext';
import Navigation from '@/components/Navigation';

export const metadata = {
  title: 'RoomSync — See exactly what\'s verified',
  description: 'Evidence-based trust & verified room/flatmate matching for students and professionals in Delhi NCR.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${displayFont.variable} ${uiFont.variable}`}>
      <body className="min-h-screen flex flex-col bg-warmLinen dark:bg-[#1A1613] text-espresso dark:text-warmLinen font-sans">
        <AuthProvider>
          <Navigation />
          <main className="flex-1 pb-20 sm:pb-8">
            {children}
          </main>
        </AuthProvider>
      </body>
    </html>
  );
}
