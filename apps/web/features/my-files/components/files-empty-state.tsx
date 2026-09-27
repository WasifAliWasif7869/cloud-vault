import EmptyState from "@/components/shared/empty-state";
import { ClockIcon, FolderOpenIcon } from "lucide-react";
import { useDocumentsSection } from "../hooks/use-documents-section";

export default function FilesEmptyState() {
  const { isRecent } = useDocumentsSection();

  return (
    <div className="flex grow flex-col items-center justify-center">
      {isRecent ? (
        <EmptyState
          icon={<ClockIcon />}
          tone="brand"
          title="No recent files"
          description="Files you upload or sync will show up here, newest first."
        />
      ) : (
        <EmptyState
          icon={<FolderOpenIcon />}
          tone="brand"
          title="No files found"
          description="This folder is empty. Upload files or create a new folder to get started."
        />
      )}
    </div>
  );
}
