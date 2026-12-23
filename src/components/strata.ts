import { chapters } from '@/data/portfolio';

const colors: Record<string, { slab: string; section: string }> = {
  trading: { slab: '#6a2436', section: '#6a2436' },
  xperimentor: { slab: '#43305f', section: '#43305f' },
  blaze: { slab: '#17484a', section: '#17484a' },
  ehg: { slab: '#6b4517', section: '#6b4517' },
  degree: { slab: '#51474b', section: '#2c2629' },
};
const fallback = { slab: '#51474b', section: '#2c2629' };

export const PX_PER_MONTH = 5;
export const TOP = 30;

export type Layer = (typeof chapters)[number] & { slab: string; section: string; y: number; height: number };

/** The chapters as slabs of rock, each as thick as the time it took. */
export const layers = chapters.reduce<Layer[]>((all, chapter) => {
  const above = all[all.length - 1];
  return [
    ...all,
    {
      ...chapter,
      ...(colors[chapter.id] ?? fallback),
      y: above ? above.y + above.height : TOP,
      height: chapter.months * PX_PER_MONTH,
    },
  ];
}, []);

const deepest = layers[layers.length - 1];
export const CORE_BOTTOM = deepest.y + deepest.height;
/** Room for the curved bottom of the core. */
export const CORE_HEIGHT = CORE_BOTTOM + 50;
