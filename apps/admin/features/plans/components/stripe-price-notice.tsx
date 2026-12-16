import { InfoIcon } from "lucide-react";

export default function StripePriceNotice() {
  return (
    <div
      role="note"
      className="flex items-start gap-2 rounded-lg border border-warning/30 bg-warning-muted p-3 text-sm text-warning-text"
    >
      <InfoIcon className="mt-0.5 size-4 shrink-0" />
      <span className="text-pretty">
        Changing a paid plan&apos;s price creates a new Stripe price. New
        subscribers pay the new price; existing subscribers keep the price they
        signed up with.
      </span>
    </div>
  );
}
