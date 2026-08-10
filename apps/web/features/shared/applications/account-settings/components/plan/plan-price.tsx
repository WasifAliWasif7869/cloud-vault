import { formatPrice } from "@/lib/format";

interface PlanPriceProps {
  price: number;
  billingPeriod: string;
}

export default function PlanPrice({ price, billingPeriod }: PlanPriceProps) {
  return (
    <p className="flex flex-wrap items-baseline gap-x-1.5">
      <span className="text-3xl tracking-tight text-foreground-strong tabular-nums">
        {formatPrice(price)}
      </span>
      <span className="text-sm text-muted-foreground">
        {billingPeriod === "forever" ? "forever" : `/ ${billingPeriod}`}
      </span>
    </p>
  );
}
