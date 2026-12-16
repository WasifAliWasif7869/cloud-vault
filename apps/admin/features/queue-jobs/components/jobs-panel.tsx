"use client";

import { InboxIcon } from "lucide-react";
import EmptyState from "@/components/shared/empty-state";
import ErrorFallback from "@/components/shared/error-fallback";
import Pagination from "@/components/shared/pagination";
import TableSkeleton from "@/components/shared/table-skeleton";
import { JOB_STATE_LABEL } from "@/features/queues/lib/queues";
import { useJobState } from "../hooks/use-job-state";
import { useQueueJobs } from "../hooks/use-queue-jobs";
import JobsTable from "./jobs-table";

export default function JobsPanel() {
  const state = useJobState();
  const { data, isPending, error, refetch } = useQueueJobs();

  if (isPending) return <TableSkeleton rows={6} />;
  if (error) {
    return (
      <div className="p-4">
        <ErrorFallback error={error} onRetry={() => refetch()} />
      </div>
    );
  }
  if (data.jobs.length === 0) {
    return (
      <EmptyState
        icon={<InboxIcon />}
        title={`No ${JOB_STATE_LABEL[state].toLowerCase()} jobs`}
        description="BullMQ keeps a limited history, so older jobs may have been cleaned up."
        className="py-16"
      />
    );
  }

  return (
    <>
      <JobsTable jobs={data.jobs} />
      <Pagination total={data.total} pageSize={data.pageSize} />
    </>
  );
}
