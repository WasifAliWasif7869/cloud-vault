import { formatPrice } from "@/lib/format";

interface PricingPriceProps {
  price: number;
  billingPeriod: string;
}

export default function PricingPrice({
  price,
  billingPeriod,
}: PricingPriceProps) {
  return (
    <p className="flex flex-wrap items-baseline gap-x-1.5">
      <span className="text-4xl tracking-tight text-foreground-strong tabular-nums">
        {formatPrice(price)}
      </span>
      <span className="text-sm text-muted-foreground">
        {billingPeriod === "forever" ? "forever" : `/ ${billingPeriod}`}
      </span>
    </p>
  );
}
