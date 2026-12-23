import type { Metadata, Viewport } from 'next';
import { GeistMono } from 'geist/font/mono';
import { GeistSans } from 'geist/font/sans';
import { profile } from '@/data/portfolio';
import './globals.css';

const title = `${profile.name}, ${profile.title}`;

export const metadata: Metadata = {
  title,
  description: profile.description,
  keywords: ['React', 'Next.js', 'TypeScript', 'Full Stack', 'Frontend Developer', profile.name],
  openGraph: { title, description: profile.description, type: 'website' },
};

export const viewport: Viewport = { themeColor: '#0c0e11', colorScheme: 'dark' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
