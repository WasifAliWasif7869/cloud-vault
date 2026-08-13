import {
  differenceInSeconds,
  format,
  formatDistanceToNowStrict,
} from "date-fns";

export type DateFormat =
  /** 11/06/26 */
  | "dd/MM/yy"
  /** Jun 11, 2026 */
  | "MMM d, yyyy"
  /** Jun 11, 2026, 4:09 PM */
  | "MMM d, yyyy, h:mm a";

export function formatDate(
  date: Date | string | number,
  dateFormat: DateFormat,
): string {
  return format(date, dateFormat);
}

/** just now, 5 minutes ago, 3 days ago */
export function formatRelativeTime(date: Date | string | number): string {
  if (Math.abs(differenceInSeconds(date, Date.now())) < 60) return "just now";

  return formatDistanceToNowStrict(date, { addSuffix: true });
}
