import { PLANS } from "@/lib/plans";
import { formatBytes } from "@/lib/format";
import HeroActions from "../hero/hero-actions";
import Section from "../section";
import SurfaceCard from "../surface-card";

export default function CtaSection() {
  return (
    <Section>
      <SurfaceCard
        tone="elevated"
        padding="none"
        className="reveal items-center gap-6 overflow-hidden bg-hero-gradient px-6 py-16 text-center sm:px-12 sm:py-20"
      >
        <h2 className="max-w-2xl text-3xl text-balance sm:text-4xl">
          Start with {formatBytes(PLANS.FREE.totalStorageBytes, 0)}. Bring the
          rest when you&apos;re ready.
        </h2>
        <p className="max-w-xl text-base/relaxed text-pretty text-muted-foreground">
          No card, no setup call, no import wizard. Sign up, drop in a file,
          connect your Drive if you want to.
        </p>
        <HeroActions />
      </SurfaceCard>
    </Section>
  );
}
