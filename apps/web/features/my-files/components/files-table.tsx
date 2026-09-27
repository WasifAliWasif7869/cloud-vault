"use client";

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
  DocumentCount,
  DocumentIcon,
  DocumentName,
  DocumentStatusBadge,
} from "@/features/shared/common/documents/components";
import { DocumentItem } from "@/features/shared/types/documents";
import { formatRelativeTime } from "@/lib/date";
import { formatBytes } from "@/lib/format";
import {
  createColumnHelper,
  metaHelper,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import dynamic from "next/dynamic";
import { useCallback, useMemo, useRef, useState } from "react";
import { useDeleteWithUndo } from "../hooks/use-delete-with-undo";
import { useDocumentSelectionHandlers } from "../hooks/use-document-selection-handlers";
import { useDocumentsSection } from "../hooks/use-documents-section";
import { useFilesKeyboard } from "../hooks/use-files-keyboard";
import { useMarqueeSelection } from "../hooks/use-marquee-selection";
import { useOpenDocument } from "../hooks/use-open-document";
import RestoreDocumentItem from "./restore-document-item";
import RetryProcessingItem from "./retry-processing-item";
import SelectionActionBar from "./selection-action-bar";
import SelectionMarquee from "./selection-marquee";

const DeleteDocumentModal = dynamic(
  () => import("@/features/shared/common/delete-document-modal"),
  { ssr: false },
);

interface FilesTableMeta {
  orderedIds: string[];
  editingId: string | null;
  onStartEditing: (documentId: string) => void;
  onStopEditing: () => void;
  onDelete: (documentId: string) => void;
}

const features = tableFeatures({ tableMeta: metaHelper<FilesTableMeta>() });
const columnHelper = createColumnHelper<typeof features, DocumentItem>();

const columns = columnHelper.columns([
  columnHelper.accessor("name", {
    header: "Name",
    cell: (info) => (
      <FileNameCell
        document={info.row.original}
        meta={info.table.options.meta as FilesTableMeta}
      />
    ),
  }),
  columnHelper.accessor("size", {
    header: "Size",
    cell: (info) =>
      info.row.original.type === "folder"
        ? "—"
        : formatBytes(info.row.original.size),
  }),
  columnHelper.accessor("updatedAt", {
    header: "Modified",
    cell: (info) => formatRelativeTime(info.row.original.updatedAt),
  }),
]);

export default function FilesTable({ files }: { files: DocumentItem[] }) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingIds, setDeletingIds] = useState<string[] | null>(null);
  const { isTrashed } = useDocumentsSection();
  const deleteWithUndo = useDeleteWithUndo();
  const containerRef = useRef<HTMLDivElement>(null);
  const marquee = useMarqueeSelection();

  const orderedIds = useMemo(
    () => files.map((document) => document.documentId),
    [files],
  );

  const requestDelete = useCallback(
    (documentIds: string[]) => {
      if (isTrashed) setDeletingIds(documentIds);
      else deleteWithUndo(documentIds);
    },
    [isTrashed, deleteWithUndo],
  );

  useFilesKeyboard({
    files,
    containerRef,
    enabled: editingId === null && deletingIds === null,
    onStartEditing: setEditingId,
    onDelete: requestDelete,
    onPermanentDelete: setDeletingIds,
  });

  const meta = useMemo<FilesTableMeta>(
    () => ({
      orderedIds,
      editingId,
      onStartEditing: setEditingId,
      onStopEditing: () => setEditingId(null),
      onDelete: (documentId) => requestDelete([documentId]),
    }),
    [orderedIds, editingId, requestDelete],
  );

  const table = useTable({ features, columns, data: files, meta });

  return (
    <div className="relative flex min-h-0 grow flex-col">
      <div
        ref={containerRef}
        className="relative grow overflow-auto"
        {...marquee.handlers}
      >
        <table className="w-full border-collapse text-sm">
          <thead>
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id} className="border-b border-border">
                {group.headers.map((header) => (
                  <th
                    key={header.id}
                    className="px-3 py-2 text-left text-xs font-medium text-muted-foreground first:pl-4"
                  >
                    {header.isPlaceholder ? null : (
                      <table.FlexRender header={header} />
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className="border-b border-border last:border-b-0"
              >
                {row.getAllCells().map((cell) => (
                  <td key={cell.id} className="px-3 py-1.5 first:pl-4">
                    <table.FlexRender cell={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <SelectionMarquee rect={marquee.rect} />
      </div>
      <SelectionActionBar onDelete={requestDelete} />
      {deletingIds ? (
        <DeleteDocumentModal
          documentId={deletingIds}
          permanent
          open={!!deletingIds}
          setOpen={(value) => {
            if (!value) setDeletingIds(null);
          }}
        />
      ) : null}
    </div>
  );
}

function FileNameCell({
  document,
  meta,
}: {
  document: DocumentItem;
  meta: FilesTableMeta;
}) {
  const { isTrashed } = useDocumentsSection();
  const openDocument = useOpenDocument();
  const { isSelected, isCursor, handleClick, handleContextMenu } =
    useDocumentSelectionHandlers(document.documentId, meta.orderedIds);
  const isEditing = meta.editingId === document.documentId;

  return (
    <ContextMenu>
      <ContextMenuTrigger onContextMenu={handleContextMenu}>
        <div
          className="flex items-center gap-2 rounded-sm px-1 py-0.5 cursor-pointer transition-colors duration-(--duration-fast) ease-out-quad hover:bg-primary/15 data-active:bg-primary/25! data-cursor:outline-1 data-cursor:outline-dashed data-cursor:outline-primary/60"
          data-active={isSelected || undefined}
          data-cursor={(isCursor && !isSelected) || undefined}
          data-document={document.documentId}
          onClick={handleClick}
          onDoubleClick={() => openDocument(document)}
        >
          <DocumentIcon document={document} className="size-6 shrink-0" />
          <DocumentName
            documentId={document.documentId}
            name={document.name}
            isEditing={isEditing}
            onStopEditing={meta.onStopEditing}
          />
          <DocumentStatusBadge document={document} />
          {document.type === "folder" && (
            <DocumentCount>{document.childCount ?? 0}</DocumentCount>
          )}
        </div>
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
        <ContextMenuItem
          onClick={() => meta.onStartEditing(document.documentId)}
        >
          Rename
        </ContextMenuItem>
        <ContextMenuItem
          variant="destructive"
          onClick={() => meta.onDelete(document.documentId)}
        >
          {isTrashed ? "Delete permanently" : "Delete"}
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
