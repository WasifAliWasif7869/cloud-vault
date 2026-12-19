import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@cloudvault/ui/components/context-menu";
import {
  DocumentCount,
  DocumentIcon,
  DocumentName,
} from "@/features/shared/common/documents/components";
import { DOCUMENT_STATUS } from "@/features/shared/common/documents/lib/document-status";
import OfflineBadge from "@/features/offline-files/components/offline-badge";
import OfflineDocumentItem from "@/features/offline-files/components/offline-document-item";
import { DocumentItem } from "@/features/shared/types/documents";
import { formatBytes, formatFolderSummary } from "@/lib/format";
import { useDocumentDragSource } from "../hooks/use-document-drag-source";
import { useDocumentSelectionHandlers } from "../hooks/use-document-selection-handlers";
import { useDocumentsSection } from "../hooks/use-documents-section";
import { useFolderDropTarget } from "../hooks/use-folder-drop-target";
import { useFolderUploadTrail } from "../hooks/use-folder-upload-trail";
import { useOpenDocument } from "../hooks/use-open-document";
import DownloadDocumentItem from "./download-document-item";
import MoveDocumentItem from "./move-document-item";
import OpenDocumentItem from "./open-document-item";
import OpenInNewWindowItem from "./open-in-new-window-item";
import RestoreDocumentItem from "./restore-document-item";
import RetryProcessingItem from "./retry-processing-item";

export default function FileTile({
  document,
  orderedIds,
  isEditing,
  onStopEditing,
  onStartEditing,
  onDelete,
  onMove,
}: {
  document: DocumentItem;
  orderedIds: string[];
  isEditing: boolean;
  onStopEditing: () => void;
  onStartEditing: () => void;
  onDelete: () => void;
  onMove: () => void;
}) {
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
        onContextMenu={handleContextMenu}
        className="relative"
      >
        <div
          className="max-h-32 p-2 items-center h-fit overflow-hidden flex flex-col gap-1 rounded-md cursor-pointer transition-[background-color,transform] duration-(--duration-fast) ease-out-quad hover:bg-primary/15 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-active:bg-primary/25! data-active:ring-1 data-active:ring-primary/40 data-cursor:outline-1 data-cursor:outline-dashed data-cursor:outline-primary/60 data-drop-over:bg-primary/30 data-drop-over:ring-2 data-drop-over:ring-primary"
          data-active={isSelected || undefined}
          data-cursor={(isCursor && !isSelected) || undefined}
          data-drop-over={isOver || undefined}
          draggable={!isEditing && dragSource.draggable}
          onDragStart={dragSource.onDragStart}
          onDragEnd={dragSource.onDragEnd}
          {...dropHandlers}
          tabIndex={isSelected ? 0 : undefined}
          data-document={document.documentId}
          onClick={handleClick}
          onDoubleClick={() => openDocument(document)}
        >
          <DocumentIcon document={document} />
          <DocumentName
            documentId={document.documentId}
            name={document.name}
            isEditing={isEditing}
            onStopEditing={onStopEditing}
          />
          <DocumentCount>
            {document.type === "folder"
              ? formatFolderSummary(document.childCount ?? 0, document.size)
              : document.status && document.status !== "ready"
                ? DOCUMENT_STATUS[document.status].label
                : formatBytes(document.size)}
          </DocumentCount>
        </div>
        <OfflineBadge
          documentId={document.documentId}
          className="pointer-events-none absolute top-1.5 right-1.5"
        />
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
