import type { Metadata, Viewport } from 'next';
import { Anybody, Instrument_Sans } from 'next/font/google';
import { profile } from '@/data/portfolio';
import './globals.css';

const display = Anybody({ subsets: ['latin'], axes: ['wdth'], variable: '--font-display' });
const body = Instrument_Sans({ subsets: ['latin'], variable: '--font-body' });

const title = `${profile.name}, ${profile.title}`;

export const metadata: Metadata = {
  title,
  description: profile.description,
  keywords: ['React', 'Next.js', 'TypeScript', 'Full Stack', 'Frontend Developer', profile.name],
  openGraph: { title, description: profile.description, type: 'website' },
};

export const viewport: Viewport = { themeColor: '#171013', colorScheme: 'dark' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
