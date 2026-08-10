import { HOME_SECTION_ID } from "../../lib/nav";
import Section from "../section";
import SectionHeading from "../section-heading";
import PricingGrid from "./pricing-grid";

export default function PricingSection() {
  return (
    <Section id={HOME_SECTION_ID.PRICING}>
      <SectionHeading
        centered
        eyebrow="Pricing"
        title="Simple storage, simple pricing."
      >
        Start free. Move up when you run out of room — not before.
      </SectionHeading>

      <PricingGrid />

      <p className="reveal mt-10 text-center text-xs text-muted-foreground">
        Prices in PKR. Cancel any time — your files stay readable and
        downloadable on the Free plan.
      </p>
    </Section>
  );
}
