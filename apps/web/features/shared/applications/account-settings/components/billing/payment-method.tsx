"use client";

import { useSubscription } from "@/hooks/use-subscription";
import { CreditCard } from "lucide-react";
import { hasCardDetails } from "../../lib/subscription";
import UpdatePaymentMethodButton from "./update-payment-method-button";

export default function PaymentMethod() {
  const { subscription } = useSubscription();
  const card = subscription?.card;

  if (!card || !hasCardDetails(card)) return null;

  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/40 p-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
        <CreditCard className="size-5" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="text-sm font-medium text-foreground-strong">
          <span className="capitalize">{card.brand || "Card"}</span> ••••{" "}
          {card.last4}
        </span>
        <span className="text-xs text-muted-foreground tabular-nums">
          Expires {String(card.expMonth).padStart(2, "0")}/{card.expYear}
        </span>
      </div>
      <UpdatePaymentMethodButton />
    </div>
  );
}
