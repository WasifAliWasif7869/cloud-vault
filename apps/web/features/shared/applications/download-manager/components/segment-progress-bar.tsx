import type { DownloadItem } from "../types";
import { getProgressPercent } from "../lib/download-format";

export default function SegmentProgressBar({ item }: { item: DownloadItem }) {
  const percent = getProgressPercent(item);
  const showSegments =
    item.status !== "completed" && item.size > 0 && item.segments.length > 1;

  return (
    <div
      role="progressbar"
      aria-label={`${Math.floor(percent)}% downloaded`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.floor(percent)}
      data-status={item.status}
      className="group relative h-1.5 w-full overflow-hidden rounded-full bg-muted"
    >
      {showSegments ? (
        item.segments.map((segment) => (
          <div
            key={segment.start}
            className="absolute inset-y-0 bg-primary transition-[width] duration-(--duration-normal) ease-out-quad group-data-[status=error]:bg-destructive group-data-[status=paused]:bg-muted-foreground group-data-[status=preparing]:bg-info"
            style={{
              left: `${(segment.start / item.size) * 100}%`,
              width: `${(segment.received / item.size) * 100}%`,
            }}
          />
        ))
      ) : (
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-(--duration-normal) ease-out-quad group-data-[status=completed]:bg-success group-data-[status=error]:bg-destructive group-data-[status=paused]:bg-muted-foreground"
          style={{ width: `${percent}%` }}
        />
      )}
    </div>
  );
}
