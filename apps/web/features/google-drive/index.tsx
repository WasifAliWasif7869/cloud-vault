"use client";
import Loader from "@/components/shared/loader";
import FilesMainContent from "@/features/my-files/components/files-main-content";
import { useGetGoogleDriveStatus } from "@/hooks/use-get-google-drive-status";
import ConnectDrive from "./components/connect-drive";
import DisconnectGoogleDriveButton from "./components/disconnect-google-drive-button";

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
  if (isConnected) {
    return (
      <div className="section-container">
        <div className="section-header">
          <DisconnectGoogleDriveButton />
        </div>
        <FilesMainContent />
      </div>
    );
  }
  return <ConnectDrive />;
}
