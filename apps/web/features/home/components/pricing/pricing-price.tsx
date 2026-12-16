import { formatPrice } from "@cloudvault/settings";
import type { Plan } from "@/lib/plans";

type PricingPriceProps = Pick<Plan, "price" | "billingPeriod">;

export default function PricingPrice({
  price,
  billingPeriod,
}: PricingPriceProps) {
  return (
    <p className="flex flex-wrap items-baseline gap-x-1.5">
      <span className="text-4xl tracking-tight text-foreground-strong tabular-nums">
        {formatPrice(price, billingPeriod)}
      </span>
      {price === 0 && (
        <span className="text-sm text-muted-foreground">forever</span>
      )}
    </p>
  );
}
