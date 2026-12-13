"use client";

import { useFilteredResults } from "../hooks/use-filtered-results";
import { useSmartSearch } from "../hooks/use-smart-search";

export default function ResultsSummary() {
  const { data } = useSmartSearch();
  const results = useFilteredResults();

  if (!data) return null;

  return (
    <p className="text-xs text-muted-foreground" aria-live="polite">
      {results.length} {results.length === 1 ? "file" : "files"} ·{" "}
      {(data.tookMs / 1000).toFixed(1)}s
    </p>
  );
}
