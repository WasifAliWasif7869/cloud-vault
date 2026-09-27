import EmptyState from "@/components/shared/empty-state";
import { History } from "lucide-react";
import { useActivityFilters } from "../hooks/use-activity-filters";

export default function ActivityEmptyState() {
  const { filters } = useActivityFilters();
  const isFiltered = filters.category !== "all" || !!filters.search;

  return (
    <div className="flex grow flex-col items-center justify-center">
      <EmptyState
        icon={<History />}
        tone="brand"
        title={isFiltered ? "No matching activity" : "No activity yet"}
        description={
          isFiltered
            ? "Try a different category or search term."
            : "Everything you do in CloudVault, from uploads to sign-ins, will be listed here."
        }
      />
    </div>
  );
}
