import Flight from '@/components/Flight';
import PortfolioPages from '@/components/PortfolioPages';
import { profile, stops } from '@/data/portfolio';

export default function Home() {
  return (
    <Flight name={profile.name} stops={stops}>
      <PortfolioPages />
    </Flight>
  );
}
