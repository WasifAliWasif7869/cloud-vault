import { useGetGoogleDriveStatus } from "@/hooks/use-get-google-drive-status";
import React from "react";

export default function DriveStatusIndicator() {
  const { data, isLoading } = useGetGoogleDriveStatus();
  const isConnected = data?.data.driveStatus;
  if (isLoading || !isConnected) {
    return (
      <div className="min-w-2 min-h-2 bg-muted animate-pulse rounded-full" />
    );
  }
  return <div className="size-2 bg-success rounded-full" />;
}
