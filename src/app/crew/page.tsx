import type { Metadata } from 'next';
import { Archivo } from 'next/font/google';
import CrewPage from '@/components/crew/CrewPage';

// The width axis is what lets the cursors stretch the name.
const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-archivo' });

// A design demo, not part of the published site yet.
export const metadata: Metadata = { robots: { index: false } };

export default function Page() {
  return (
    <div className={archivo.variable}>
      <CrewPage />
    </div>
  );
}
