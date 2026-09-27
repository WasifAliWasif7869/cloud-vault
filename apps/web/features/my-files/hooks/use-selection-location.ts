import { usePathname } from "next/navigation";
import { useDocumentFilters } from "./use-documents-filters";

export const useSelectionLocation = () => {
  const pathname = usePathname();
  const { filters } = useDocumentFilters();
  return [pathname, filters.source, filters.connectorId, filters.search].join(
    "|",
  );
};
