"use client";

import { QueryTabs } from "@/components/shared/query-tabs";
import { buttonVariants } from "@cloudvault/ui/components/button";
import { TabsList, TabsTrigger } from "@cloudvault/ui/components/tabs";
import { useDocumentFilters } from "@/features/my-files/hooks/use-documents-filters";
import { useDocumentTarget } from "@/features/shared/hooks/use-document-target";
import { cn } from "@/lib/utils";
import { useGetConnectors } from "../../hooks/use-get-connectors";
import { CONNECTOR_STATUS } from "../../lib/connectors";

const TRIGGER_CLASS = buttonVariants({
  variant: "active-primary",
  size: "sm",
});

export default function ConnectorTabs() {
  const { data } = useGetConnectors();
  const { filters } = useDocumentFilters();
  const { source } = useDocumentTarget();
  const connectors = data?.connectors ?? [];

  if (source !== "drive" || connectors.length < 2 || filters.parentId) {
    return null;
  }

  return (
    <QueryTabs defaultValue="all" queryKey="connectorId">
      <TabsList className="flex gap-1">
        <TabsTrigger value="all" className={TRIGGER_CLASS}>
          All drives
        </TabsTrigger>
        {connectors.map((connector) => (
          <TabsTrigger
            key={connector.connectorId}
            value={connector.connectorId}
            title={connector.accountEmail}
            className={TRIGGER_CLASS}
          >
            <span
              className={cn(
                "size-1.5 rounded-full",
                CONNECTOR_STATUS[connector.status].dot,
              )}
            />
            {connector.name}
          </TabsTrigger>
        ))}
      </TabsList>
    </QueryTabs>
  );
}
