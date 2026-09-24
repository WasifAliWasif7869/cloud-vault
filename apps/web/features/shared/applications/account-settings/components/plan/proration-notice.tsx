"use client";

import { useSubscription } from "@/hooks/use-subscription";
import { Info } from "lucide-react";
import { isSubscriptionActive } from "../../lib/subscription";

export default function ProrationNotice() {
  const { subscription } = useSubscription();

  if (!isSubscriptionActive(subscription)) return null;

  return (
    <p className="flex items-start gap-2.5 rounded-lg border border-info/30 bg-info-muted p-3 text-sm text-info-text">
      <Info className="mt-0.5 size-4 shrink-0" />
      <span className="text-pretty">
        Change plans any time. Whatever your current plan still has left is
        taken off, so you only pay the difference for the days remaining. If
        that leaves money over — say you move from Premium down to Pro — it
        stays as credit on your account and covers your next bills one after
        another until it runs out, rather than being refunded to your card. You
        will see the exact amount before anything is charged.
      </span>
    </p>
  );
}
