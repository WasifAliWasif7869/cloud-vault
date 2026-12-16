"use client";

import { MegaphoneIcon } from "lucide-react";
import EmptyState from "@/components/shared/empty-state";
import Pagination from "@/components/shared/pagination";
import SectionCard from "@/components/shared/section-card";
import TableSkeleton from "@/components/shared/table-skeleton";
import { useAuditLog } from "@/features/shared/hooks/use-audit-log";
import { usePageParam } from "@/hooks/use-page-param";
import { HISTORY_PAGE_SIZE } from "../lib/broadcasts";
import BroadcastHistoryItem from "./broadcast-history-item";

export default function BroadcastHistory() {
  const { page } = usePageParam();
  const { data, isPending } = useAuditLog({
    targetType: "broadcast",
    page,
    pageSize: HISTORY_PAGE_SIZE,
  });

  return (
    <SectionCard
      title="Sent broadcasts"
      description="From the audit log."
      contentClassName="px-0 pt-0"
    >
      {isPending ? (
        <TableSkeleton rows={3} />
      ) : !data || data.entries.length === 0 ? (
        <EmptyState
          icon={<MegaphoneIcon />}
          title="No broadcasts yet"
          className="py-10"
        />
      ) : (
        <>
          <ul className="flex flex-col divide-y divide-border">
            {data.entries.map((entry) => (
              <BroadcastHistoryItem key={entry.id} entry={entry} />
            ))}
          </ul>
          <Pagination total={data.total} pageSize={data.pageSize} />
        </>
      )}
    </SectionCard>
  );
}
