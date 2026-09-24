import EmptyState from "@/components/shared/empty-state";
import { FolderOpenIcon } from "lucide-react";

export default function FilesEmptyState() {
  return (
    <div className="flex grow flex-col items-center justify-center">
      <EmptyState
        icon={<FolderOpenIcon />}
        tone="brand"
        title="No files found"
        description="This folder is empty. Upload files or create a new folder to get started."
      />
    </div>
  );
}
