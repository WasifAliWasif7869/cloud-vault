"use client";

import { FileIcon } from "lucide-react";
import EmptyState from "@/components/shared/empty-state";
import ErrorFallback from "@/components/shared/error-fallback";
import TableSkeleton from "@/components/shared/table-skeleton";
import { useLargestFiles } from "../hooks/use-admin-files";
import LargestFilesTable from "./largest-files-table";

export default function LargestFilesPanel() {
  const { data, isPending, error, refetch } = useLargestFiles();

  if (isPending) return <TableSkeleton rows={8} />;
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
        icon={<FileIcon />}
        title="No files yet"
        className="py-16"
      />
    );
  }

  return <LargestFilesTable files={data} />;
}
