"use client";

import { useGetProfile } from "@/hooks/use-get-profile";
import { CreditCardIcon } from "lucide-react";

const CANCELED_STATUSES = ["canceled", "incomplete_expired", "unpaid"];

export default function SubscriptionDeletionNotice() {
  const { data } = useGetProfile();
  const subscription = data?.user.subscription;

  if (
    !subscription?.subscriptionId ||
    CANCELED_STATUSES.includes(subscription.status ?? "")
  ) {
    return null;
  }

  return (
    <p className="ms-12 flex items-start gap-2 rounded-md border border-warning-text/20 bg-warning-muted p-2 text-xs text-pretty text-warning-text">
      <CreditCardIcon className="mt-px size-3.5 shrink-0" />
      Your {subscription.name} subscription will be cancelled immediately and
      your saved card removed.
    </p>
  );
}
