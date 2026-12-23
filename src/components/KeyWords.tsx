import styles from './portfolio.module.css';

/** Renders text, turning each [bracketed phrase] into a key word for the rocket. */
export default function KeyWords({ text }: { text: string }) {
  return (
    <>
      {text.split(/\[([^\]]+)\]/).map((part, i) =>
        i % 2 ? (
          <span key={i} data-word className={styles.word}>
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}
