import { Badge } from "@/components/ui/badge";
import { useGetGoogleDriveStatus } from "@/hooks/use-get-google-drive-status";

export default function GoogleDriveBadge() {
  const { data } = useGetGoogleDriveStatus();
  const isConnected = data?.data.driveStatus;
  return (
    <Badge variant={isConnected ? "success" : "neutral"} className="ml-1">
      <span className="size-1.5 rounded-full bg-current" />
      {isConnected ? "Drive connected" : "Drive disconnected"}
    </Badge>
  );
}
