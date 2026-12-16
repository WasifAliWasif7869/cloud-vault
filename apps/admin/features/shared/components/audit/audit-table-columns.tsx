import { Badge } from "@cloudvault/ui/components/badge";
import { createColumnHelper, tableFeatures } from "@tanstack/react-table";
import { formatDate } from "@/lib/date";
import { AUDIT_TARGET_LABEL } from "../../lib/audit";
import type { AuditEntry } from "../../types/audit";

export const auditTableFeatures = tableFeatures({});
const columnHelper = createColumnHelper<typeof auditTableFeatures, AuditEntry>();

export const auditTableColumns = columnHelper.columns([
  columnHelper.accessor("createdAt", {
    header: "When",
    cell: (info) => (
      <span className="text-muted-foreground tabular-nums">
        {formatDate(info.getValue(), "MMM d, yyyy, h:mm a")}
      </span>
    ),
  }),
  columnHelper.accessor("targetType", {
    header: "Target",
    cell: (info) => (
      <div className="flex min-w-0 items-center gap-2">
        <Badge variant="neutral">{AUDIT_TARGET_LABEL[info.getValue()]}</Badge>
        <span className="truncate text-foreground">
          {info.row.original.targetLabel ?? info.row.original.targetId ?? ""}
        </span>
      </div>
    ),
  }),
  columnHelper.accessor("summary", {
    header: "What happened",
    cell: (info) => (
      <span className="text-foreground-strong" title={info.getValue()}>
        {info.getValue()}
      </span>
    ),
  }),
  columnHelper.accessor("adminEmail", {
    header: "Admin",
    cell: (info) => (
      <span className="text-muted-foreground" title={info.getValue()}>
        {info.getValue()}
      </span>
    ),
  }),
]);

export const AUDIT_COLUMN_CLASS: Record<string, string> = {
  createdAt: "w-44",
  targetType: "w-64",
  adminEmail: "w-56",
};
