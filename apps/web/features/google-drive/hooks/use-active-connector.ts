import { useDocumentFilters } from "@/features/my-files/hooks/use-documents-filters";
import { useGetConnectors } from "./use-get-connectors";

export const useActiveConnector = () => {
  const { filters } = useDocumentFilters();
  const { data } = useGetConnectors();
  const connectors = data?.connectors ?? [];

  if (connectors.length === 1) return connectors[0];

  return (
    connectors.find(
      (connector) => connector.connectorId === filters.connectorId,
    ) ?? null
  );
};
