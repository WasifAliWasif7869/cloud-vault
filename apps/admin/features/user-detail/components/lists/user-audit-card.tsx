"use client";

import { ScrollTextIcon } from "lucide-react";
import EmptyState from "@/components/shared/empty-state";
import Pagination from "@/components/shared/pagination";
import SectionCard from "@/components/shared/section-card";
import TableSkeleton from "@/components/shared/table-skeleton";
import AuditLogTable from "@/features/shared/components/audit/audit-log-table";
import { useAuditLog } from "@/features/shared/hooks/use-audit-log";
import { usePageParam } from "@/hooks/use-page-param";
import { useUserId } from "../../hooks/use-user-id";

const PAGE_SIZE = 10;
const PAGE_QUERY_KEY = "auditPage";

export default function UserAuditCard() {
  const userId = useUserId();
  const { page } = usePageParam(PAGE_QUERY_KEY);
  const { data, isPending } = useAuditLog({
    targetType: "user",
    targetId: userId,
    page,
    pageSize: PAGE_SIZE,
  });

  return (
    <SectionCard
      title="Admin actions on this account"
      description="Every change an admin made to this user."
      contentClassName="px-0 pt-0"
    >
      {isPending ? (
        <TableSkeleton rows={3} />
      ) : !data || data.entries.length === 0 ? (
        <EmptyState
          icon={<ScrollTextIcon />}
          title="No admin actions yet"
          className="py-8"
        />
      ) : (
        <>
          <AuditLogTable entries={data.entries} />
          <Pagination
            total={data.total}
            pageSize={data.pageSize}
            queryKey={PAGE_QUERY_KEY}
          />
        </>
      )}
    </SectionCard>
  );
}
