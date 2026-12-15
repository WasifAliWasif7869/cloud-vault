import EmptyState from "@/components/shared/empty-state";
import {
  ClockIcon,
  FolderOpenIcon,
  SearchXIcon,
  Trash2Icon,
} from "lucide-react";
import { useDocumentFilters } from "../hooks/use-documents-filters";
import { useDocumentsSection } from "../hooks/use-documents-section";

export default function FilesEmptyState() {
  const { isRecent, isTrashed } = useDocumentsSection();
  const { filters } = useDocumentFilters();

  return (
    <div className="flex grow flex-col items-center justify-center">
      {filters.search ? (
        <EmptyState
          icon={<SearchXIcon />}
          tone="neutral"
          title="No matching files"
          description={`Nothing here matches “${filters.search}”. Try a different name.`}
        />
      ) : isTrashed ? (
        <EmptyState
          icon={<Trash2Icon />}
          tone="neutral"
          title="Trash is empty"
          description="Files you delete stay here until you restore or remove them permanently."
        />
      ) : isRecent ? (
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
