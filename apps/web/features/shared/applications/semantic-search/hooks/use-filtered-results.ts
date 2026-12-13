import { resultKind } from "../lib/smart-search";
import { useSmartSearch } from "./use-smart-search";
import { useSmartSearchFilters } from "./use-smart-search-filters";

export const useFilteredResults = () => {
  const { data } = useSmartSearch();
  const { kind } = useSmartSearchFilters();
  const results = data?.results ?? [];

  return kind === "all"
    ? results
    : results.filter((result) => resultKind(result) === kind);
};
