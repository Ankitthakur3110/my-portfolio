'use client';

import { useEffect, useRef, useState } from 'react';
import { FlightEngine } from '@/lib/flight-engine';
import styles from './portfolio.module.css';

interface Props {
  name: string;
  links: { label: string; href: string }[];
  stops: { id: string; label: string; project: boolean }[];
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
export default function Flight({ name, links, stops, children }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLElement>(null);
  const sky = useRef<HTMLCanvasElement>(null);
  const ship = useRef<HTMLCanvasElement>(null);
  const route = useRef<HTMLDivElement>(null);
  const engine = useRef<FlightEngine | null>(null);
  const [current, setCurrent] = useState(0);
  const [moving, setMoving] = useState(true);

  useEffect(() => {
    if (!root.current || !scroller.current || !sky.current || !ship.current || !route.current) return;
    const flight = new FlightEngine({
      root: root.current,
      scroller: scroller.current,
      sky: sky.current,
      ship: ship.current,
      route: route.current,
      onPage: setCurrent,
      onMotion: setMoving,
    });
    engine.current = flight;
    return () => {
      flight.destroy();
      engine.current = null;
    };
  }, []);

  const last = stops.length - 1;
  const firstProject = stops.findIndex((stop) => stop.project);
  const lastProject = stops.findLastIndex((stop) => stop.project);
  const place = (index: number) => `${(index / last) * 100}%`;
  const position = `${stops[current].label}, ${current + 1} of ${stops.length}`;

  return (
    <div ref={root} data-paused={!moving || undefined} className={styles.app}>
      <canvas ref={sky} aria-hidden="true" className={styles.canvas} />
      <main ref={scroller} tabIndex={0} aria-label="Portfolio pages, left to right" className={styles.pages}>
        {children}
      </main>
      <header className={styles.header}>
        <a href={`#${stops[0].id}`} className={styles.brand}>
          {name}
        </a>
        <div className={styles.headerLinks}>
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              {...(link.href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            aria-label={moving ? 'Pause motion' : 'Play motion'}
            title={moving ? 'Pause motion' : 'Play motion'}
            onClick={() => engine.current?.setMotion(!moving)}
          >
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="currentColor">
              <path d={moving ? 'M4 3h3.5v12H4zM10.5 3H14v12h-3.5z' : 'M5 2.5 15 9 5 15.5z'} />
            </svg>
          </button>
        </div>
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
        <div className={styles.routeArea}>
          <div ref={route} className={styles.route}>
            <div
              className={styles.projectSpan}
              data-active={stops[current].project || undefined}
              style={{ left: place(firstProject), right: place(last - lastProject) }}
            >
              <span aria-hidden="true">Projects</span>
            </div>
            <div className={styles.travelled} />
            {stops.map((stop, i) => (
              <a
                key={stop.id}
                href={`#${stop.id}`}
                aria-current={i === current ? 'page' : undefined}
                data-passed={i <= current || undefined}
                className={`${styles.stop} ${stop.project ? styles.waypoint : ''}`}
                style={{ left: place(i) }}
              >
                <span>{stop.label}</span>
              </a>
            ))}
            <svg aria-hidden="true" viewBox="-20 -15 46 30" className={styles.marker}>
              <path d="M-2 -5 L-19 -14 L-14 -4 L-14 4 L-19 14 L-2 5 Z" fill="#8d99a8" />
              <path d="M24 0 Q12 -8 -15 -5.5 L-15 5.5 Q12 8 24 0 Z" fill="#f4f7fa" />
            </svg>
          </div>
          <span aria-live="polite" className={styles.position}>
            {position}
          </span>
        </div>
        <button
          type="button"
          aria-label="Next page"
          aria-disabled={current === last}
          className={styles.button}
          onClick={() => engine.current?.step(1)}
        >
          <Chevron d="M8 4 L14 10 L8 16" />
        </button>
      </nav>
      <canvas ref={ship} aria-hidden="true" className={`${styles.canvas} ${styles.ship}`} />
      {/* Any click or key skips the launch. This says so. */}
      <button type="button" className={styles.skip}>
        Skip intro
      </button>
    </div>
  );
}
