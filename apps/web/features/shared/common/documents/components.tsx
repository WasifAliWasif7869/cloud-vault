import FolderIcon from "@/components/icons/folder-icon";
import { PropsWithChildren } from "react";
import { customExtensions } from "./file-type-icon/custom-extensions";
import mime from "mime-types";
import { iconMap } from "./file-type-icon/iconsMap";
import Empty from "@/components/icons/files-cons/empty";
export const DocumentName = ({ children }: PropsWithChildren) => {
  return (
    <span className="text-xs line-clamp-2 text-center select-none">
      {children}
    </span>
  );
};
export const DocumentCount = ({ children }: PropsWithChildren) => {
  return (
    <span className="text-xs text-muted-foreground select-none">
      {children}
    </span>
  );
};

export const DocumentIcon = ({
  type,
  mimeType,
}: {
  type: "folder" | "file";
  mimeType: string;
}) => {
  if (type === "folder") {
    return <FolderIcon className="size-15" />;
  }
  const mapKey: string = customExtensions[mimeType] ?? mime.extension(mimeType);
  const IconFile = iconMap[mapKey] || Empty;
  return <IconFile className="size-15" />;
};
