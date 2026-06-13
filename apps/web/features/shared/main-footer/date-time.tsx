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

export default function DateTime() {
  const minutes = useSyncExternalStore(
    subscribe,
    getMinuteSnapshot,
    getMinuteSnapshot,
  );
  const now = new Date(minutes * 60_000);

  return (
    <div className="flex flex-col items-center leading-tight tabular-nums">
      <span className="text-xs font-semibold" suppressHydrationWarning>
        {now.toLocaleTimeString(undefined, {
          hour: "2-digit",
          minute: "2-digit",
        })}
      </span>
      <span className="text-xs text-muted-foreground" suppressHydrationWarning>
        {now.toLocaleDateString(undefined, {
          day: "2-digit",
          month: "2-digit",
          year: "2-digit",
        })}
      </span>
    </div>
  );
}
