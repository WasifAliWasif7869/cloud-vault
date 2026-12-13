"use client";

import { useFilteredResults } from "../hooks/use-filtered-results";
import { useSmartSearch } from "../hooks/use-smart-search";
import { useSmartSearchFilters } from "../hooks/use-smart-search-filters";
import KindFilters from "./kind-filters";
import NoResults from "./no-results";
import ResultsList from "./results-list";
import ResultsSkeleton from "./results-skeleton";
import ResultsSummary from "./results-summary";
import SearchError from "./search-error";
import SearchIntro from "./search-intro";

export default function SearchResults() {
  const { query } = useSmartSearchFilters();
  const { data, isPending, isError } = useSmartSearch();
  const results = useFilteredResults();

  if (!query) {
    return (
      <div className="flex grow items-center justify-center">
        <SearchIntro />
      </div>
    );
  }
  if (isError) {
    return (
      <div className="flex grow items-center justify-center">
        <SearchError />
      </div>
    );
  }
  if (isPending) return <ResultsSkeleton />;
  if (!data?.results.length) {
    return (
      <div className="flex grow items-center justify-center">
        <NoResults />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <KindFilters />
        <ResultsSummary />
      </div>
      {results.length ? <ResultsList /> : <NoResults />}
    </div>
  );
}
