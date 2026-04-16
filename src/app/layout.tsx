import type { Metadata, Viewport } from 'next';
import { Instrument_Serif, JetBrains_Mono } from 'next/font/google';
import localFont from 'next/font/local';
import './globals.css';
import Providers from './providers';

const instrument = Instrument_Serif({
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
  variable: '--font-instrument',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

// We use a system-like sans via CSS variable fallback chain; set variable here
export const metadata: Metadata = {
  title: 'Arsene — The agent you trust. Unseen by everyone else.',
  description:
    'Arsene is the trust, privacy, and policy layer for autonomous AI agents on Solana. Verifiable identity, private x402 payment rails, and on-chain guardrails through a single SDK.',
  metadataBase: new URL('https://arsene.fun'),
  openGraph: {
    title: 'Arsene',
    description:
      'The trust, privacy, and policy layer for autonomous AI agents on Solana.',
    url: 'https://arsene.fun',
    siteName: 'Arsene',
    images: ['/logo.png'],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Arsene',
    description: 'The agent you trust. Unseen by everyone else.',
    images: ['/logo.png'],
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon.png', type: 'image/png' },
    ],
    apple: '/apple-icon.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#08060f',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${instrument.variable} ${jetbrains.variable}`}>
      <body className="bg-ink text-cream antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
