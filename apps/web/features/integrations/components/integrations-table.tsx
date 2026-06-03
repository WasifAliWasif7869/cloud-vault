"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDeleteIntegration } from "../hooks/use-delete-integration";
import { useGenerateAuthUrl } from "../hooks/use-generate-auth-url";
import {
  INTEGRATION_STATUSES,
  useListUserIntegrations,
  type Integration,
  type IntegrationId,
} from "../hooks/use-list-user-integrations";
import { IntegrationIcon } from "./integration-icon";

const SKELETON_ROW_COUNT = 4;

export default function IntegrationsTable() {
  const { data, isPending } = useListUserIntegrations();

  if (isPending) return <IntegrationsTableSkeleton />;

  const integrations = data?.result ?? [];

  if (integrations.length === 0)
    return (
      <section className="rounded-section min-h-60 w-full">
        No Integration Found
      </section>
    );

  return (
    <section className="rounded-section">
      <h4 className="h4">Available Integrations</h4>

      <ul className="flex flex-col gap-2">
        {integrations.map((integration) => (
          <IntegrationRow
            key={integration.integrationId}
            integration={integration}
          />
        ))}
      </ul>
    </section>
  );
}

function IntegrationRow({ integration }: { integration: Integration }) {
  const { label } = integration;

  return (
    <li className="flex items-center justify-between gap-4 rounded-lg border p-3">
      <div className="flex items-center gap-3">
        <IntegrationIcon />
        <span className="font-medium">{label}</span>
      </div>

      <div className="flex items-center gap-3">
        <IntegrationAction integration={integration} />
      </div>
    </li>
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

function IntegrationAction({ integration }: { integration: Integration }) {
  switch (integration.status) {
    case INTEGRATION_STATUSES.CONNECTED:
      return (
        <>
          <Badge
            variant="outline"
            className="border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
          >
            <span className="size-1.5 rounded-full bg-emerald-500" />
            Connected
          </Badge>
          <DisconnectButton integrationId={integration.integrationId} />
        </>
      );
    case INTEGRATION_STATUSES.FUNCTIONAL:
      return (
        <ConnectButton
          integrationId={integration.integrationId}
          needAuth={integration.needAuth}
        />
      );
    case INTEGRATION_STATUSES.COMING_SOON:
      return <Badge variant="sky">Coming soon</Badge>;
    case INTEGRATION_STATUSES.ERROR:
      return <Badge variant="destructive">Error</Badge>;
  }
}

function ConnectButton({
  integrationId,
  needAuth,
}: {
  integrationId: IntegrationId;
  needAuth: boolean;
}) {
  const { mutate, isPending } = useGenerateAuthUrl();

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={isPending}
      onClick={() => {
        if (needAuth) mutate(integrationId);
      }}
    >
      Connect
    </Button>
  );
}

function DisconnectButton({ integrationId }: { integrationId: IntegrationId }) {
  const { mutate, isPending } = useDeleteIntegration();

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={isPending}
      onClick={() => mutate(integrationId)}
    >
      Disconnect
    </Button>
  );
}
