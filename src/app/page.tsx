import Flight from '@/components/Flight';
import PortfolioPages from '@/components/PortfolioPages';
import { profile, stops } from '@/data/portfolio';

const headerLinks = [
  { label: 'GitHub', href: profile.github },
  { label: 'LinkedIn', href: profile.linkedin },
  { label: 'Email', href: `mailto:${profile.email}` },
];

export default function Home() {
  return (
    <Flight name={profile.name} links={headerLinks} stops={stops}>
      <PortfolioPages />
    </Flight>
  );
}
