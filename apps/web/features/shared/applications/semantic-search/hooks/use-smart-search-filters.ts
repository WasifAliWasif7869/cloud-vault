import { parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs";
import { KIND_FILTERS } from "../lib/smart-search";

const KIND_VALUES = KIND_FILTERS.map((filter) => filter.value);

export const useSmartSearchFilters = () => {
  const [filters, setFilters] = useQueryStates({
    smartQuery: parseAsString.withDefault(""),
    smartKind: parseAsStringLiteral(KIND_VALUES).withDefault("all"),
  });

  return {
    query: filters.smartQuery,
    kind: filters.smartKind,
    setQuery: (query: string) =>
      setFilters({ smartQuery: query || null, smartKind: null }),
    setKind: (kind: (typeof KIND_VALUES)[number]) =>
      setFilters({ smartKind: kind === "all" ? null : kind }),
  };
};
