import { FolderOpenIcon } from "lucide-react";

export default function FilesEmptyState() {
  return (
    <div className="flex grow flex-col items-center justify-center gap-2">
      <div className="bg-primary/40 p-3 rounded-lg">
        <FolderOpenIcon className="size-15" />
      </div>
      <span className="text font-semibold">No files found</span>
      <span className="text-muted-foreground text-center">
        This folder is empty. Upload files or create a <br /> new folder to get
        started.
      </span>
    </div>
  );
}
