"use client";

import { documentKindLabel } from "@/features/shared/common/documents/lib/document-kind";
import { DocumentItem } from "@/features/shared/types/documents";
import { formatDate } from "@/lib/date";
import { formatBytes } from "@/lib/format";
import { useFilesTableColumns } from "@/stores/use-files-table-columns";
import {
  columnOrderingFeature,
  columnResizingFeature,
  columnSizingFeature,
  createColumnHelper,
  metaHelper,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import dynamic from "next/dynamic";
import { useCallback, useMemo, useRef, useState } from "react";
import { useDeleteWithUndo } from "../hooks/use-delete-with-undo";
import { useDocumentsSection } from "../hooks/use-documents-section";
import { useFilesKeyboard } from "../hooks/use-files-keyboard";
import { SortField } from "../hooks/use-files-view";
import { useMarqueeSelection } from "../hooks/use-marquee-selection";
import { useMoveRequest } from "../hooks/use-move-request";
import { FILES_TABLE_COLUMNS } from "../lib/files-table-columns";
import SelectionActionBar from "./selection-action-bar";
import SelectionMarquee from "./selection-marquee";
import FileNameCell from "./table/file-name-cell";
import FileRow from "./table/file-row";
import FilesTableHead from "./table/files-table-head";

const MoveDocumentsModal = dynamic(
  () => import("@/features/shared/common/move-documents-modal"),
  { ssr: false },
);

const DeleteDocumentModal = dynamic(
  () => import("@/features/shared/common/delete-document-modal"),
  { ssr: false },
);

interface FilesTableMeta {
  editingId: string | null;
  onStopEditing: () => void;
}

const DATE_FORMAT = "MMM d, yyyy, h:mm:ss a";

const features = tableFeatures({
  columnOrderingFeature,
  columnSizingFeature,
  columnResizingFeature,
  tableMeta: metaHelper<FilesTableMeta>(),
});
const columnHelper = createColumnHelper<typeof features, DocumentItem>();

const sizing = (id: SortField) => ({
  size: FILES_TABLE_COLUMNS[id].size,
  minSize: FILES_TABLE_COLUMNS[id].minSize,
});

const columns = columnHelper.columns([
  columnHelper.accessor("name", {
    ...sizing("name"),
    cell: (info) => {
      const meta = info.table.options.meta as FilesTableMeta;
      return (
        <FileNameCell
          document={info.row.original}
          isEditing={meta.editingId === info.row.original.documentId}
          onStopEditing={meta.onStopEditing}
        />
      );
    },
  }),
  columnHelper.accessor((document) => documentKindLabel(document), {
    id: "type",
    ...sizing("type"),
    cell: (info) => info.getValue(),
  }),
  columnHelper.accessor("size", {
    ...sizing("size"),
    cell: (info) =>
      info.row.original.type === "folder"
        ? "—"
        : formatBytes(info.row.original.size),
  }),
  columnHelper.accessor("createdAt", {
    ...sizing("createdAt"),
    cell: (info) => formatDate(info.row.original.createdAt, DATE_FORMAT),
  }),
  columnHelper.accessor("updatedAt", {
    ...sizing("updatedAt"),
    cell: (info) => formatDate(info.row.original.updatedAt, DATE_FORMAT),
  }),
]);

export default function FilesTable({ files }: { files: DocumentItem[] }) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingIds, setDeletingIds] = useState<string[] | null>(null);
  const { isTrashed } = useDocumentsSection();
  const deleteWithUndo = useDeleteWithUndo();
  const containerRef = useRef<HTMLDivElement>(null);
  const marquee = useMarqueeSelection();
  const { movingIds, requestMove, closeMove } = useMoveRequest();
  const columnOrder = useFilesTableColumns((state) => state.columnOrder);
  const columnSizing = useFilesTableColumns((state) => state.columnSizing);
  const setColumnOrder = useFilesTableColumns((state) => state.setColumnOrder);
  const setColumnSizing = useFilesTableColumns(
    (state) => state.setColumnSizing,
  );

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
    enabled: editingId === null && deletingIds === null && movingIds === null,
    onStartEditing: setEditingId,
    onDelete: requestDelete,
    onPermanentDelete: setDeletingIds,
  });

  const meta = useMemo<FilesTableMeta>(
    () => ({ editingId, onStopEditing: () => setEditingId(null) }),
    [editingId],
  );

  const table = useTable({
    features,
    columns,
    data: files,
    meta,
    state: { columnOrder, columnSizing },
    onColumnOrderChange: setColumnOrder,
    onColumnSizingChange: setColumnSizing,
    columnResizeMode: "onChange",
  });

  const headers = table.getHeaderGroups()[0]?.headers ?? [];

  return (
    <div className="relative flex min-h-0 grow flex-col">
      <div
        ref={containerRef}
        className="relative grow overflow-auto"
        {...marquee.handlers}
      >
        <table className="w-full table-fixed border-collapse text-sm">
          <thead onPointerDown={(e) => e.stopPropagation()}>
            <tr className="border-b border-border">
              {headers.map((header) => (
                <FilesTableHead
                  key={header.id}
                  columnId={header.column.id as SortField}
                  width={header.getSize()}
                  isResizing={header.column.getIsResizing()}
                  onResizeStart={header.getResizeHandler()}
                  onResetSize={() => header.column.resetSize()}
                />
              ))}
              <th aria-hidden />
            </tr>
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => {
              const cells = row.getAllCellsByColumnId();
              const document = row.original;
              return (
                <FileRow
                  key={row.id}
                  document={document}
                  orderedIds={orderedIds}
                  onStartEditing={() => setEditingId(document.documentId)}
                  onDelete={() => requestDelete([document.documentId])}
                  onMove={() => requestMove([document.documentId])}
                  isEditing={editingId === document.documentId}
                >
                  {headers.map((header) => {
                    const cell = cells[header.column.id];
                    return (
                      <td
                        key={cell.id}
                        data-truncate={header.column.id !== "name" || undefined}
                        className="px-3 py-1.5 data-truncate:truncate"
                      >
                        <table.FlexRender cell={cell} />
                      </td>
                    );
                  })}
                  <td aria-hidden />
                </FileRow>
              );
            })}
          </tbody>
        </table>
        <SelectionMarquee rect={marquee.rect} />
      </div>
      <SelectionActionBar onDelete={requestDelete} onMove={requestMove} />
      {movingIds ? (
        <MoveDocumentsModal
          documentIds={movingIds}
          open={!!movingIds}
          setOpen={(value) => {
            if (!value) closeMove();
          }}
        />
      ) : null}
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
