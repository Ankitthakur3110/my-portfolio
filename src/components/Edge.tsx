import styles from './core.module.css';

const waves = [
  'M0 40 C240 0 420 70 720 38 S1180 4 1440 46',
  'M0 24 C200 70 520 60 760 26 S1220 60 1440 20',
  'M0 50 C320 12 560 20 800 48 S1200 66 1440 30',
  'M0 30 C260 62 480 6 760 30 S1160 64 1440 40',
];

/** The uneven line where one layer of rock meets the next. */
export default function Edge({ from, to, shape }: { from: string; to: string; shape: number }) {
  const wave = waves[shape % waves.length];
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 110"
      preserveAspectRatio="none"
      className={styles.edge}
      style={{ background: from }}
    >
      <path d={`${wave} V110 H0 Z`} fill={to} />
      <g fill="none" stroke="var(--ink)">
        <g transform="translate(0 16)">
          <path d={wave} strokeOpacity="0.28" strokeWidth="2" className={styles.vein} />
        </g>
        <g transform="translate(0 30)">
          <path d={wave} strokeOpacity="0.14" strokeWidth="5" className={styles.veinDeep} />
        </g>
      </g>
    </svg>
  );
}
