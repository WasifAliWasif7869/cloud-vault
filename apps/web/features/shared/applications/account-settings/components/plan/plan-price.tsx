import { formatPrice } from "@cloudvault/settings";
import type { Plan } from "@/lib/plans";

type PlanPriceProps = Pick<Plan, "price" | "billingPeriod">;

export default function PlanPrice({ price, billingPeriod }: PlanPriceProps) {
  return (
    <p className="flex flex-wrap items-baseline gap-x-1.5">
      <span className="text-3xl tracking-tight text-foreground-strong tabular-nums">
        {formatPrice(price, billingPeriod)}
      </span>
      {price === 0 && (
        <span className="text-sm text-muted-foreground">forever</span>
      )}
    </p>
  );
}
