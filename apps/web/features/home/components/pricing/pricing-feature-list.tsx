import CheckItem from "../check-item";

export default function PricingFeatureList({
  highlights,
}: {
  highlights: string[];
}) {
  return (
    <ul className="flex flex-col gap-3">
      {highlights.map((highlight) => (
        <CheckItem key={highlight}>{highlight}</CheckItem>
      ))}
    </ul>
  );
}
