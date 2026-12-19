import ErrorFallback from "@/components/shared/error-fallback";
import axios from "axios";
import { useDocumentsSection } from "../hooks/use-documents-section";
import { useFilesView } from "../hooks/use-files-view";
import { useFolderHotkeys } from "../hooks/use-folder-hotkeys";
import { useGetDocuments } from "../hooks/use-get-documents";
import { useDocumentsAddedEvents } from "../hooks/use-documents-added-events";
import { useDocumentsDeletedEvents } from "../hooks/use-documents-deleted-events";
import { useDocumentsUpdatedEvents } from "../hooks/use-documents-updated-events";
import { useProcessingProgressEvents } from "../hooks/use-processing-progress-events";
import { useThumbnailGeneratedEvents } from "../hooks/use-thumbnail-generated-events";
import { sortDocuments } from "../lib/sort-documents";
import FilesAreaContextMenu from "./files-area-context-menu";
import FilesEmptyState from "./files-empty-state";
import FilesOfflineState from "./files-offline-state";
import FilesList from "./files-list";
import FilesSkeletonGrid from "./files-skeleton-grid";
import FilesTable from "./files-table";
import FolderBackgroundDropZone from "./folder-background-drop-zone";

export default function FilesMainContent() {
  const { data, isPending, isError, error, refetch, fetchStatus } =
    useGetDocuments();
  const { isTrashed } = useDocumentsSection();
  const { view, sort, order } = useFilesView();
  const files = data?.data.files;
  const sortedFiles = files ? sortDocuments(files, sort, order) : files;

  useThumbnailGeneratedEvents();
  useDocumentsDeletedEvents();
  useDocumentsAddedEvents();
  useDocumentsUpdatedEvents();
  useProcessingProgressEvents();
  useFolderHotkeys();

  const isUnreachable =
    (isPending && fetchStatus === "paused") ||
    (isError && axios.isAxiosError(error) && !error.response);

  if (isUnreachable) {
    return <FilesOfflineState />;
  }

  if (isPending) {
    return <FilesSkeletonGrid />;
  }

  if (isError) {
    return (
      <div className="flex grow flex-col items-center justify-center p-4">
        <ErrorFallback error={error} onRetry={() => refetch()} />
      </div>
    );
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
