import Flight from '@/components/Flight';
import PortfolioPages from '@/components/PortfolioPages';
import { profile, stops } from '@/data/portfolio';

const headerLinks = [
  { label: 'GitHub', href: profile.github },
  { label: 'LinkedIn', href: profile.linkedin },
  { label: 'Email', href: `mailto:${profile.email}` },
];

// Runs before the first paint, so the page does not flash up ahead of the launch. The launch
// plays on every visit and every refresh, which starts again from the intro, and is shorter once
// this browser has seen it. It is left out for people who prefer less motion, and for links that
// lead straight to one section.
const prepareLaunch = `try {
  if (location.hash && performance.getEntriesByType('navigation')[0]?.type === 'reload')
    history.replaceState(null, '', location.pathname + location.search);
  if (!location.hash && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.dataset.launch = 'full';
    if (localStorage.getItem('launch-seen')) document.documentElement.dataset.launch = 'short';
    localStorage.setItem('launch-seen', '1');
  }
} catch {}`;

export default function Home() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: prepareLaunch }} />
      <Flight name={profile.name} links={headerLinks} stops={stops}>
        <PortfolioPages />
      </Flight>
    </>
  );
}
