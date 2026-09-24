"use client";

import { useSyncExternalStore } from "react";

function subscribe(onStoreChange: () => void) {
  const id = setInterval(onStoreChange, 1000);
  return () => clearInterval(id);
}

// Floored to the minute so the component only re-renders when the display changes
function getMinuteSnapshot() {
  return Math.floor(Date.now() / 60_000);
}

export default function Clock() {
  const minutes = useSyncExternalStore(
    subscribe,
    getMinuteSnapshot,
    getMinuteSnapshot,
  );
  const now = new Date(minutes * 60_000);

  return (
    <span className="text-xs font-medium tabular-nums" suppressHydrationWarning>
      {now.toLocaleDateString(undefined, {
        weekday: "short",
        day: "numeric",
        month: "short",
      })}
      {"  "}
      {now.toLocaleTimeString(undefined, {
        hour: "2-digit",
        minute: "2-digit",
      })}
    </span>
  );
}
