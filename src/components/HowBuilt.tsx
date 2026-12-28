import type { CSSProperties } from 'react';
import type { Project } from '@/data/portfolio';
import styles from './how-built.module.css';

/** The system as a small flight route, then the story of building it. */
export default function HowBuilt({ project }: { project: Project }) {
  const { parts, problem, did, changed } = project.built;
  const story = [
    { heading: 'The problem', text: problem },
    { heading: 'What I did', text: did },
    { heading: 'What changed', text: changed },
  ];
  const shared = parts.some((part) => !part.mine);
  return (
    <figure className={styles.panel} style={{ '--accent': project.accent } as CSSProperties}>
      <figcaption className={styles.bar}>
        <strong>How I built it</strong>
        <span className={styles.key}>{shared ? 'Filled stops: my part' : 'My part of the platform'}</span>
      </figcaption>
      <ol className={styles.route}>
        {parts.map((part) => (
          <li key={part.name} data-mine={part.mine || undefined}>
            <strong>{part.name}</strong>
            <span>{part.detail}</span>
          </li>
        ))}
      </ol>
      <dl className={styles.story}>
        {story.map((item) => (
          <div key={item.heading}>
            <dt>{item.heading}</dt>
            <dd>{item.text}</dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}
