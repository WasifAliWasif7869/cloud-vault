import { ProgressBar } from "@cloudvault/ui/components/progress-bar";
import { QUOTA_LABELS, type QuotaKey } from "@/features/shared/lib/limits";
import { formatNumber } from "@/lib/format";
import { usagePercent, usageVariant } from "../../lib/user-detail";

export default function UsageRow({
  quota,
  used,
  limit,
}: {
  quota: QuotaKey;
  used: number;
  limit: number | null;
}) {
  const percent = usagePercent(used, limit);
  const limitLabel =
    limit === null
      ? "Unlimited"
      : limit === 0
        ? "Not included"
        : formatNumber(limit);

  return (
    <li className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="text-foreground">{QUOTA_LABELS[quota]}</span>
        <span className="text-xs text-muted-foreground tabular-nums">
          <span className="font-medium text-foreground-strong">
            {formatNumber(used)}
          </span>{" "}
          / {limitLabel}
        </span>
      </div>
      <ProgressBar
        value={limit === null ? 0 : percent}
        variant={limit === null ? "muted" : usageVariant(percent)}
        aria-label={`${QUOTA_LABELS[quota]} used today`}
      />
    </li>
  );
}
