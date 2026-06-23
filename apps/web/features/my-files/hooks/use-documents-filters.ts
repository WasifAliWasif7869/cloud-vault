import { parseAsString, useQueryStates } from "nuqs";

export const useDocumentFilters = () => {
  return useQueryStates({
    source: parseAsString.withDefault("all"),
    parentId: parseAsString.withDefault(""),
    search: parseAsString.withDefault(""),
  });
};
