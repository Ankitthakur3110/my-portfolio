import { Fragment } from 'react';
import Image from 'next/image';
import photo from '@/assets/ankit.webp';
import { pages, profile, type PortfolioPage, type Project } from '@/data/portfolio';
import CodePanel from './CodePanel';
import CopyButton from './CopyButton';
import KeyWords from './KeyWords';
import HowBuilt from './HowBuilt';
import styles from './portfolio.module.css';

const contactLinks = [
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
        <HowBuilt project={project} />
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
      );
    case 'about':
      return (
        <>
          <div className={styles.about}>
            <h2 className={styles.heading}>{page.heading}</h2>
            <p className={styles.text}>
              <KeyWords text={page.text} />
            </p>
            <div className={styles.facts}>
              {page.facts.map((group) => (
                <div key={group.heading}>
                  <h3 className={styles.subheading}>{group.heading}</h3>
                  <ul className={styles.awards}>
                    {group.items.map((item) => (
                      <li key={item.title}>
                        <strong>
                          <KeyWords text={item.title} />
                        </strong>{' '}
                        {item.detail}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <div className={styles.portrait}>
            <Image src={photo} alt={`Portrait of ${profile.name}`} />
          </div>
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
          <div className={styles.email}>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            <CopyButton text={profile.email} label="Copy email address" />
          </div>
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
            className={`${styles.page} ${page.kind === 'intro' ? styles.intro : ''} ${page.kind === 'about' ? styles.aboutPage : ''}`}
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
