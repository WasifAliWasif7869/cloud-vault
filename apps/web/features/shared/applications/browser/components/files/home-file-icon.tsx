import FolderIcon from "@/components/icons/folder-icon";
import { customExtensions } from "@/features/shared/common/documents/file-type-icon/custom-extensions";
import {
  fallbackIcon,
  fallbackTone,
  fileToneMap,
  iconMap,
} from "@/features/shared/common/documents/file-type-icon/iconsMap";
import { cn } from "@/lib/utils";
import mime from "mime-types";

export default function HomeFileIcon({
  name,
  folder,
}: {
  name: string;
  folder?: boolean;
}) {
  if (folder) return <FolderIcon />;

  const mimeType = mime.lookup(name) || "";
  const mapKey = customExtensions[mimeType] || mime.extension(mimeType);
  const key = typeof mapKey === "string" ? mapKey : "";
  const Icon = iconMap[key] ?? fallbackIcon;

  return <Icon className={cn(fileToneMap[key] ?? fallbackTone)} />;
}
