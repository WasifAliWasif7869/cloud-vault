import { getPublicSettings } from "@/lib/public-settings";
import { getHeroStats } from "../../lib/stats";
import Stat from "../stat";

export default async function HeroStats() {
  const stats = getHeroStats(await getPublicSettings());

  return (
    <dl className="reveal mx-auto mt-20 grid max-w-4xl grid-cols-2 gap-8 border-t border-border pt-10 lg:grid-cols-4">
      {stats.map((stat) => (
        <Stat key={stat.label} label={stat.label}>
          {stat.value}
        </Stat>
      ))}
    </dl>
  );
}
