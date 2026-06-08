"use client";

import { useState } from "react";

import GenericAlertDialog from "@/components/shared/generic-alert-dialog";
import Loader from "@/components/shared/loader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDeleteIntegration } from "../hooks/use-delete-integration";
import { useForceDriveSync } from "../hooks/use-force-drive-sync";
import { useGenerateAuthUrl } from "../hooks/use-generate-auth-url";
import {
  INTEGRATION_STATUSES,
  type Integration,
  type IntegrationId,
} from "../hooks/use-list-user-integrations";
import { IntegrationIcon } from "./integration-icon";

export function IntegrationRow({ integration }: { integration: Integration }) {
  return (
    <li className="flex items-center justify-between gap-4 rounded-lg border p-3">
      <div className="flex items-center gap-3">
        <IntegrationIcon />
        <span className="font-medium">{integration.label}</span>
      </div>

      <div className="flex items-center gap-3">
        <IntegrationActions integration={integration} />
      </div>
    </li>
  );
}

function IntegrationActions({ integration }: { integration: Integration }) {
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
          <ForceResyncButton />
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
    case INTEGRATION_STATUSES.ERROR:
      return (
        <>
          <Badge variant="outline" className="border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
            Auth Error
          </Badge>
          <ReauthButton integrationId={integration.integrationId} />
          <DisconnectButton integrationId={integration.integrationId} />
        </>
      );
    case INTEGRATION_STATUSES.COMING_SOON:
      return <Badge variant="sky">Coming soon</Badge>;
  }
}

function ConnectButton({
  integrationId,
  needAuth,
}: {
  integrationId: IntegrationId;
  needAuth: boolean;
}) {
  const { mutate, isPending, isSuccess } = useGenerateAuthUrl();

  // Keep the spinner up after success too: on success we redirect via
  // window.location.href, so the button should stay loading until the page
  // navigates away. Only an error should bring the button back.
  const isLoading = isPending || isSuccess;

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={isLoading}
      onClick={() => {
        if (needAuth) mutate(integrationId);
      }}
    >
      {isLoading ? <Loader /> : "Connect"}
    </Button>
  );
}

function ReauthButton({ integrationId }: { integrationId: IntegrationId }) {
  const { mutate, isPending, isSuccess } = useGenerateAuthUrl();

  const isLoading = isPending || isSuccess;

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={isLoading}
      onClick={() => mutate(integrationId)}
    >
      {isLoading ? <Loader /> : "Re-authenticate"}
    </Button>
  );
}

function ForceResyncButton() {
  const { mutate, isPending } = useForceDriveSync();

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={isPending}
      onClick={() => mutate()}
    >
      {isPending ? <Loader /> : "Force Resync"}
    </Button>
  );
}

function DisconnectButton({ integrationId }: { integrationId: IntegrationId }) {
  const [open, setOpen] = useState(false);
  const { mutate, isPending } = useDeleteIntegration();

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        disabled={isPending}
        onClick={() => setOpen(true)}
      >
        Disconnect
      </Button>
      <GenericAlertDialog
        open={open}
        onOpenChange={setOpen}
        title="Disconnect Google Drive?"
        description="All of your data with us from this integration will be deleted. You can reconnect at any time."
        confirmLabel="Disconnect"
        pendingLabel="Disconnecting…"
        confirmVariant="destructive"
        onConfirm={() => mutate(integrationId)}
        isPending={isPending}
      />
    </>
  );
}
