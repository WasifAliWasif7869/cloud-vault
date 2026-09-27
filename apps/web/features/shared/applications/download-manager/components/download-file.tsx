import { formatBytes } from "@/lib/format";
import type { ReactNode } from "react";
import {
  formatEta,
  formatPreparation,
  getPreparationPercent,
  getProgressPercent,
  STATUS_LABEL,
} from "../lib/download-format";
import type { DownloadItem } from "../types";
import DownloadStatusIcon from "./download-status-icon";
import SegmentProgressBar from "./segment-progress-bar";

export default function DownloadFile({
  item,
  children,
}: {
  item: DownloadItem;
  children?: ReactNode;
}) {
  const progress = getProgressPercent(item);
  const isDownloading = item.status === "downloading";
  const eta = isDownloading ? formatEta(item) : null;
  const isPreparingZip = item.kind === "zip" && item.status === "preparing";

  return (
    <div className="border-b border-border px-3 py-2.5 last:border-b-0">
      <div className="flex items-center gap-3">
        <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted">
          <DownloadStatusIcon status={item.status} />
        </div>
        <div className="min-w-0 flex-1">
          <p
            title={item.name}
            className="truncate text-sm font-medium text-foreground-strong"
          >
            {item.name}
          </p>
          <p className="text-xs text-muted-foreground">
            {item.status === "completed"
              ? formatBytes(item.size)
              : isPreparingZip
                ? item.preparation
                  ? `ZIP · checked ${formatBytes(item.preparation.checkedBytes)} of ${formatBytes(item.preparation.totalBytes)}`
                  : "ZIP · preparing files"
                : item.kind === "zip"
                  ? `ZIP · ${formatBytes(item.received)} / ${formatBytes(item.size)}`
                  : `${formatBytes(item.received)} / ${formatBytes(item.size)}`}
          </p>
        </div>
        <div className="flex items-center">{children}</div>
      </div>

      <div className="mt-2">
        <SegmentProgressBar item={item} />
      </div>

      <div className="mt-1 flex items-center justify-between gap-2 text-xs">
        <span
          data-status={item.status}
          className="truncate font-medium data-[status=preparing]:text-info-text data-[status=queued]:text-muted-foreground data-[status=downloading]:text-primary-text data-[status=paused]:text-muted-foreground data-[status=completed]:text-success-text data-[status=error]:text-destructive-text"
        >
          {item.status === "downloading"
            ? `${Math.floor(progress)}%`
            : isPreparingZip
              ? formatPreparation(item)
              : item.status === "error" && item.error
                ? item.error
                : STATUS_LABEL[item.status]}
        </span>
        {isPreparingZip && item.preparation ? (
          <span className="shrink-0 text-muted-foreground tabular-nums">
            {Math.floor(getPreparationPercent(item))}%
          </span>
        ) : null}
        {isDownloading ? (
          <span className="shrink-0 text-muted-foreground tabular-nums">
            {formatBytes(item.speed)}/s
            {eta ? ` · ${eta}` : ""}
            {` · ${item.connections}×`}
          </span>
        ) : null}
      </div>
    </div>
  );
}
