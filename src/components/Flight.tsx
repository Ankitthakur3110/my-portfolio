'use client';

import { useEffect, useRef, useState } from 'react';
import { FlightEngine } from '@/lib/flight-engine';
import styles from './portfolio.module.css';

interface Props {
  name: string;
  stops: { id: string; label: string }[];
  children: React.ReactNode;
}

function Chevron({ d }: { d: string }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
      <path d={d} />
    </svg>
  );
}

/** The frame around the pages: sky, rocket, navigation and motion control. */
export default function Flight({ name, stops, children }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLElement>(null);
  const sky = useRef<HTMLCanvasElement>(null);
  const ship = useRef<HTMLCanvasElement>(null);
  const engine = useRef<FlightEngine | null>(null);
  const [current, setCurrent] = useState(0);
  const [moving, setMoving] = useState(true);

  useEffect(() => {
    if (!root.current || !scroller.current || !sky.current || !ship.current) return;
    const flight = new FlightEngine({
      root: root.current,
      scroller: scroller.current,
      sky: sky.current,
      ship: ship.current,
      onPage: setCurrent,
      onMotion: setMoving,
    });
    engine.current = flight;
    return () => {
      flight.destroy();
      engine.current = null;
    };
  }, []);

  const position = `${stops[current].label}, ${current + 1} of ${stops.length}`;

  return (
    <div ref={root} className={styles.app}>
      <canvas ref={sky} aria-hidden="true" className={styles.canvas} />
      <main ref={scroller} tabIndex={0} aria-label="Portfolio pages, left to right" className={styles.pages}>
        {children}
      </main>
      <header className={styles.header}>
        <a href={`#${stops[0].id}`} className={styles.brand}>
          {name}
        </a>
        <button type="button" className={styles.button} onClick={() => engine.current?.setMotion(!moving)}>
          {moving ? 'Pause motion' : 'Play motion'}
        </button>
      </header>
      <nav aria-label="Pages" className={styles.nav}>
        <button
          type="button"
          aria-label="Previous page"
          aria-disabled={current === 0}
          className={styles.button}
          onClick={() => engine.current?.step(-1)}
        >
          <Chevron d="M12 4 L6 10 L12 16" />
        </button>
        <div className={styles.stops}>
          {stops.map((stop, i) => (
            <a key={stop.id} href={`#${stop.id}`} aria-current={i === current ? 'page' : undefined} className={styles.stop}>
              {stop.label}
            </a>
          ))}
        </div>
        <span aria-live="polite" className={styles.position}>
          {position}
        </span>
        <button
          type="button"
          aria-label="Next page"
          aria-disabled={current === stops.length - 1}
          className={styles.button}
          onClick={() => engine.current?.step(1)}
        >
          <Chevron d="M8 4 L14 10 L8 16" />
        </button>
      </nav>
      <canvas ref={ship} aria-hidden="true" className={`${styles.canvas} ${styles.ship}`} />
    </div>
  );
}
