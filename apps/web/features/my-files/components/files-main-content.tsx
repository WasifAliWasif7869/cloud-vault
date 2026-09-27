import { useDocumentsSection } from "../hooks/use-documents-section";
import { useFilesView } from "../hooks/use-files-view";
import { useGetDocuments } from "../hooks/use-get-documents";
import { useDocumentsAddedEvents } from "../hooks/use-documents-added-events";
import { useDocumentsDeletedEvents } from "../hooks/use-documents-deleted-events";
import { useDocumentsUpdatedEvents } from "../hooks/use-documents-updated-events";
import { useProcessingProgressEvents } from "../hooks/use-processing-progress-events";
import { useThumbnailGeneratedEvents } from "../hooks/use-thumbnail-generated-events";
import { sortDocuments } from "../lib/sort-documents";
import FilesAreaContextMenu from "./files-area-context-menu";
import FilesEmptyState from "./files-empty-state";
import FilesList from "./files-list";
import FilesSkeletonGrid from "./files-skeleton-grid";
import FilesTable from "./files-table";
import FolderBackgroundDropZone from "./folder-background-drop-zone";

export default function FilesMainContent() {
  const { data, isPending } = useGetDocuments();
  const { isTrashed } = useDocumentsSection();
  const { view, sort, order } = useFilesView();
  const files = data?.data.files;
  const sortedFiles = files ? sortDocuments(files, sort, order) : files;

  useThumbnailGeneratedEvents();
  useDocumentsDeletedEvents();
  useDocumentsAddedEvents();
  useDocumentsUpdatedEvents();
  useProcessingProgressEvents();

  if (isPending) {
    return <FilesSkeletonGrid />;
  }
  const content =
    !sortedFiles || sortedFiles.length === 0 ? (
      <FilesEmptyState />
    ) : view === "list" ? (
      <FilesTable files={sortedFiles} />
    ) : (
      <FilesList files={sortedFiles} />
    );

  if (isTrashed) {
    return content;
  }

  return (
    <FilesAreaContextMenu>
      <FolderBackgroundDropZone>{content}</FolderBackgroundDropZone>
    </FilesAreaContextMenu>
  );
}
