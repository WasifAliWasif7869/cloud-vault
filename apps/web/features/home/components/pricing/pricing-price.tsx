interface PricingPriceProps {
  price: number;
  billingPeriod: string;
}

export default function PricingPrice({
  price,
  billingPeriod,
}: PricingPriceProps) {
  return (
    <p className="flex items-baseline gap-1.5">
      <span className="text-4xl tracking-tight text-foreground-strong tabular-nums">
        ${price}
      </span>
      <span className="text-sm text-muted-foreground">
        {billingPeriod === "forever" ? "forever" : `/ ${billingPeriod}`}
      </span>
    </p>
  );
}
