import { Badge } from "@cloudvault/ui/components/badge";
import { useGetConnectors } from "@/features/google-drive/hooks/use-get-connectors";
import {
  CONNECTOR_STATUS,
  getConnectorsStatus,
} from "@/features/google-drive/lib/connectors";
import { useFeatureFlags } from "@/hooks/use-public-settings";

export default function DriveBadge() {
  const { data } = useGetConnectors();
  const connectors = data?.connectors ?? [];
  const { googleDrive } = useFeatureFlags();

  if (connectors.length === 0) {
    if (!googleDrive) return null;
    return (
      <Badge variant="neutral" className="h-5 px-1.5 text-[0.7rem]">
        <span className="size-1.5 rounded-full bg-current" />
        Drive disconnected
      </Badge>
    );
  }

  const status = getConnectorsStatus(connectors);

  return (
    <Badge
      variant={CONNECTOR_STATUS[status].badge}
      className="h-5 px-1.5 text-[0.7rem]"
    >
      <span className="size-1.5 rounded-full bg-current" />
      {connectors.length === 1
        ? connectors[0].name
        : `${connectors.length} drives`}
    </Badge>
  );
}
