import { formatBytes, formatMinorAmount } from "@/lib/format";
import type { SubscribeApiResponse } from "../../hooks/use-subscribe-plan";

export default function SubscribeSummary({
  checkout,
}: {
  checkout: SubscribeApiResponse;
}) {
  const { subscription, amountDue } = checkout;

  return (
    <dl className="flex flex-col gap-2 rounded-lg border border-border bg-muted/40 p-4 text-sm">
      <div className="flex items-center justify-between gap-4">
        <dt className="text-muted-foreground">Plan</dt>
        <dd className="font-medium text-foreground-strong">
          {subscription.name}
        </dd>
      </div>
      <div className="flex items-center justify-between gap-4">
        <dt className="text-muted-foreground">Storage</dt>
        <dd>{formatBytes(subscription.totalStorageBytes, 0)}</dd>
      </div>
      <div className="flex items-center justify-between gap-4">
        <dt className="text-muted-foreground">Billed</dt>
        <dd>Every {subscription.billingPeriod}</dd>
      </div>
      <div className="flex items-center justify-between gap-4 border-t border-border pt-2">
        <dt className="text-muted-foreground">Due today</dt>
        <dd className="text-base font-medium text-foreground-strong tabular-nums">
          {formatMinorAmount(amountDue)}
        </dd>
      </div>
    </dl>
  );
}
