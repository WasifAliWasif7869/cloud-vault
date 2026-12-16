"use client";

import { ScrollTextIcon } from "lucide-react";
import EmptyState from "@/components/shared/empty-state";
import ErrorFallback from "@/components/shared/error-fallback";
import Pagination from "@/components/shared/pagination";
import TableSkeleton from "@/components/shared/table-skeleton";
import AuditLogTable from "@/features/shared/components/audit/audit-log-table";
import { useAuditLog } from "@/features/shared/hooks/use-audit-log";
import { useAuditLogFilters } from "../hooks/use-audit-log-filters";

export default function AuditLogPanel() {
  const { filters } = useAuditLogFilters();
  const { data, isPending, error, refetch } = useAuditLog({
    targetType: filters.targetType === "all" ? undefined : filters.targetType,
    page: filters.page,
  });

  if (isPending) return <TableSkeleton rows={10} />;
  if (error) {
    return (
      <div className="p-4">
        <ErrorFallback error={error} onRetry={() => refetch()} />
      </div>
    );
  }
  if (data.entries.length === 0) {
    return (
      <EmptyState
        icon={<ScrollTextIcon />}
        title="Nothing here yet"
        description="Admin actions show up as soon as they happen."
        className="py-16"
      />
    );
  }

  return (
    <>
      <AuditLogTable entries={data.entries} />
      <Pagination total={data.total} pageSize={data.pageSize} />
    </>
  );
}
