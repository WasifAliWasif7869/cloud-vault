import { useGetGoogleDriveStatus } from "@/hooks/use-get-google-drive-status";

export default function GoogleDriveBadge() {
  const { data } = useGetGoogleDriveStatus();
  const isConnected = data?.data.driveStatus;
  return (
    <div
      className="group flex gap-1 ml-1 items-center data-active:text-success data-active:bg-success-muted data-active:ring-success data-active:ring-1 py-0.5 px-2 rounded-md max-h-fit"
      data-active={isConnected}
    >
      <span className="size-1.5 rounded-full bg-accent group-data-active:bg-current" />
      <span className="text-xs">
        {isConnected ? "Drive connected" : "Drive disconnected"}
      </span>
    </div>
  );
}
