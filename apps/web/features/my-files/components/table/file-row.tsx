import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@cloudvault/ui/components/context-menu";
import OfflineDocumentItem from "@/features/offline-files/components/offline-document-item";
import { DocumentItem } from "@/features/shared/types/documents";
import { PropsWithChildren } from "react";
import { useDocumentDragSource } from "../../hooks/use-document-drag-source";
import { useDocumentSelectionHandlers } from "../../hooks/use-document-selection-handlers";
import { useDocumentsSection } from "../../hooks/use-documents-section";
import { useFolderDropTarget } from "../../hooks/use-folder-drop-target";
import { useFolderUploadTrail } from "../../hooks/use-folder-upload-trail";
import { useOpenDocument } from "../../hooks/use-open-document";
import DownloadDocumentItem from "../download-document-item";
import MoveDocumentItem from "../move-document-item";
import OpenDocumentItem from "../open-document-item";
import OpenInNewWindowItem from "../open-in-new-window-item";
import RestoreDocumentItem from "../restore-document-item";
import RetryProcessingItem from "../retry-processing-item";

export default function FileRow({
  document,
  orderedIds,
  onStartEditing,
  onDelete,
  onMove,
  isEditing,
  children,
}: PropsWithChildren<{
  document: DocumentItem;
  orderedIds: string[];
  onStartEditing: () => void;
  onDelete: () => void;
  onMove: () => void;
  isEditing: boolean;
}>) {
  const { isTrashed } = useDocumentsSection();
  const openDocument = useOpenDocument();
  const { isSelected, isCursor, handleClick, handleContextMenu } =
    useDocumentSelectionHandlers(document.documentId, orderedIds);
  const dragSource = useDocumentDragSource(document);
  const uploadTrail = useFolderUploadTrail(document);
  const { isOver, dropHandlers } = useFolderDropTarget(
    {
      parentId: document.documentId,
      source: document.source,
      connectorId: document.connectorId,
      enabled: document.type === "folder" && !isTrashed,
      uploadTrail,
    },
    () => openDocument(document),
  );

  return (
    <ContextMenu>
      <ContextMenuTrigger
        render={<tr />}
        className="cursor-pointer border-b border-border transition-colors duration-(--duration-fast) ease-out-quad last:border-b-0 hover:bg-primary/15 data-active:bg-primary/25! data-cursor:outline-1 data-cursor:-outline-offset-1 data-cursor:outline-dashed data-cursor:outline-primary/60 data-drop-over:bg-primary/30 data-drop-over:outline-2 data-drop-over:-outline-offset-2 data-drop-over:outline-primary"
        data-active={isSelected || undefined}
        data-cursor={(isCursor && !isSelected) || undefined}
        data-document={document.documentId}
        data-drop-over={isOver || undefined}
        draggable={!isEditing && dragSource.draggable}
        onDragStart={dragSource.onDragStart}
        onDragEnd={dragSource.onDragEnd}
        {...dropHandlers}
        onContextMenu={handleContextMenu}
        onClick={handleClick}
        onDoubleClick={() => openDocument(document)}
      >
        {children}
      </ContextMenuTrigger>
      <ContextMenuContent>
        <OpenDocumentItem document={document} />
        <OpenInNewWindowItem document={document} />
        <RestoreDocumentItem documentId={document.documentId} />
        <RetryProcessingItem document={document} />
        <DownloadDocumentItem document={document} />
        <OfflineDocumentItem document={document} />
        <MoveDocumentItem onMove={onMove} />
        <ContextMenuItem onClick={onStartEditing}>Rename</ContextMenuItem>
        <ContextMenuItem variant="destructive" onClick={onDelete}>
          {isTrashed ? "Delete permanently" : "Delete"}
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
