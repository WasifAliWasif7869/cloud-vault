import HeroMockup from "../mockup/hero-mockup";
import Section from "../section";
import HeroCopy from "./hero-copy";
import HeroStats from "./hero-stats";

export default function HeroSection() {
  return (
    <Section className="bg-hero-gradient pt-16 pb-20 sm:pt-24 sm:pb-28">
      <HeroCopy />

      <div className="mx-auto mt-16 max-w-5xl motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-95 motion-safe:delay-150 motion-safe:duration-1000 motion-safe:fill-mode-both">
        <HeroMockup />
      </div>

      <HeroStats />
    </Section>
  );
}
