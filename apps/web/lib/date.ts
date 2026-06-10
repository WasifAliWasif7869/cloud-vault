const dateFormatters = {
  /** 11/06/26 */
  "dd/mm/yy": new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  }),
  /** Jun 11, 2026 */
  "MMM d, yyyy": new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }),
} satisfies Record<string, Intl.DateTimeFormat>;

export type DateFormat = keyof typeof dateFormatters;

export function formatDate(
  date: Date | string | number,
  format: DateFormat
): string {
  return dateFormatters[format].format(new Date(date));
}
