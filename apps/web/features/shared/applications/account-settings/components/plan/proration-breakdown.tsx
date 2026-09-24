import { formatDate } from "@/lib/date";
import type { PreviewSubscriptionApiResponse } from "../../hooks/use-preview-subscription";
import { formatMinorAmount } from "@/lib/format";

export default function ProrationBreakdown({
  preview,
}: {
  preview: PreviewSubscriptionApiResponse;
}) {
  const {
    currency,
    isProrated,
    total,
    amountDue,
    prorationCharge,
    prorationCredit,
    creditBalanceApplied,
    remainingCreditBalance,
  } = preview;

  const charge = isProrated && prorationCharge > 0 ? prorationCharge : total;
  const renewsOn =
    preview.lines.reduce(
      (latest, line) => Math.max(latest, line.periodEnd),
      0,
    ) || preview.nextBillingDate;

  return (
    <div className="flex flex-col gap-3">
      <dl className="flex flex-col gap-2.5 rounded-lg border border-border bg-muted/40 p-4 text-sm">
        <div className="flex items-start justify-between gap-4">
          <dt className="text-pretty text-muted-foreground">
            {preview.plan.name}
            {isProrated
              ? ` until ${formatDate(renewsOn * 1000, "MMM d, yyyy")}`
              : ` · one ${preview.plan.billingPeriod}`}
          </dt>
          <dd className="shrink-0 tabular-nums">
            {formatMinorAmount(charge, currency)}
          </dd>
        </div>

        {prorationCredit > 0 && (
          <div className="flex items-start justify-between gap-4">
            <dt className="text-pretty text-muted-foreground">
              Unused time on {preview.currentPlan.name}
            </dt>
            <dd className="shrink-0 text-success-text tabular-nums">
              −{formatMinorAmount(prorationCredit, currency)}
            </dd>
          </div>
        )}

        {creditBalanceApplied > 0 && (
          <div className="flex items-start justify-between gap-4">
            <dt className="text-pretty text-muted-foreground">
              Credit already on your account
            </dt>
            <dd className="shrink-0 text-success-text tabular-nums">
              −{formatMinorAmount(creditBalanceApplied, currency)}
            </dd>
          </div>
        )}

        <div className="flex items-center justify-between gap-4 border-t border-border pt-2.5">
          <dt className="font-medium text-foreground-strong">You pay today</dt>
          <dd className="text-base font-medium text-foreground-strong tabular-nums">
            {formatMinorAmount(amountDue, currency)}
          </dd>
        </div>
      </dl>

      {remainingCreditBalance > 0 ? (
        <p className="text-xs text-pretty text-success-text">
          {formatMinorAmount(remainingCreditBalance, currency)} is left over and
          stays as credit on your account. We put it toward your{" "}
          {preview.plan.name} bills, one after another, until it runs out — it
          is not refunded to your card.
        </p>
      ) : (
        <p className="text-xs text-pretty text-muted-foreground">
          From {formatDate(renewsOn * 1000, "MMM d, yyyy")} you pay the full{" "}
          {preview.plan.name} price every {preview.plan.billingPeriod}.
        </p>
      )}
    </div>
  );
}
