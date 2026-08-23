import { useGetConnectors } from "@/features/google-drive/hooks/use-get-connectors";
import {
  CONNECTOR_STATUS,
  getConnectorsStatus,
} from "@/features/google-drive/lib/connectors";
import { cn } from "@/lib/utils";

export default function DriveStatusIndicator() {
  const { data, isLoading } = useGetConnectors();
  const connectors = data?.connectors ?? [];

  if (isLoading || connectors.length === 0) {
    return (
      <div className="min-w-2 min-h-2 bg-muted animate-pulse rounded-full" />
    );
  }

  return (
    <div
      className={cn(
        "size-2 rounded-full",
        CONNECTOR_STATUS[getConnectorsStatus(connectors)].dot,
      )}
    />
  );
}
