"use client";

import { SearchXIcon } from "lucide-react";
import EmptyState from "@/components/shared/empty-state";
import ErrorFallback from "@/components/shared/error-fallback";
import Pagination from "@/components/shared/pagination";
import TableSkeleton from "@/components/shared/table-skeleton";
import { useUsers } from "../hooks/use-users";
import UsersTable from "./users-table";

export default function UsersPanel() {
  const { data, isPending, error, refetch } = useUsers();

  if (isPending) return <TableSkeleton />;
  if (error) {
    return (
      <div className="p-4">
        <ErrorFallback error={error} onRetry={() => refetch()} />
      </div>
    );
  }

  if (data.users.length === 0) {
    return (
      <EmptyState
        icon={<SearchXIcon />}
        title="No users found"
        description="Try a different search or clear the filters."
        className="py-16"
      />
    );
  }

  return (
    <>
      <UsersTable users={data.users} />
      <Pagination total={data.total} pageSize={data.pageSize} />
    </>
  );
}
