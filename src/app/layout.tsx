import type { Metadata, Viewport } from 'next';
import { GeistMono } from 'geist/font/mono';
import { GeistSans } from 'geist/font/sans';
import { profile } from '@/data/portfolio';
import './globals.css';

const title = `${profile.name}, ${profile.title}`;

export const metadata: Metadata = {
  // Only the origin: Next.js adds the /my-portfolio base path to image addresses itself.
  metadataBase: new URL(new URL(profile.site).origin),
  title,
  description: profile.description,
  keywords: ['React', 'Next.js', 'TypeScript', 'Full Stack', 'Frontend Developer', profile.name],
  openGraph: { title, description: profile.description, type: 'website', url: profile.site },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#0c0e11', colorScheme: 'dark' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The launch marks this element before React arrives.
    <html suppressHydrationWarning lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
