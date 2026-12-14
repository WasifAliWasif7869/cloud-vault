"use client";

import { useEffect, useState } from "react";
import { formatDuration } from "../../lib/chat";

const TICK_MS = 100;

export default function ElapsedTime({ startedAt }: { startedAt: number }) {
  const [now, setNow] = useState(startedAt);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), TICK_MS);
    return () => clearInterval(id);
  }, []);

  return <>{formatDuration(Math.max(0, now - startedAt))}</>;
}
