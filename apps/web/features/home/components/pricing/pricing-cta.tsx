import NextLink from "next/link";
import { Button } from "@cloudvault/ui/components/button";
import type { Plan } from "@/lib/plans";
import { getPublicSettings } from "@/lib/public-settings";
import { ROUTES } from "@/lib/routes";
import { FEATURED_PLAN_ID, getPlanCtaLabel } from "../../lib/pricing";

export default async function PricingCta({ plan }: { plan: Plan }) {
  const { features } = await getPublicSettings();
  if (!features.signups) return null;

  return (
    <Button
      variant="outline"
      size="xl"
      nativeButton={false}
      render={<NextLink href={ROUTES.AUTH_SIGN_UP} />}
      data-featured={plan.id === FEATURED_PLAN_ID || undefined}
      className="w-full data-featured:border-transparent data-featured:bg-primary data-featured:text-primary-foreground data-featured:hover:bg-primary/90"
    >
      {getPlanCtaLabel(plan)}
    </Button>
  );
}
