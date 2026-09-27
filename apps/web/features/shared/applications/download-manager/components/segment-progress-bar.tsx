import type { DownloadItem } from "../types";
import {
  getPreparationPercent,
  getProgressPercent,
} from "../lib/download-format";

export default function SegmentProgressBar({ item }: { item: DownloadItem }) {
  const isPreparingZip = item.kind === "zip" && item.status === "preparing";
  const percent = isPreparingZip
    ? getPreparationPercent(item)
    : getProgressPercent(item);
  const showSegments =
    !isPreparingZip &&
    item.status !== "completed" &&
    item.size > 0 &&
    item.segments.length > 1;

  return (
    <div
      role="progressbar"
      aria-label={
        isPreparingZip
          ? `${Math.floor(percent)}% of files checked`
          : `${Math.floor(percent)}% downloaded`
      }
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.floor(percent)}
      data-status={item.status}
      data-waiting={(isPreparingZip && !item.preparation) || undefined}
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
          className="h-full rounded-full bg-primary transition-[width] duration-(--duration-normal) ease-out-quad group-data-[status=completed]:bg-success group-data-[status=error]:bg-destructive group-data-[status=paused]:bg-muted-foreground group-data-[status=preparing]:bg-info group-data-waiting:w-full! group-data-waiting:animate-pulse group-data-waiting:bg-info/40"
          style={{ width: `${percent}%` }}
        />
      )}
    </div>
  );
}
