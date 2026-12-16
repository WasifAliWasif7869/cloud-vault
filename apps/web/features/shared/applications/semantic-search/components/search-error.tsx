"use client";

import EmptyState from "@/components/shared/empty-state";
import { Button } from "@cloudvault/ui/components/button";
import { TriangleAlertIcon } from "lucide-react";
import { useSmartSearch } from "../hooks/use-smart-search";

export default function SearchError() {
  const { refetch, isFetching } = useSmartSearch();

  return (
    <EmptyState
      icon={<TriangleAlertIcon />}
      tone="destructive"
      title="Search failed"
      description="Something went wrong while searching. The search service may be starting up, so try again in a moment."
      className="max-w-md py-10"
    >
      <Button
        size="sm"
        variant="outline"
        className="mt-3"
        disabled={isFetching}
        onClick={() => refetch()}
      >
        Try again
      </Button>
    </EmptyState>
  );
}
