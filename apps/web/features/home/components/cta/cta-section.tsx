import { formatBytes } from "@cloudvault/settings";
import { getPlan } from "@/lib/plans";
import { getPublicSettings } from "@/lib/public-settings";
import HeroActions from "../hero/hero-actions";
import Section from "../section";
import SurfaceCard from "../surface-card";

export default async function CtaSection() {
  const settings = await getPublicSettings();
  const free = getPlan(settings, "free");

  return (
    <Section>
      <SurfaceCard
        tone="elevated"
        padding="none"
        className="reveal items-center gap-6 overflow-hidden bg-hero-gradient px-6 py-16 text-center sm:px-12 sm:py-20"
      >
        <h2 className="max-w-2xl text-3xl text-balance sm:text-4xl">
          {free
            ? `Start with ${formatBytes(free.limits.storageBytes)}. Bring the rest when you're ready.`
            : "Start free. Bring the rest when you're ready."}
        </h2>
        <p className="max-w-xl text-base/relaxed text-pretty text-muted-foreground">
          {settings.features.googleDrive
            ? "No card, no setup call, no import wizard. Sign up, drop in a file, connect your Drive if you want to."
            : "No card, no setup call, no import wizard. Sign up and drop in a file."}
        </p>
        <HeroActions />
      </SurfaceCard>
    </Section>
  );
}
