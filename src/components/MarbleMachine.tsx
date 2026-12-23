'use client';

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { MachineEngine } from '@/lib/machine-engine';
import styles from './marble.module.css';

const Controls = createContext({ moving: true, toggle: () => {}, pour: () => {} });

/** Runs the engine for everything inside it and shares the controls. */
export default function MarbleMachine({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const engine = useRef<MachineEngine | null>(null);
  const [moving, setMoving] = useState(true);

  useEffect(() => {
    if (!root.current) return;
    const machine = new MachineEngine({ root: root.current, onMotion: setMoving });
    engine.current = machine;
    return () => {
      machine.destroy();
      engine.current = null;
    };
  }, []);

  return (
    <Controls.Provider
      value={{
        moving,
        toggle: () => engine.current?.setMotion(!moving),
        pour: () => engine.current?.pour(),
      }}
    >
      <div ref={root} className={styles.page}>
        {children}
      </div>
    </Controls.Provider>
  );
}

export function MotionButton() {
  const { moving, toggle } = useContext(Controls);
  return (
    <button type="button" className={styles.button} onClick={toggle}>
      {moving ? 'Pause motion' : 'Play motion'}
    </button>
  );
}

export function PourButton() {
  const { pour } = useContext(Controls);
  return (
    <button type="button" className={styles.button} onClick={pour}>
      Drop marbles
    </button>
  );
}
