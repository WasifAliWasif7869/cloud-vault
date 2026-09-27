import { MarqueeRect } from "../hooks/use-marquee-selection";

export default function SelectionMarquee({
  rect,
}: {
  rect: MarqueeRect | null;
}) {
  if (!rect) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute rounded-xs border border-primary/60 bg-primary/15"
      style={rect}
    />
  );
}
