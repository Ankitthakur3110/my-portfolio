import styles from './marble.module.css';

interface Props {
  from: string;
  to: string;
  marble: string;
  index: number;
}

/** A ramp between two chapters. They alternate, so a marble could roll all the way down the page. */
export default function Slope({ from, to, marble, index }: Props) {
  const right = index % 2 === 0;
  const line = right ? 'M0 30 L100 88' : 'M0 88 L100 30';
  return (
    <div
      aria-hidden="true"
      data-slope={right ? '1' : '-1'}
      data-start={(index * 0.37) % 1}
      className={styles.slope}
      // The lowest strip is already the next colour, so no hairline shows where they meet.
      style={{ background: `linear-gradient(${from} 95%, ${to} 95%)` }}
    >
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d={`${line} V101 H0 Z`} fill={to} />
        <path d={line} fill="none" stroke="var(--cream)" strokeWidth="5" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className={styles.roller} style={{ background: marble }} />
    </div>
  );
}
