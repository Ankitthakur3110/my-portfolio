import { Fragment } from 'react';
import ChapterMachine from '@/components/Machines';
import MarbleHeading from '@/components/MarbleHeading';
import MarbleMachine, { MotionButton, PourButton } from '@/components/MarbleMachine';
import Slope from '@/components/Slope';
import styles from '@/components/marble.module.css';
import {
  chapters,
  contactLinks,
  profile,
  recognition,
  sectionLinks,
  skills,
  type Chapter,
} from '@/data/portfolio';

const NIGHT = '#1a0f24';
const ENDING = '#54160f';
const PALETTE = ['var(--red)', 'var(--yellow)', 'var(--mint)', 'var(--violet)', 'var(--blue)'];
const RAMP_MARBLES = ['var(--red)', 'var(--mint)', 'var(--yellow)', 'var(--violet)'];

const themes: Record<string, { background: string; accent: string }> = {
  trading: { background: '#2f1a55', accent: 'var(--yellow)' },
  xperimentor: { background: '#4b1326', accent: 'var(--mint)' },
  blaze: { background: '#12403c', accent: 'var(--yellow)' },
  ehg: { background: '#1f2a63', accent: 'var(--blue)' },
  degree: { background: '#3a1d3f', accent: 'var(--yellow)' },
};
const themeOf = (chapter: Chapter) => themes[chapter.id] ?? { background: NIGHT, accent: 'var(--yellow)' };

function Ramp({ from, to, index }: { from: string; to: string; index: number }) {
  return <Slope from={from} to={to} index={index} marble={RAMP_MARBLES[index % RAMP_MARBLES.length]} />;
}

function ChapterSection({ chapter, flip }: { chapter: Chapter; flip: boolean }) {
  const { background, accent } = themeOf(chapter);
  return (
    <section
      id={chapter.id}
      className={`${styles.band} ${styles.chapter}`}
      style={{ background, '--accent': accent } as React.CSSProperties}
    >
      <div className={`${styles.box} ${flip ? styles.flip : ''}`}>
        <div className={styles.story}>
          <p className={styles.period}>{chapter.period}</p>
          <h2 className={styles.heading}>{chapter.title}</h2>
          <p className={styles.meta}>{chapter.meta}</p>
          {chapter.numbers.length > 0 && (
            <dl className={styles.numbers}>
              {chapter.numbers.map((number) => (
                <div key={number.label}>
                  <dt>{number.label}</dt>
                  <dd>{number.value}</dd>
                </div>
              ))}
            </dl>
          )}
          <ul className={styles.points}>
            {chapter.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
        <figure>
          <ChapterMachine id={chapter.id} />
          <figcaption>{chapter.caption}</figcaption>
        </figure>
      </div>
    </section>
  );
}

export default function Home() {
  const backgrounds = [NIGHT, ...chapters.map((chapter) => themeOf(chapter).background)];
  return (
    <MarbleMachine>
      <header className={`${styles.band} ${styles.header}`}>
        <div className={styles.box}>
          <nav aria-label="Main">
            {sectionLinks.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
          </nav>
          <MotionButton />
        </div>
      </header>
      <main>
        <section>
          <MarbleHeading as="h1" text={profile.name.toUpperCase().replace(' ', '\n')} label={profile.name} />
          <div className={`${styles.band} ${styles.intro}`}>
            <div className={styles.box}>
              <p>{profile.intro}</p>
              <div className={styles.actions}>
                <a href="#contact" className={styles.primary}>
                  Get in touch
                </a>
                <PourButton />
                <span>{profile.status}</span>
              </div>
            </div>
          </div>
        </section>

        {chapters.map((chapter, i) => (
          <Fragment key={chapter.id}>
            <Ramp from={backgrounds[i]} to={backgrounds[i + 1]} index={i} />
            <ChapterSection chapter={chapter} flip={i % 2 === 1} />
          </Fragment>
        ))}
        <Ramp from={backgrounds[chapters.length]} to={NIGHT} index={chapters.length} />

        <section id="skills" className={`${styles.band} ${styles.skills}`}>
          <div className={styles.box}>
            <h2 className={styles.heading}>Skills</h2>
            <dl>
              {skills.map((group, i) => (
                <div key={group.name} style={{ '--accent': PALETTE[i % PALETTE.length] } as React.CSSProperties}>
                  <dt>{group.name}</dt>
                  <dd>
                    {group.items}
                    <span aria-hidden="true" data-race={(4.8 + ((i * 1.7) % 4.2)).toFixed(1)} className={styles.racer} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="recognition" className={`${styles.band} ${styles.recognition}`}>
          <div className={styles.box}>
            <h2 className={styles.heading}>Recognition</h2>
            <ul>
              {recognition.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        <Ramp from={NIGHT} to={ENDING} index={chapters.length + 1} />
        <section id="contact" style={{ background: ENDING }}>
          <MarbleHeading as="h2" text="LET’S TALK" label="Let’s talk" />
          <div className={`${styles.band} ${styles.contact}`}>
            <p>I am open to full-time, frontend-heavy roles.</p>
            <ul>
              {contactLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    {...(link.href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <footer className={`${styles.band} ${styles.footer}`} style={{ background: ENDING }}>
        {profile.name}, {profile.address}
      </footer>
    </MarbleMachine>
  );
}
