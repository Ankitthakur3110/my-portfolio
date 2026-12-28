'use client';

import { Fragment, useEffect, useRef, useState, type CSSProperties } from 'react';
import CopyButton from '@/components/CopyButton';
import { about, projects, sections, skills, story, strip, thanks, type Skill } from '@/data/crew';
import { profile } from '@/data/portfolio';
import { CrewEngine } from '@/lib/crew-engine';
import { CrewEntry } from '@/lib/crew-entry';
import { demos } from './Demos';
import styles from './crew.module.css';

function Arrow() {
  return (
    <svg aria-hidden="true" width="20" height="22" viewBox="0 0 20 22">
      <path d="M2 1.5 L18 10 L10.6 12.2 L7 19.5 Z" fill="currentColor" stroke="var(--canvas)" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

const colors = (skill: Skill) => ({ '--light': skill.color, '--dark': skill.bright }) as CSSProperties;

const links = [
  { label: 'GitHub', href: profile.github },
  { label: 'LinkedIn', href: profile.linkedin },
];

const colorsOf = (name: string) => colors(skills.find((skill) => skill.name === name) ?? skills[0]);

const ICONS = {
  replay: 'M4 10a6 6 0 1 0 2-4.5M4 3v4h4',
  light: 'M10 6.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7M10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2M4 4l1.4 1.4M14.6 14.6 16 16M4 16l1.4-1.4M14.6 5.4 16 4',
  dark: 'M16.5 12A7 7 0 0 1 8 3.5 7 7 0 1 0 16.5 12Z',
  pause: 'M7 4v12M13 4v12',
  play: 'M6 4l10 6-10 6Z',
};

function IconButton({ icon, label, onClick }: { icon: keyof typeof ICONS; label: string; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick}>
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d={ICONS[icon]} />
      </svg>
    </button>
  );
}

/** Skills sliding past without end. The spare copies make the loop seamless. */
function Strip({ items }: { items: string[] }) {
  return (
    <div className={styles.strip}>
      {[0, 1, 2].map((copy) => (
        <ul key={copy} aria-hidden={copy > 0 || undefined}>
          {items.map((item) => (
            <li key={item}>
              {item}
              <Arrow />
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}

/** A section title that a cursor stretches into place. */
function Title({ children, by, shape }: { children: string; by: string; shape?: string }) {
  const words = children.split(' ');
  const last = words.pop();
  const title = (
    <h2 className={styles.title}>
      <span data-build data-stretch data-by={by}>
        {words.join(' ')} <em>{last}</em>
      </span>
    </h2>
  );
  if (!shape) return title;
  // The swarm gathers here and draws the shape.
  return (
    <div className={styles.head}>
      {title}
      <div aria-hidden="true" data-shape={shape} className={styles.shape} />
    </div>
  );
}

function AboutText() {
  const accents = [skills[0], skills[3], skills[4]];
  let accent = 0;
  return (
    <p data-words data-quiet className={styles.about}>
      {about.split(/\[([^\]]+)\]/).map((part, i) => {
        const skill = i % 2 ? accents[accent++] : null;
        return part
          .split(/(\s+)/)
          .filter(Boolean)
          .map((word, j) =>
            word.trim() ? (
              <span key={`${i}-${j}`} data-word style={skill ? colors(skill) : undefined} data-accent={skill ? '' : undefined}>
                {word}
              </span>
            ) : (
              ' '
            ),
          );
      })}
    </p>
  );
}

export default function CrewPage() {
  const root = useRef<HTMLDivElement>(null);
  const cover = useRef<HTMLDivElement>(null);
  const enter = useRef<() => void>(() => {});
  const engine = useRef<CrewEngine | null>(null);
  const [paused, setPaused] = useState(false);
  const [menu, setMenu] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const other = theme === 'dark' ? 'light' : 'dark';

  useEffect(() => {
    if (!root.current || !cover.current) return;
    const crew = new CrewEngine(root.current);
    engine.current = crew;
    const entry = new CrewEntry(cover.current, root.current);
    let gone = false;
    const begin = async (asked: boolean) => {
      await entry.run(asked);
      if (!gone) crew.play();
    };
    if (window.scrollY === 0 && !window.location.hash) crew.prepare();
    // Deferred, so a development double mount does not count as a second visit.
    const timer = setTimeout(() => begin(false));
    // Replaying starts from the top, wherever the visitor is.
    enter.current = () => {
      window.history.replaceState(null, '', window.location.pathname);
      crew.prepare();
      begin(true);
    };
    return () => {
      gone = true;
      clearTimeout(timer);
      entry.finish();
      crew.destroy();
      engine.current = null;
    };
  }, []);

  useEffect(() => engine.current?.recolor(), [theme]);
  useEffect(() => engine.current?.setPaused(paused), [paused]);

  return (
    <>
    <div ref={root} id="top" data-theme={theme} data-paused={paused || undefined} className={styles.page}>
      <div aria-hidden="true" className={styles.backdrop}>
        <i />
        <i />
        <i />
        <canvas data-swarm />
      </div>
      <header
        className={styles.header}
        data-open={menu || undefined}
        onKeyDown={(e) => e.key === 'Escape' && setMenu(false)}
        onClick={(e) => (e.target as Element).closest('a') && setMenu(false)}
      >
        <a href="#top" className={styles.brand}>
          {profile.name}
        </a>
        {/* Small screens only: opens everything else in the header. */}
        <button type="button" aria-expanded={menu} className={styles.menu} onClick={() => setMenu(!menu)}>
          {menu ? 'Close' : 'Menu'}
        </button>
        <nav aria-label="Sections" className={styles.sections}>
          {sections.map((section) => (
            <a key={section.id} href={`#${section.id}`}>
              {section.label}
            </a>
          ))}
        </nav>
        <div className={styles.controls}>
          <nav aria-label="Profiles" className={styles.links}>
            {links.map((link) => (
              <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer">
                {link.label}
              </a>
            ))}
          </nav>
          <IconButton icon="replay" label="Replay the entrance" onClick={() => enter.current()} />
          <IconButton icon={other} label={`Switch to ${other} mode`} onClick={() => setTheme(other)} />
          <IconButton
            icon={paused ? 'play' : 'pause'}
            label={paused ? 'Play motion' : 'Pause motion'}
            onClick={() => setPaused(!paused)}
          />
        </div>
      </header>

      <main>
        <section aria-label="Introduction" className={styles.hero}>
          <div className={styles.main}>
            <h1 className={styles.name}>
              <span data-part="name" className={styles.fit}>
                <span className={styles.hidden}>{profile.name}</span>
                {profile.name.split(' ').map((word, i) => (
                  <Fragment key={word}>
                    {i > 0 && ' '}
                    <span aria-hidden="true" className={styles.word}>
                      {[...word].map((letter, j) => (
                        <span key={j} data-letter>
                          {letter}
                        </span>
                      ))}
                    </span>
                  </Fragment>
                ))}
              </span>
            </h1>

            <div className={styles.body}>
              <div>
                <p className={styles.role}>{profile.title}</p>
                <p data-quiet className={styles.text}>
                  I make the screens people work in all day, and the systems behind them:{' '}
                  <b data-part="interfaces">React and TypeScript</b> up front, <b data-part="apis">Node.js APIs</b> and{' '}
                  <b data-part="cloud">serverless AWS</b> behind.
                </p>
                <div className={styles.actions}>
                  <a href="#work" className={styles.primary}>
                    See my work
                  </a>
                  <a href="#contact" className={styles.secondary}>
                    Get in touch
                  </a>
                </div>
              </div>
              <div data-quiet>
                <h2 className={styles.invite}>Don’t take my word for it. Try my work.</h2>
                <ul className={styles.plays}>
                  {projects.map((project, i) => (
                    <li key={project.name}>
                      <a href="#work" data-go={i} data-part={`play-${i}`} style={colorsOf(project.by)}>
                        <strong>{project.play}</strong>
                        <span>{project.name}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <div className={styles.strips}>
          <Strip items={strip} />
        </div>

        <section id="about" className={styles.section}>
          <Title by="Mentoring" shape="hi!">
            About me
          </Title>
          <AboutText />
        </section>

        <section id="work" className={styles.section}>
          <Title by="React" shape="</>">
            Selected work
          </Title>
          <div data-track className={styles.track}>
            <ol className={styles.stage}>
              {projects.map((project, i) => {
                const Demo = demos[i];
                return (
                  <li key={project.name} data-panel className={styles.panel} style={colorsOf(project.by)}>
                    <div className={styles.said}>
                      <p className={styles.years}>{project.years}</p>
                      <h3>{project.name}</h3>
                      <p className={styles.story}>{project.text}</p>
                      <p className={styles.tags}>{project.tags.join(', ')}</p>
                    </div>
                    <div className={styles.demo}>
                      <Demo built={project.built} />
                    </div>
                    {i === projects.length - 1 && (
                      <a href="#contact" className={styles.next}>
                        Your project next?
                      </a>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        <section id="story" className={styles.section}>
          <Title by="Node.js" shape="{ }">
            The story so far
          </Title>
          <ol className={styles.chapters}>
            {story.map((chapter) => (
              <li key={chapter.year} data-build data-quiet>
                <strong>{chapter.year}</strong>
                <p>{chapter.text}</p>
              </li>
            ))}
          </ol>
          <p data-build data-quiet data-by="Code reviews" className={styles.thanks}>
            {thanks}
          </p>
        </section>

        <section id="contact" className={`${styles.section} ${styles.contact}`}>
          <div data-quiet>
            <Title by="AWS">Let’s talk</Title>
            <p data-build data-by="Code reviews" className={styles.contactText}>
              Got something people will use all day? I would like to hear about it. I am open to full-time roles.
            </p>
            <div data-build data-by="React" className={styles.email}>
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
              <CopyButton text={profile.email} label="Copy email address" />
            </div>
            <div data-build data-by="TypeScript" className={styles.contactLinks}>
              {links.map((link) => (
                <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer">
                  {link.label}
                </a>
              ))}
              <a href={`tel:${profile.phone.replace(/\s/g, '')}`}>{profile.phone}</a>
            </div>
          </div>
          <canvas data-globe aria-hidden="true" className={styles.globe} />
        </section>
      </main>

      <div aria-hidden="true" className={styles.overlay}>
        {skills.map((skill) => (
          <div key={skill.name} data-worker data-skill={skill.name} data-target={skill.part} style={colors(skill)}>
            <div data-box className={styles.box} />
            <div data-cursor className={styles.cursor}>
              <Arrow />
              <span data-tag className={styles.tag}>
                {skill.name}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
    <div ref={cover} data-theme={theme} className={styles.entry}>
      <canvas aria-hidden="true" />
      <button type="button">Skip intro</button>
    </div>
    <noscript>
      <style>{`.${styles.entry}{display:none}`}</style>
    </noscript>
    </>
  );
}
