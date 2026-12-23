import type { Metadata, Viewport } from 'next';
import { Instrument_Sans, Unbounded } from 'next/font/google';
import { profile } from '@/data/portfolio';
import './globals.css';

const display = Unbounded({ subsets: ['latin'], variable: '--font-display' });
const body = Instrument_Sans({ subsets: ['latin'], variable: '--font-body' });

const title = `${profile.name}, ${profile.title}`;

export const metadata: Metadata = {
  title,
  description: profile.description,
  keywords: ['React', 'Next.js', 'TypeScript', 'Full Stack', 'Frontend Developer', profile.name],
  openGraph: { title, description: profile.description, type: 'website' },
};

export const viewport: Viewport = { themeColor: '#1a0f24', colorScheme: 'dark' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
