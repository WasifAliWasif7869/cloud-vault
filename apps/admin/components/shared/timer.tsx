"use client";

import { useEffect, useState } from "react";

interface TimerState {
  remaining: number;
  isExpired: boolean;
  formatted: string;
}

interface TimerProps {
  seconds: number;
  children: (state: TimerState) => React.ReactNode;
}

export default function Timer({ seconds, children }: TimerProps) {
  const [remaining, setRemaining] = useState(seconds);

  useEffect(() => {
    if (remaining <= 0) return;
    const id = setTimeout(() => setRemaining((r) => r - 1), 1000);
    return () => clearTimeout(id);
  }, [remaining]);

  return (
    <>
      {children({
        remaining,
        isExpired: remaining <= 0,
        formatted: formatTime(remaining),
      })}
    </>
  );
}

export function formatTime(totalSeconds: number) {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}
