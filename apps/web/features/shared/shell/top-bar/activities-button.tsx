"use client";

import { useActivitiesOverlay } from "@/stores/use-activities-overlay";
import { cn } from "@/lib/utils";

export default function ActivitiesButton() {
  const open = useActivitiesOverlay((state) => state.open);
  const toggle = useActivitiesOverlay((state) => state.toggle);

  return (
    <button
      type="button"
      onClick={toggle}
      data-tour="activities"
      data-active={open || undefined}
      aria-expanded={open}
      className={cn(
        "hover:bg-chrome-control data-active:bg-chrome-control-hover h-7 rounded-b-md px-3 text-xs font-medium transition-colors duration-(--duration-fast) ease-out-quad",
      )}
    >
      Activities
    </button>
  );
}
