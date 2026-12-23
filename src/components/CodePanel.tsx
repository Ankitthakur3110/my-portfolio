import type { CodeFile } from '@/data/portfolio';
import styles from './portfolio.module.css';

const TOKENS =
  /(?<comment>\/\/.*$)|(?<string>"[^"]*")|\b(?<keyword>export|const|true|false)\b|(?<key>[A-Za-z]+)(?=:)|(?<number>\d[\d.,]*)/g;

function highlight(line: string) {
  const out: React.ReactNode[] = [];
  let end = 0;
  for (const match of line.matchAll(TOKENS)) {
    const start = match.index ?? 0;
    const type = Object.entries(match.groups ?? {}).find(([, value]) => value !== undefined)?.[0] ?? '';
    out.push(line.slice(end, start));
    out.push(
      <span key={start} className={styles[type]}>
        {match[0]}
      </span>,
    );
    end = start + match[0].length;
  }
  out.push(line.slice(end));
  return out;
}

export default function CodePanel({ file }: { file: CodeFile }) {
  const plain = file.name.endsWith('.md');
  return (
    <figure className={styles.panel}>
      <figcaption className={styles.fileName}>{file.name}</figcaption>
      <div className={styles.code}>
        {file.source.split('\n').map((line, i) => (
          <div key={i} className={styles.row}>
            <span aria-hidden="true" className={styles.lineNumber}>
              {i + 1}
            </span>
            <span data-line className={styles.line}>
              {line ? (plain ? line : highlight(line)) : ' '}
            </span>
          </div>
        ))}
        <div data-caret aria-hidden="true" className={styles.caret} />
      </div>
    </figure>
  );
}
