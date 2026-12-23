import { Fragment } from 'react';
import styles from './marble.module.css';

interface Props {
  as: 'h1' | 'h2';
  text: string;
  /** What screen readers say, when it differs from the big letters. */
  label: string;
}

/** Big letters that marbles fall on. Clicking drops more marbles. */
export default function MarbleHeading({ as: Tag, text, label }: Props) {
  return (
    <div data-physics className={`${styles.stage} ${Tag === 'h1' ? styles.opening : styles.ending}`}>
      <Tag>
        <span className={styles.spoken}>{label}</span>
        <span aria-hidden="true">
          {text.split('\n').map((line, i) => (
            <Fragment key={line}>
              {i > 0 && <br />}
              {[...line].map((letter, j) =>
                letter === ' ' ? (
                  ' '
                ) : (
                  <span key={j} data-letter className={styles.letter}>
                    {letter}
                  </span>
                ),
              )}
            </Fragment>
          ))}
        </span>
      </Tag>
      <canvas aria-hidden="true" />
    </div>
  );
}
