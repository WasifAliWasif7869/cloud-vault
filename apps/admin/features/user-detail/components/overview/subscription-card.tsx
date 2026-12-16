"use client";

import { Badge } from "@cloudvault/ui/components/badge";
import SectionCard from "@/components/shared/section-card";
import PlanBadge from "@/features/shared/components/plan-badge";
import { formatDate } from "@/lib/date";
import { useUserDetail } from "../../hooks/use-user-detail";
import { hasCardDetails, SUBSCRIPTION_STATUS } from "../../lib/user-detail";
import DetailRow from "./detail-row";

export default function SubscriptionCard() {
  const { data } = useUserDetail();
  if (!data) return null;
  const { user, subscription } = data;
  const status = subscription.status
    ? (SUBSCRIPTION_STATUS[subscription.status] ?? {
        label: subscription.status,
        variant: "neutral" as const,
      })
    : null;
  const periodEnd = subscription.currentPeriodEnd
    ? formatDate(subscription.currentPeriodEnd * 1000, "MMM d, yyyy")
    : null;

  return (
    <SectionCard title="Plan & subscription">
      <dl className="flex flex-col divide-y divide-border">
        <DetailRow label="Plan">
          <PlanBadge planId={user.plan.id} name={user.plan.name} />
        </DetailRow>
        <DetailRow label="Status">
          {status ? (
            <Badge variant={status.variant}>{status.label}</Badge>
          ) : (
            <span className="text-muted-foreground">No subscription</span>
          )}
        </DetailRow>
        <DetailRow label={subscription.cancelAtPeriodEnd ? "Ends" : "Renews"}>
          {periodEnd ?? "—"}
        </DetailRow>
        <DetailRow label="Card">
          {subscription.card && hasCardDetails(subscription.card) ? (
            <span className="tabular-nums">
              <span className="capitalize">
                {subscription.card.brand || "Card"}
              </span>{" "}
              •••• {subscription.card.last4} ·{" "}
              {String(subscription.card.expMonth).padStart(2, "0")}/
              {subscription.card.expYear}
            </span>
          ) : (
            "—"
          )}
        </DetailRow>
        <DetailRow label="Customer">
          <span className="font-mono text-xs select-all">
            {subscription.customerId ?? "—"}
          </span>
        </DetailRow>
        <DetailRow label="Subscription">
          <span className="font-mono text-xs select-all">
            {subscription.subscriptionId ?? "—"}
          </span>
        </DetailRow>
      </dl>
    </SectionCard>
  );
}
