"use client";

import { Button } from "@cloudvault/ui/components/button";
import { useSmartSearch } from "../hooks/use-smart-search";
import { useSmartSearchFilters } from "../hooks/use-smart-search-filters";
import { KIND_FILTERS, resultKind } from "../lib/smart-search";

export default function KindFilters() {
  const { data } = useSmartSearch();
  const { kind, setKind } = useSmartSearchFilters();
  const results = data?.results ?? [];

  return (
    <div
      role="group"
      aria-label="Filter by file type"
      className="flex items-center gap-1 rounded-lg bg-muted p-0.5"
    >
      {KIND_FILTERS.map((filter) => {
        const count =
          filter.value === "all"
            ? results.length
            : results.filter((result) => resultKind(result) === filter.value)
                .length;
        return (
          <Button
            key={filter.value}
            size="sm"
            variant="ghost"
            aria-pressed={filter.value === kind}
            data-active={filter.value === kind || undefined}
            disabled={filter.value !== "all" && count === 0}
            className="h-7 gap-1.5 px-2.5 text-xs data-active:bg-secondary data-active:text-foreground-strong"
            onClick={() => setKind(filter.value)}
          >
            {filter.label}
            <span className="tabular-nums text-muted-foreground">{count}</span>
          </Button>
        );
      })}
    </div>
  );
}
