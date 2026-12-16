"use client";

import { ProgressBar } from "@cloudvault/ui/components/progress-bar";
import type { ProcessingProgressPayload } from "@/features/my-files/hooks/use-processing-progress-events";
import { useSocketEvent } from "@/hooks/use-socket-event";
import { useState } from "react";

export default function NotificationProgress({
  documentId,
}: {
  documentId: string;
}) {
  const [progress, setProgress] = useState<number | null>(null);

  useSocketEvent("processing-progress", (event) => {
    const payload = event as ProcessingProgressPayload;
    if (payload.documentIds.includes(documentId)) setProgress(payload.progress);
  });

  return (
    <div className="flex items-center gap-2">
      <ProgressBar
        value={progress}
        variant="info"
        aria-label="Processing progress"
        className="h-1 flex-1"
      />
      <span className="w-14 text-right text-[11px] text-muted-foreground tabular-nums">
        {progress === null ? "Starting…" : `${progress}%`}
      </span>
    </div>
  );
}
