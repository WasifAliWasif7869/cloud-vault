import { HERO_STATS } from "../../lib/stats";
import Stat from "../stat";

export default function HeroStats() {
  return (
    <dl className="reveal mx-auto mt-20 grid max-w-4xl grid-cols-2 gap-8 border-t border-border pt-10 lg:grid-cols-4">
      {HERO_STATS.map((stat) => (
        <Stat key={stat.label} label={stat.label}>
          {stat.value}
        </Stat>
      ))}
    </dl>
  );
}
