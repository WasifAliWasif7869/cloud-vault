import { parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs";
import { ACTIVITY_CATEGORY_VALUES } from "../lib/activity";

export const useActivityFilters = () => {
  const [filters] = useQueryStates({
    category: parseAsStringLiteral(ACTIVITY_CATEGORY_VALUES).withDefault("all"),
    search: parseAsString.withDefault(""),
  });

  return { filters };
};
