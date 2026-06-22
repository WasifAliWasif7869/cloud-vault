import { DocumentItem as DocumentItemType } from "../types/documents";
import FileItem from "./file-item";
import FolderItem from "./folder-item";

type DocumentItemProps = {
  document: DocumentItemType;
};

export default function DocumentItem({ document }: DocumentItemProps) {
  const Element = document.type === "folder" ? FolderItem : FileItem;
  return (
    <div className="h-25 overflow-hidden flex flex-col">
      <Element document={document} />
    </div>
  );
}
