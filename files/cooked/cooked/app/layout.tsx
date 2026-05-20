import type { Metadata } from 'next';
import { Bebas_Neue, DM_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { Toaster } from 'react-hot-toast';

const bebasNeue = Bebas_Neue({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-display',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-body',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'COOKED',
  description: 'The unofficial college chaos hub',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${bebasNeue.variable} ${dmSans.variable} ${jetbrainsMono.variable} font-body bg-bg text-text-primary antialiased`}
      >
        <div className="min-h-screen bg-bg bg-noise">
          {children}
        </div>
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#1A1A1A',
              color: '#FFFFFF',
              border: '1px solid #252525',
              fontFamily: 'var(--font-body)',
            },
            success: {
              iconTheme: { primary: '#FF453A', secondary: '#1A1A1A' },
            },
            error: {
              iconTheme: { primary: '#FF453A', secondary: '#1A1A1A' },
            },
          }}
        />
      </body>
    </html>
  );
}
