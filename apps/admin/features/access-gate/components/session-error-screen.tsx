"use client";

import { useQueryClient } from "@tanstack/react-query";
import { TriangleAlertIcon } from "lucide-react";
import ErrorFallback from "@/components/shared/error-fallback";
import { getErrorStatus, isMaintenance } from "@/lib/errors";
import { ADMIN_SESSION_QUERY_KEY } from "@/lib/query-keys";
import AccessDenied from "./access-denied";
import MaintenanceScreen from "./maintenance-screen";
import GateCard from "./gate-card";
import GateLayout from "./gate-layout";
import SignInRequired from "./sign-in-required";

export default function SessionErrorScreen({ error }: { error: unknown }) {
  const queryClient = useQueryClient();
  const status = getErrorStatus(error);

  if (status === 401) return <SignInRequired />;
  if (status === 403) return <AccessDenied />;
  if (isMaintenance(error)) return <MaintenanceScreen error={error} />;

  return (
    <GateLayout>
      <GateCard
        icon={<TriangleAlertIcon />}
        tone="warning"
        title="We couldn't reach CloudVault"
        description="The admin portal couldn't check your session."
      >
        <ErrorFallback
          error={error}
          onRetry={() =>
            queryClient.refetchQueries({ queryKey: ADMIN_SESSION_QUERY_KEY })
          }
        />
      </GateCard>
    </GateLayout>
  );
}
