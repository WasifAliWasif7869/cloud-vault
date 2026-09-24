"use client";

import { useSubscription } from "@/hooks/use-subscription";
import { formatDate } from "@/lib/date";
import { CalendarClock, TriangleAlert } from "lucide-react";
import { hasLiveSubscription, hasPaymentIssue } from "../../lib/subscription";

export default function SubscriptionNotice() {
  const { subscription } = useSubscription();

  if (!subscription || !hasLiveSubscription(subscription)) return null;

  const endsOn = subscription.currentPeriodEnd
    ? formatDate(subscription.currentPeriodEnd * 1000, "MMM d, yyyy")
    : null;

  if (subscription.cancelAtPeriodEnd) {
    return (
      <p
        role="status"
        className="flex items-start gap-2.5 rounded-lg border border-warning/30 bg-warning-muted p-3 text-sm text-warning-text"
      >
        <TriangleAlert className="mt-0.5 size-4 shrink-0" />
        <span className="text-pretty">
          Your subscription is cancelled and will end
          {endsOn ? ` on ${endsOn}` : " at the end of this period"}. You keep
          full access until then, and you can resume before that date.
        </span>
      </p>
    );
  }

  if (hasPaymentIssue(subscription)) {
    return (
      <p
        role="status"
        className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive-text"
      >
        <TriangleAlert className="mt-0.5 size-4 shrink-0" />
        <span className="text-pretty">
          Your last payment failed. Update your card to keep your plan active.
        </span>
      </p>
    );
  }

  if (endsOn)
    return (
      <p className="flex items-center gap-2.5 text-sm text-muted-foreground">
        <CalendarClock className="size-4 shrink-0" />
        Renews on <span className="text-foreground">{endsOn}</span>
      </p>
    );

  return null;
}
