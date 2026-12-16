"use client";

import { CircleCheckIcon } from "lucide-react";
import EmptyState from "@/components/shared/empty-state";
import ErrorFallback from "@/components/shared/error-fallback";
import TableSkeleton from "@/components/shared/table-skeleton";
import { useFailedFiles } from "../hooks/use-admin-files";
import FailedFilesTable from "./failed-files-table";

export default function FailedFilesPanel() {
  const { data, isPending, error, refetch } = useFailedFiles();

  if (isPending) return <TableSkeleton rows={6} />;
  if (error) {
    return (
      <div className="p-4">
        <ErrorFallback error={error} onRetry={() => refetch()} />
      </div>
    );
  }
  if (data.length === 0) {
    return (
      <EmptyState
        icon={<CircleCheckIcon />}
        tone="success"
        title="Nothing failed"
        description="Every uploaded file finished processing."
        className="py-16"
      />
    );
  }

  return <FailedFilesTable files={data} />;
}
