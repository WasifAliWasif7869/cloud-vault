import { useGetConnectors } from "@/features/google-drive/hooks/use-get-connectors";
import { useDocumentFilters } from "@/features/my-files/hooks/use-documents-filters";
import { ROUTES } from "@/lib/routes";
import { usePathname } from "next/navigation";

export const useDocumentTarget = () => {
  const pathname = usePathname();
  const { filters } = useDocumentFilters();
  const { data } = useGetConnectors();

  const source = pathname.startsWith(ROUTES.GOOGLE_DRIVE)
    ? "drive"
    : filters.source === "all"
      ? "uploaded"
      : filters.source;

  const connectors = data?.connectors ?? [];
  const onlyConnectorId =
    connectors.length === 1 ? connectors[0].connectorId : null;
  const connectorId =
    source === "drive" ? (filters.connectorId ?? onlyConnectorId) : null;

  return {
    parentId: filters.parentId,
    source,
    connectorId,
    isReady: source !== "drive" || !!connectorId,
  };
};
