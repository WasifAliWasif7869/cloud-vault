import { parseAsStringEnum, useQueryStates } from "nuqs";
import { useDocumentsSection } from "./use-documents-section";

export const SORT_FIELDS = [
  "name",
  "size",
  "createdAt",
  "updatedAt",
  "type",
] as const;
export type SortField = (typeof SORT_FIELDS)[number];

export const useFilesView = () => {
  const { isRecent } = useDocumentsSection();
  const [state, setState] = useQueryStates({
    view: parseAsStringEnum(["grid", "list"]).withDefault("grid"),
    sort: parseAsStringEnum([...SORT_FIELDS]).withDefault(
      isRecent ? "createdAt" : "name",
    ),
    order: parseAsStringEnum(["asc", "desc"]).withDefault(
      isRecent ? "desc" : "asc",
    ),
  });

  return {
    view: state.view,
    sort: state.sort,
    order: state.order,
    setView: (view: "grid" | "list") => setState({ view }),
    setOrder: (order: "asc" | "desc") => setState({ order }),
    setSort: (sort: SortField) =>
      setState((prev) => ({
        sort,
        order: prev.sort === sort && prev.order === "asc" ? "desc" : "asc",
      })),
  };
};
