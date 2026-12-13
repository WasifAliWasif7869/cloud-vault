"use client";

import { documentKindLabel } from "@/features/shared/common/documents/lib/document-kind";
import { formatBytes, formatClockTime } from "@/lib/format";
import { useMediaState } from "@vidstack/react";
import type { PlayableDocument } from "../../../types/documents";

export default function TrackInfo({
  document,
}: {
  document: PlayableDocument;
}) {
  const duration = useMediaState("duration");

  return (
    <div className="flex w-full min-w-0 flex-col items-center gap-1 text-center">
      <h2
        className="max-w-full truncate text-base font-semibold text-foreground-strong"
        title={document.name}
      >
        {document.name}
      </h2>
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <span>{documentKindLabel(document)}</span>
        <span aria-hidden>·</span>
        <span className="tabular-nums">{formatBytes(document.size)}</span>
        {duration > 0 ? (
          <>
            <span aria-hidden>·</span>
            <span className="tabular-nums">{formatClockTime(duration)}</span>
          </>
        ) : null}
      </p>
    </div>
  );
}
