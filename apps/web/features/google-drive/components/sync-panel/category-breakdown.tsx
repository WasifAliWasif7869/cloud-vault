import {
  CATEGORY_COLOR,
  CATEGORY_LABEL,
} from "@/features/analytics/lib/analytics";
import { formatBytes } from "@/lib/format";
import type { ConnectorStats } from "../../lib/connectors";

export default function CategoryBreakdown({
  stats,
}: {
  stats: ConnectorStats;
}) {
  const categories = [...stats.categories].sort((a, b) => b.files - a.files);
  if (!categories.length) return null;

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <div
        aria-hidden
        className="flex h-1.5 w-full overflow-hidden rounded-full bg-muted"
      >
        {categories.map((entry) => (
          <span
            key={entry.category}
            style={{
              width: `${(entry.files / stats.totals.files) * 100}%`,
              background: CATEGORY_COLOR[entry.category],
            }}
          />
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
        {categories.map((entry) => (
          <li
            key={entry.category}
            className="flex items-center gap-1.5 tabular-nums"
            title={formatBytes(entry.bytes)}
          >
            <span
              className="size-2 rounded-full"
              style={{ background: CATEGORY_COLOR[entry.category] }}
            />
            {CATEGORY_LABEL[entry.category]} {entry.files}
          </li>
        ))}
      </ul>
    </div>
  );
}
