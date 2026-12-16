"use client";

import Loader from "@/components/shared/loader";
import { Button } from "@cloudvault/ui/components/button";
import { useSubscription } from "@/hooks/use-subscription";
import { getPaidPlanKey, type Plan } from "@/lib/plans";
import dynamic from "next/dynamic";
import { useState } from "react";
import { toast } from "sonner";
import { usePreviewSubscription } from "../../hooks/use-preview-subscription";
import type { PreviewSubscriptionApiResponse } from "../../hooks/use-preview-subscription";
import {
  useSubscribePlan,
  type SubscribeApiResponse,
} from "../../hooks/use-subscribe-plan";
import { FEATURED_PLAN_ID } from "../../lib/plan-config";
import { isSubscriptionActive } from "../../lib/subscription";

const SubscribeModal = dynamic(() => import("./subscribe-modal"), {
  ssr: false,
});
const SwitchPlanModal = dynamic(() => import("./switch-plan-modal"), {
  ssr: false,
});

export default function PlanCta({ plan }: { plan: Plan }) {
  const { subscription, isPending } = useSubscription();
  const preview = usePreviewSubscription();
  const subscribe = useSubscribePlan();

  const [quote, setQuote] = useState<PreviewSubscriptionApiResponse | null>(
    null,
  );
  const [checkout, setCheckout] = useState<SubscribeApiResponse | null>(null);

  const isCurrent = subscription?.id === plan.id;
  const paidPlanKey = getPaidPlanKey(plan.id);
  const isSwitching = isSubscriptionActive(subscription);
  const isBusy = preview.isPending || subscribe.isPending;

  function startSubscribe() {
    if (!paidPlanKey) return;

    subscribe.mutate(paidPlanKey, {
      onSuccess: (response) => {
        setQuote(null);
        if (response.requiresPayment && response.clientSecret) {
          setCheckout(response);
          return;
        }
        toast.success(`You're on ${response.plan.name}.`);
      },
    });
  }

  function handleClick() {
    if (!paidPlanKey) return;

    if (isSwitching) {
      preview.mutate(paidPlanKey, { onSuccess: setQuote });
      return;
    }
    startSubscribe();
  }

  return (
    <>
      <Button
        variant={plan.id === FEATURED_PLAN_ID ? "brand" : "outline"}
        size="xl"
        onClick={handleClick}
        disabled={isPending || isCurrent || !paidPlanKey || isBusy}
        aria-busy={isBusy || undefined}
        className="w-full"
      >
        {isBusy && <Loader className="grow-0" />}
        {isCurrent
          ? "Current plan"
          : !paidPlanKey
            ? "Downgrade"
            : isSwitching
              ? `Preview ${plan.name}`
              : `Choose ${plan.name}`}
      </Button>

      {quote && (
        <SwitchPlanModal
          preview={quote}
          open
          setOpen={(open) => !open && setQuote(null)}
          onConfirm={startSubscribe}
          isConfirming={subscribe.isPending}
        />
      )}

      {checkout && (
        <SubscribeModal
          checkout={checkout}
          open
          setOpen={(open) => !open && setCheckout(null)}
        />
      )}
    </>
  );
}
