import { Badge } from "@cloudvault/ui/components/badge";
import type { AuditEntry } from "@/features/shared/types/audit";
import { formatDate, formatRelativeTime } from "@/lib/date";
import { formatNumber } from "@/lib/format";
import { AUDIENCE_LABEL, type BroadcastDetails } from "../lib/broadcasts";

export default function BroadcastHistoryItem({ entry }: { entry: AuditEntry }) {
  const details = (entry.details ?? {}) as Partial<BroadcastDetails>;

  return (
    <li className="flex flex-col gap-1.5 px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate text-sm font-medium text-foreground-strong">
            {details.title ?? entry.targetLabel}
          </span>
          {details.tone && (
            <Badge variant={details.tone}>{details.tone}</Badge>
          )}
        </div>
        <time
          dateTime={entry.createdAt}
          title={formatDate(entry.createdAt, "MMM d, yyyy, h:mm a")}
          className="text-xs text-muted-foreground"
        >
          {formatRelativeTime(entry.createdAt)}
        </time>
      </div>
      {details.message && (
        <p className="line-clamp-2 text-xs text-pretty text-muted-foreground">
          {details.message}
        </p>
      )}
      <p className="text-xs text-muted-foreground">
        {details.audience ? AUDIENCE_LABEL[details.audience] : "Unknown audience"}
        {" · "}
        {formatNumber(details.recipients ?? 0)} recipients · by{" "}
        {entry.adminEmail}
      </p>
    </li>
  );
}
