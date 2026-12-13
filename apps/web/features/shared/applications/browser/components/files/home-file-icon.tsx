import FolderIcon from "@/components/icons/folder-icon";
import FileTypeIcon from "@/components/icons/files-cons/file-type-icon";
import { resolveFileType } from "@/features/shared/common/documents/file-type-icon/file-type";
import mime from "mime-types";

export default function HomeFileIcon({
  name,
  folder,
}: {
  name: string;
  folder?: boolean;
}) {
  if (folder) return <FolderIcon />;

  const { category, label, tone } = resolveFileType({
    mimeType: mime.lookup(name) || "",
    name,
  });

  return <FileTypeIcon category={category} label={label} className={tone} />;
}
