import Loader from "@/components/shared/loader";
import { useGetDocuments } from "../hooks/use-get-documents";
import { useDocumentsAddedEvents } from "../hooks/use-documents-added-events";
import { useDocumentsDeletedEvents } from "../hooks/use-documents-deleted-events";
import { useDocumentsUpdatedEvents } from "../hooks/use-documents-updated-events";
import { useThumbnailGeneratedEvents } from "../hooks/use-thumbnail-generated-events";
import FilesEmptyState from "./files-empty-state";
import FilesList from "./files-list";

export default function FilesMainContent() {
  const { data, isPending } = useGetDocuments();
  const files = data?.data.files;

  useThumbnailGeneratedEvents();
  useDocumentsDeletedEvents();
  useDocumentsAddedEvents();
  useDocumentsUpdatedEvents();

  if (isPending) {
    return <Loader size="lg" />;
  }
  if (!files || files.length === 0) {
    return <FilesEmptyState />;
  }
  return <FilesList files={files} />;
}
