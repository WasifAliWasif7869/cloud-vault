"use client";

import { Card } from "@cloudvault/ui/components/card";
import ErrorFallback from "@/components/shared/error-fallback";
import PageContainer from "@/components/shared/page-container";
import PageHeader from "@/components/shared/page-header";
import TableSkeleton from "@/components/shared/table-skeleton";
import QueuesTable from "./components/queues-table";
import { useQueues } from "./hooks/use-queues";

export default function Queues() {
  const { data, isPending, error, refetch } = useQueues();

  return (
    <PageContainer>
      <PageHeader
        title="Queues"
        description="Background jobs. Counts refresh every 10 seconds. Open a queue to see its jobs."
      />
      <Card className="gap-0 py-0">
        {isPending ? (
          <TableSkeleton rows={10} />
        ) : error ? (
          <div className="p-4">
            <ErrorFallback error={error} onRetry={() => refetch()} />
          </div>
        ) : (
          <QueuesTable queues={data} />
        )}
      </Card>
    </PageContainer>
  );
}
