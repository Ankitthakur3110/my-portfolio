import Flight from '@/components/Flight';
import PortfolioPages from '@/components/PortfolioPages';
import { pages, profile } from '@/data/portfolio';

export default function Home() {
  return (
    <Flight name={profile.name} stops={pages.map(({ id, label }) => ({ id, label }))}>
      <PortfolioPages />
    </Flight>
  );
}
