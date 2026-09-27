import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { DocumentItem } from "@/features/shared/types/documents";
import { PropsWithChildren } from "react";
import { useDocumentSelectionHandlers } from "../../hooks/use-document-selection-handlers";
import { useDocumentsSection } from "../../hooks/use-documents-section";
import { useOpenDocument } from "../../hooks/use-open-document";
import RestoreDocumentItem from "../restore-document-item";
import RetryProcessingItem from "../retry-processing-item";

export default function FileRow({
  document,
  orderedIds,
  onStartEditing,
  onDelete,
  children,
}: PropsWithChildren<{
  document: DocumentItem;
  orderedIds: string[];
  onStartEditing: () => void;
  onDelete: () => void;
}>) {
  const { isTrashed } = useDocumentsSection();
  const openDocument = useOpenDocument();
  const { isSelected, isCursor, handleClick, handleContextMenu } =
    useDocumentSelectionHandlers(document.documentId, orderedIds);

  return (
    <ContextMenu>
      <ContextMenuTrigger
        render={<tr />}
        className="cursor-pointer border-b border-border transition-colors duration-(--duration-fast) ease-out-quad last:border-b-0 hover:bg-primary/15 data-active:bg-primary/25! data-cursor:outline-1 data-cursor:-outline-offset-1 data-cursor:outline-dashed data-cursor:outline-primary/60"
        data-active={isSelected || undefined}
        data-cursor={(isCursor && !isSelected) || undefined}
        data-document={document.documentId}
        onContextMenu={handleContextMenu}
        onClick={handleClick}
        onDoubleClick={() => openDocument(document)}
      >
        {children}
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem
          disabled={isTrashed && document.type === "folder"}
          onClick={() => {
            if (document.type === "folder") openDocument(document);
          }}
        >
          Open
        </ContextMenuItem>
        <RestoreDocumentItem documentId={document.documentId} />
        <RetryProcessingItem document={document} />
        <ContextMenuItem onClick={onStartEditing}>Rename</ContextMenuItem>
        <ContextMenuItem variant="destructive" onClick={onDelete}>
          {isTrashed ? "Delete permanently" : "Delete"}
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
