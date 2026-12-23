'use client';

import { useState } from 'react';
import { CORE_HEIGHT, layers, type Layer } from './strata';
import styles from './core.module.css';

const ink = 'var(--ink)';
const pick = (on: boolean) => (on ? styles.picked : '');

/** What each kind of rock looks like up close. */
function Texture({ id, y, height }: Pick<Layer, 'id' | 'y' | 'height'>) {
  switch (id) {
    case 'trading':
      return Array.from({ length: Math.ceil(height / 24) - 1 }, (_, i) => {
        const at = y + (i + 1) * 24;
        const thick = i % 2 === 0;
        return (
          <path
            key={i}
            d={`M0 ${at} A150 26 0 0 0 300 ${at}`}
            fill="none"
            stroke={ink}
            strokeOpacity={thick ? 0.1 : 0.22}
            strokeWidth={thick ? 5 : 2}
          />
        );
      });
    case 'xperimentor':
      return [
        [34, 44, 9],
        [70, 74, 6],
        [225, 72, 11],
        [262, 38, 7],
        [190, 90, 5],
        [112, 92, 8],
      ].map(([cx, cy, r]) => (
        <ellipse key={cx} cx={cx} cy={y + cy} rx={r * 1.5} ry={r} fill={ink} fillOpacity="0.2" />
      ));
    case 'blaze':
      return [
        [24, 40, 1],
        [232, 56, 1.3],
        [60, 104, 0.8],
        [196, 112, 0.9],
      ].map(([x, dy, scale]) => (
        <path
          key={x}
          transform={`translate(${x} ${y + dy}) scale(${scale})`}
          d="M0 12 L16 -10 L38 -4 L42 18 L18 30 Z M16 -10 L18 30 M38 -4 L18 30"
          fill={ink}
          fillOpacity="0.14"
          stroke={ink}
          strokeOpacity="0.35"
        />
      ));
    case 'degree':
      return [
        [-10, 60, 90, 50],
        [190, 54, 130, 60],
        [40, 150, 110, 46],
        [176, 150, 96, 52],
      ].map(([x, dy, w, h]) => {
        const top = y + dy;
        return (
          <path
            key={x}
            d={`M${x} ${top + h / 2} Q${x + w * 0.1} ${top} ${x + w * 0.5} ${top} T${x + w} ${top + h * 0.6} Q${x + w * 0.8} ${top + h} ${x + w * 0.4} ${top + h} T${x} ${top + h / 2} Z`}
            fill={ink}
            fillOpacity="0.1"
          />
        );
      });
    default:
      return null;
  }
}

function Slab({ layer, picked, delay }: { layer: Layer; picked: boolean; delay: string }) {
  const { id, y, height, slab } = layer;
  const bottom = y + height;
  const side = `M0 ${y} A150 26 0 0 0 300 ${y} V${bottom} A150 26 0 0 1 0 ${bottom} Z`;
  const cap = `M0 ${y} A150 26 0 0 1 300 ${y} A150 26 0 0 1 0 ${y} Z`;
  return (
    <g className={`${styles.slab} ${pick(picked)}`} style={{ animationDelay: delay }}>
      <clipPath id={`side-${id}`}>
        <path d={side} />
      </clipPath>
      <path d={cap} fill={slab} />
      <path d={cap} fill={ink} fillOpacity="0.22" />
      <path d={side} fill={slab} />
      <g clipPath={`url(#side-${id})`}>
        <Texture id={id} y={y} height={height} />
      </g>
      <path d={side} fill="url(#core-shade)" />
    </g>
  );
}

/** The career as a drilled core. Picking a slab pulls it out and describes it. */
export default function CoreSample() {
  const [picked, setPicked] = useState(0);
  const layer = layers[picked];
  // The core stacks up from the bottom, so the deepest slab lands first.
  const delay = (i: number) => `${(layers.length - 1 - i) * 0.13}s`;

  return (
    <div className={styles.sample}>
      <div className={styles.core} style={{ aspectRatio: `300 / ${CORE_HEIGHT}` }}>
        <svg aria-hidden="true" viewBox={`0 0 300 ${CORE_HEIGHT}`} className={styles.coreArt}>
          <defs>
            <linearGradient id="core-shade">
              <stop offset="0" stopColor="#fff" stopOpacity="0.1" />
              <stop offset="0.25" stopColor="#fff" stopOpacity="0.12" />
              <stop offset="0.6" stopColor="#0c0508" stopOpacity="0.05" />
              <stop offset="1" stopColor="#0c0508" stopOpacity="0.6" />
            </linearGradient>
          </defs>
          {/* Deepest first, so each slab covers the cap of the one below it. */}
          {layers
            .map((item, i) => <Slab key={item.id} layer={item} picked={i === picked} delay={delay(i)} />)
            .reverse()}
        </svg>
        {layers.map((item, i) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={i === picked}
            onClick={() => setPicked(i)}
            className={`${styles.slab} ${styles.slabButton} ${pick(i === picked)}`}
            style={{
              top: `${((item.y + 22) / CORE_HEIGHT) * 100}%`,
              height: `${(item.height / CORE_HEIGHT) * 100}%`,
              fontSize: item.height < 40 ? 16 : 21,
              animationDelay: delay(i),
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div aria-live="polite" className={styles.reading}>
        <div key={layer.id} className={styles.readingText}>
          <p className={styles.years}>{layer.period}</p>
          <p className={styles.readingTitle}>{layer.label}</p>
          <p>{layer.summary}</p>
          <a href={`#${layer.id}`} className={styles.link}>
            Read this layer
          </a>
        </div>
        <p className={styles.hint}>
          Ten years as a core sample. Newest on top, and each layer is as thick as the time it took. Pick one to pull it
          out.
        </p>
      </div>
    </div>
  );
}
