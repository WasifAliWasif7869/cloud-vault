"use client";
import Loader from "@/components/shared/loader";
import { useGetGoogleDriveStatus } from "@/hooks/use-get-google-drive-status";
import ConnectDrive from "./components/connect-drive";

export default function GoogleDrive() {
  const { data, isLoading } = useGetGoogleDriveStatus();
  const isConnected = data?.data?.driveStatus;
  if (isLoading) {
    return (
      <div className="flex items-center justify-center grow">
        <Loader />
      </div>
    );
  }
  if (!isConnected) {
    return <ConnectDrive />;
  }
  return <div className="section-container">Drive files list</div>;
}
