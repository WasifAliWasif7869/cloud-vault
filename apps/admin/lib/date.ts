import {
  differenceInSeconds,
  format,
  formatDistanceToNowStrict,
} from "date-fns";

export type DateFormat =
  | "h:mm a"
  | "dd/MM/yy"
  | "MMM d"
  | "MMM d, yyyy"
  | "MMM d, yyyy, h:mm a"
  | "MMM d, yyyy, h:mm:ss a";

export function formatDate(
  date: Date | string | number,
  dateFormat: DateFormat,
): string {
  return format(date, dateFormat);
}

export function formatRelativeTime(date: Date | string | number): string {
  if (Math.abs(differenceInSeconds(date, Date.now())) < 60) return "just now";

  return formatDistanceToNowStrict(date, { addSuffix: true });
}

export function getBrowserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}
