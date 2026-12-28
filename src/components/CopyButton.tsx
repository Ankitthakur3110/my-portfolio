'use client';

import { useEffect, useState } from 'react';
import styles from './portfolio.module.css';

const LABELS = { idle: 'Copy', copied: 'Copied', failed: 'Copy failed' };

/** Copies `text`, for visitors whose browser has no mail app to open. */
export default function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<keyof typeof LABELS>('idle');

  useEffect(() => {
    if (state === 'idle') return;
    const timer = setTimeout(() => setState('idle'), 2500);
    return () => clearTimeout(timer);
  }, [state]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState('copied');
    } catch {
      setState('failed');
    }
  };

  return (
    <>
      <button type="button" aria-label={label} className={styles.copyButton} onClick={copy}>
        {LABELS[state]}
      </button>
      <span role="status" className={styles.hidden}>
        {state === 'idle' ? '' : LABELS[state]}
      </span>
    </>
  );
}
