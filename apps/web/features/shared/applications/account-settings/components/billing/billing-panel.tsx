"use client";

import { Badge } from "@cloudvault/ui/components/badge";
import { useSubscription } from "@/hooks/use-subscription";
import { PLAN_BADGE_VARIANT } from "@/lib/plans";
import { hasLiveSubscription } from "../../lib/subscription";
import CancelSubscriptionButton from "./cancel-subscription-button";
import PaymentMethod from "./payment-method";
import ResumeSubscriptionButton from "./resume-subscription-button";
import SubscriptionNotice from "./subscription-notice";

export default function BillingPanel() {
  const { subscription } = useSubscription();

  if (!subscription || !hasLiveSubscription(subscription)) return null;

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-border bg-muted/40 p-5">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-base">Current subscription</h3>
        <Badge variant={PLAN_BADGE_VARIANT[subscription.id]}>
          {subscription.name}
        </Badge>
      </div>

      <SubscriptionNotice />
      <PaymentMethod />

      <div className="flex flex-wrap gap-2">
        <ResumeSubscriptionButton />
        <CancelSubscriptionButton />
      </div>
    </section>
  );
}
