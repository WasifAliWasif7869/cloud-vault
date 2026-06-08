"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useListUserIntegrations } from "../hooks/use-list-user-integrations";
import { IntegrationRow } from "./google-drive-integration";

const SKELETON_ROW_COUNT = 4;

export default function IntegrationsTable() {
  const { data, isPending } = useListUserIntegrations();

  if (isPending) return <IntegrationsTableSkeleton />;

  return (
    <section className="rounded-section">
      <h4 className="h4">Available Integrations</h4>

      <ul className="flex flex-col gap-2">
        {data?.map((integration) => (
          <IntegrationRow key={integration.integrationId} integration={integration} />
        ))}
      </ul>
    </section>
  );
}

function IntegrationsTableSkeleton() {
  return (
    <section className="rounded-section">
      <Skeleton className="h-6 w-48" />

      <ul className="flex flex-col gap-2">
        {Array.from({ length: SKELETON_ROW_COUNT }).map((_, index) => (
          <li
            key={index}
            className="flex items-center justify-between gap-4 rounded-lg border p-3"
          >
            <div className="flex items-center gap-3">
              <Skeleton className="size-10 rounded-lg" />
              <Skeleton className="h-4 w-32" />
            </div>
            <div className="flex items-center gap-3">
              <Skeleton className="h-5 w-24 rounded-full" />
              <Skeleton className="h-7 w-20" />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
