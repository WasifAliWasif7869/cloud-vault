export const TIMELINE_PERIODS = [
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "90d", label: "90 days" },
  { value: "12m", label: "12 months" },
] as const;

export type TimelinePeriod = (typeof TIMELINE_PERIODS)[number]["value"];

export const FILE_CATEGORIES = [
  "image",
  "video",
  "audio",
  "document",
  "archive",
  "other",
] as const;

export type FileCategory = (typeof FILE_CATEGORIES)[number];

export const CATEGORY_LABEL: Record<FileCategory, string> = {
  image: "Images",
  video: "Video",
  audio: "Audio",
  document: "Documents",
  archive: "Archives",
  other: "Other",
};

export const CATEGORY_COLOR: Record<FileCategory, string> = {
  image: "var(--file-image)",
  video: "var(--file-video)",
  audio: "var(--file-audio)",
  document: "var(--chart-4)",
  archive: "var(--chart-5)",
  other: "var(--chart-6)",
};

export const formatDuration = (totalSeconds: number) => {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) return "0m";
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.round((totalSeconds % 3600) / 60);
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
};

export const formatChange = (percent: number) =>
  `${percent > 0 ? "+" : ""}${percent}%`;

export const formatBucketLabel = (
  date: string,
  granularity: "day" | "month",
  timeZone: string,
) => {
  const parsed = new Date(date);
  if (granularity === "day") {
    return parsed.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      timeZone,
    });
  }
  const [month, year] = parsed
    .toLocaleDateString("en-US", { month: "short", year: "2-digit", timeZone })
    .split(" ");
  return `${month} '${year}`;
};

const BYTE_UNITS = ["B", "KB", "MB", "GB", "TB"] as const;

/**
 * Formats every tick in the same unit as the axis maximum so the scale reads
 * consistently instead of mixing MB and GB on one axis.
 */
export const createByteAxisFormatter = (maxBytes: number) => {
  const unitIndex = Math.min(
    BYTE_UNITS.length - 1,
    maxBytes > 0 ? Math.floor(Math.log(maxBytes) / Math.log(1024)) : 0,
  );
  const divisor = 1024 ** unitIndex;
  const unit = BYTE_UNITS[unitIndex];
  return (value: number) => {
    const scaled = value / divisor;
    const decimals = scaled > 0 && scaled < 10 ? 1 : 0;
    return `${scaled.toFixed(decimals)} ${unit}`;
  };
};
