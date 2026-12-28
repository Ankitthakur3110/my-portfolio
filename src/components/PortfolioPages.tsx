import { Fragment } from 'react';
import { pages, profile, type PortfolioPage, type Project } from '@/data/portfolio';
import CodePanel from './CodePanel';
import KeyWords from './KeyWords';
import styles from './portfolio.module.css';

const contactLinks = [
  { label: 'Email me', href: `mailto:${profile.email}` },
  { label: profile.phone, href: `tel:${profile.phone.replace(/\s/g, '')}` },
  { label: 'LinkedIn', href: profile.linkedin },
  { label: 'GitHub', href: profile.github },
];

function ProjectLayer({ project }: { project: Project }) {
  return (
    <article
      id={project.id}
      data-layer
      data-months={project.months}
      data-tint={project.tint}
      aria-label={project.label}
      className={styles.layer}
    >
      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={styles.meta}>{project.meta}</p>
          <h2 className={styles.heading}>{project.heading}</h2>
          <p className={styles.text}>
            <KeyWords text={project.text} />
          </p>
        </div>
        <CodePanel file={project.code} />
      </div>
    </article>
  );
}

function PageBody({ page }: { page: Exclude<PortfolioPage, { kind: 'projects' }> }) {
  switch (page.kind) {
    case 'intro':
      return (
        <>
          <div className={styles.copy}>
            <h1 className={styles.name}>
              {profile.name.split(' ').map((part, i) => (
                <Fragment key={part}>
                  {i > 0 && ' '}
                  <span>{part}</span>
                </Fragment>
              ))}
            </h1>
            <p className={styles.role}>{profile.title}</p>
            <p className={styles.text}>
              <KeyWords text={page.text} />
            </p>
            <div className={styles.actions}>
              <a href="#projects" className={styles.primary}>
                See my work
              </a>
              <a href="#contact" className={styles.secondary}>
                Get in touch
              </a>
              <span className={styles.status}>{profile.status}</span>
            </div>
          </div>
          <CodePanel file={page.code} />
        </>
      );
    case 'skills':
      return (
        <>
          <div className={styles.skills}>
            <h2 className={styles.heading}>{page.heading}</h2>
            <dl className={styles.groups}>
              {page.groups.map((group) => (
                <div key={group.name} className={styles.group}>
                  <dt>{group.name}</dt>
                  <dd>
                    <KeyWords text={group.items.join(', ')} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <CodePanel file={page.code} />
        </>
      );
    case 'contact':
      return (
        <div className={styles.contact}>
          <h2 className={styles.question}>
            <KeyWords text={page.heading} />
          </h2>
          <p className={styles.text}>
            <KeyWords text={page.text} />
          </p>
          <ul className={styles.links}>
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
      );
  }
}

export default function PortfolioPages() {
  return (
    <>
      {pages.map((page) =>
        page.kind === 'projects' ? (
          <section
            key={page.id}
            id={page.id}
            data-page
            aria-label={page.label}
            className={`${styles.page} ${styles.projects}`}
          >
            {page.projects.map((project) => (
              <ProjectLayer key={project.id} project={project} />
            ))}
          </section>
        ) : (
          <section
            key={page.id}
            id={page.id}
            data-page
            aria-label={page.label}
            className={`${styles.page} ${page.kind === 'intro' ? styles.intro : ''}`}
          >
            <div className={styles.inner}>
              <PageBody page={page} />
            </div>
          </section>
        ),
      )}
    </>
  );
}
