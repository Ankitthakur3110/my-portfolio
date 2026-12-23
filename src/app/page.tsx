import { Fragment } from 'react';
import CoreSample from '@/components/CoreSample';
import DepthGauge from '@/components/DepthGauge';
import Edge from '@/components/Edge';
import { layers, type Layer } from '@/components/strata';
import styles from '@/components/core.module.css';
import { contactLinks, profile, recognition, sectionLinks, skills } from '@/data/portfolio';

const NIGHT = '#171013';
const BEDROCK = '#42121d';

/** Folded rock behind the opening section. */
function Folds() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1440 860" preserveAspectRatio="xMidYMid slice" className={styles.folds}>
      {Array.from({ length: 7 }, (_, i) => (
        <path
          key={i}
          pathLength="1"
          style={{ animationDelay: `${i * 0.12}s` }}
          d={`M-20 ${560 + i * 46} C${240 - i * 10} ${380 + i * 52} ${460 + i * 14} ${760 + i * 18} ${760 + i * 10} ${560 + i * 44} S${1180 - i * 8} ${330 + i * 70} 1500 ${470 + i * 56}`}
        />
      ))}
    </svg>
  );
}

function LayerSection({ layer }: { layer: Layer }) {
  return (
    <section id={layer.id} className={styles.layer} style={{ background: layer.section }}>
      <div className={styles.columns}>
        <div className={styles.layerHead}>
          <p className={styles.years}>{layer.period}</p>
          <h2 className={styles.heading}>{layer.title}</h2>
          <p>{layer.meta}</p>
          {layer.numbers.length > 0 && (
            <dl className={styles.numbers}>
              {layer.numbers.map((number) => (
                <div key={number.label}>
                  <dt>{number.label}</dt>
                  <dd>{number.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        <ul className={styles.points}>
          {layer.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className={styles.page}>
      <header className={`${styles.band} ${styles.header}`}>
        <div className={styles.box}>
          <a href="#top" className={styles.brand}>
            {profile.name}
          </a>
          <nav aria-label="Main">
            {sectionLinks.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      </header>
      <main id="top">
        <section className={`${styles.band} ${styles.hero}`}>
          <Folds />
          <div className={styles.box}>
            <div className={styles.intro}>
              <h1 className={styles.name}>
                {profile.name.split(' ').map((part, i) => (
                  <Fragment key={part}>
                    {i > 0 && ' '}
                    <span>{part}</span>
                  </Fragment>
                ))}
              </h1>
              <p className={styles.lead}>{profile.intro}</p>
              <div className={styles.actions}>
                <a href="#contact" className={styles.primary}>
                  Get in touch
                </a>
                <a href="#trading" className={styles.link}>
                  See the work
                </a>
                <span>{profile.status}</span>
              </div>
            </div>
            <CoreSample />
          </div>
        </section>

        {layers.map((layer, i) => (
          <Fragment key={layer.id}>
            <Edge from={layers[i - 1]?.section ?? NIGHT} to={layer.section} shape={i} />
            <LayerSection layer={layer} />
          </Fragment>
        ))}
        <Edge from={layers[layers.length - 1].section} to={NIGHT} shape={1} />

        <section id="skills" className={`${styles.band} ${styles.skills}`}>
          <div className={styles.box}>
            <h2 className={styles.heading}>Skills</h2>
            <dl>
              {skills.map((group) => (
                <div key={group.name}>
                  <dt>{group.name}</dt>
                  <dd>{group.items}</dd>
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

        <Edge from={NIGHT} to={BEDROCK} shape={2} />
        <section id="contact" className={`${styles.band} ${styles.contact}`} style={{ background: BEDROCK }}>
          <div className={styles.box}>
            <div>
              <h2>Hiring for a frontend‑heavy role?</h2>
              <p>I am open to full-time roles.</p>
            </div>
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
      <footer className={`${styles.band} ${styles.footer}`} style={{ background: BEDROCK }}>
        <p className={styles.box}>
          {profile.name}, {profile.address}
        </p>
      </footer>
      <DepthGauge />
    </div>
  );
}
