import Loader from "@/components/shared/loader";
import { useGetDocuments } from "../hooks/use-get-documents";
import { useThumbnailGeneratedEvents } from "../hooks/use-thumbnail-generated-events";
import FilesEmptyState from "./files-empty-state";
import FilesList from "./files-list";

export default function FilesMainContent() {
  const { data, isPending } = useGetDocuments();
  const files = data?.data.files;

  useThumbnailGeneratedEvents();

  if (isPending) {
    return <Loader size="lg" />;
  }
  if (!files || files.length === 0) {
    return <FilesEmptyState />;
  }
  return <FilesList files={files} />;
}
