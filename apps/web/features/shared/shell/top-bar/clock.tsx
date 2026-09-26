"use client";

import { useSyncExternalStore } from "react";

function subscribe(onStoreChange: () => void) {
  const id = setInterval(onStoreChange, 250);
  return () => clearInterval(id);
}

// Floored to the second so the component only re-renders when the display changes
function getSecondSnapshot() {
  return Math.floor(Date.now() / 1000);
}

function getServerSnapshot() {
  return null;
}

export default function Clock() {
  const seconds = useSyncExternalStore(
    subscribe,
    getSecondSnapshot,
    getServerSnapshot,
  );
  if (seconds === null) return <span className="text-xs font-medium" />;
  const now = new Date(seconds * 1000);

  return (
    <span className="text-xs font-medium tabular-nums" suppressHydrationWarning>
      {now.toLocaleDateString(undefined, {
        weekday: "short",
        day: "numeric",
        month: "short",
      })}
      {"  "}
      {now.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      })}
    </span>
  );
}
