'use client';

import { useEffect, useRef } from 'react';
import { CORE_BOTTOM, TOP, layers } from './strata';
import styles from './core.module.css';

/** A small copy of the core beside the page. Its drill shows how deep you have scrolled. */
export default function DepthGauge() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const gauge = root.current;
    if (!gauge) return;
    const sections = layers.map((layer) => document.getElementById(layer.id));
    let frame = 0;

    const update = () => {
      frame = 0;
      const middle = window.innerHeight / 2;
      let depth = TOP;
      let current = -1;
      sections.forEach((section, i) => {
        if (!section) return;
        const { top, height } = section.getBoundingClientRect();
        if (top > middle) return;
        current = i;
        depth = layers[i].y + layers[i].height * Math.min(1, (middle - top) / height);
      });
      const last = sections[sections.length - 1]?.getBoundingClientRect();
      const drilling = current >= 0 && !!last && last.bottom > middle;
      gauge.toggleAttribute('data-drilling', drilling);
      gauge.style.setProperty('--depth', `${(depth - TOP) / (CORE_BOTTOM - TOP)}`);
      [...gauge.querySelectorAll('[data-slab]')].forEach((el, i) => el.toggleAttribute('data-current', i === current));
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  return (
    <div ref={root} aria-hidden="true" className={styles.gauge}>
      {layers.map((layer) => (
        <span key={layer.id} data-slab style={{ flexGrow: layer.months, background: layer.slab }} />
      ))}
      <i className={styles.drill} />
    </div>
  );
}
