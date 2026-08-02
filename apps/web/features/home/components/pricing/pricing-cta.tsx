import NextLink from "next/link";
import { Button } from "@/components/ui/button";
import type { PlanId } from "@/lib/plans";
import { ROUTES } from "@/lib/routes";
import { FEATURED_PLAN_ID, PLAN_CTA_LABEL } from "../../lib/pricing";

export default function PricingCta({ planId }: { planId: PlanId }) {
  return (
    <Button
      variant="outline"
      size="xl"
      nativeButton={false}
      render={<NextLink href={ROUTES.AUTH_SIGN_UP} />}
      data-featured={planId === FEATURED_PLAN_ID || undefined}
      className="w-full data-featured:border-transparent data-featured:bg-primary data-featured:text-primary-foreground data-featured:hover:bg-primary/90"
    >
      {PLAN_CTA_LABEL[planId]}
    </Button>
  );
}
