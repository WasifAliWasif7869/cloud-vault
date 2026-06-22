import React from "react";
import { DocumentItem } from "../types/documents";
import FolderIcon from "@/components/icons/folder-icon";

export default function FolderItem({ document }: { document: DocumentItem }) {
  return (
    <div className="flex flex-col items-center">
      <FolderIcon className="size-20" />
      <span className="line-clamp-2">{document.name}</span>
    </div>
  );
}
