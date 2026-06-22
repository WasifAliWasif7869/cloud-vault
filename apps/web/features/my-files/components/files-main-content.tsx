import Loader from "@/components/shared/loader";
import { useGetDocuments } from "../hooks/use-get-documents";
import FilesList from "./files-list";

export default function FilesMainContent() {
  const { data, isPending } = useGetDocuments();
  const files = data?.data.files;
  if (isPending) {
    return <Loader />;
  }
  if (!files || files.length === 0) {
    return <div>No file Found</div>;
  }
  return <FilesList files={files} />;
}
