import { useUploadStore } from "@/stores/use-upload-store";
import { useEffect } from "react";
import { CompletedFiles } from "./components/groups/completed-files";
import { ErroredFiles } from "./components/groups/errored-files";
import { PausedFiles } from "./components/groups/paused-files";
import { UploadingFiles } from "./components/groups/uploading-files";
import { VerifyingFiles } from "./components/groups/verifying-files";
import { UploadManagerHeader } from "./components/header/upload-manager-header";
import { UploadEmptyState } from "./components/upload-empty-state";
import { restoreUploads } from "./lib/upload-manager";

export default function UploadManager() {
  const hasFiles = useUploadStore((s) => s.files.length > 0);

  useEffect(() => {
    restoreUploads();
  }, []);

  if (!hasFiles) return <UploadEmptyState />;

  return (
    <div className="flex h-full flex-col">
      <UploadManagerHeader />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <VerifyingFiles />
        <UploadingFiles />
        <PausedFiles />
        <CompletedFiles />
        <ErroredFiles />
      </div>
    </div>
  );
}
