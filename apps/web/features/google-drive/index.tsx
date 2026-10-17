"use client";
import Loader from "@/components/shared/loader";
import ErrorFallback from "@/components/shared/error-fallback";
import FilesMainContent from "@/features/my-files/components/files-main-content";
import ConnectDrive from "./components/connect-drive";
import ConnectorNotices from "./components/connector-notices";
import DriveHeader from "./components/header";
import ConnectorSyncPanel from "./components/sync-panel";
import { useGetConnectors } from "./hooks/use-get-connectors";

export default function GoogleDrive() {
  const { data, isPending, isError, error, refetch } = useGetConnectors();

  if (isPending) {
    return (
      <div className="flex items-center justify-center grow">
        <Loader />
      </div>
    );
  }

  if (isError) {
    return <ErrorFallback error={error} onRetry={() => refetch()} />;
  }

  if (data.connectors.length === 0) {
    return <ConnectDrive />;
  }

  return (
    <div className="section-container">
      <DriveHeader />
      <ConnectorNotices />
      <ConnectorSyncPanel />
      <FilesMainContent />
    </div>
  );
}
