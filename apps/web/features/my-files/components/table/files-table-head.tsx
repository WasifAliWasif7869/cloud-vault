import { useFilesTableColumns } from "@/stores/use-files-table-columns";
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import { DragEvent, useState } from "react";
import { SortField, useFilesView } from "../../hooks/use-files-view";
import {
  COLUMN_DRAG_TYPE,
  FILES_TABLE_COLUMN_IDS,
  FILES_TABLE_COLUMNS,
} from "../../lib/files-table-columns";

type DropSide = "before" | "after";

export default function FilesTableHead({
  columnId,
  width,
  isResizing,
  onResizeStart,
  onResetSize,
}: {
  columnId: SortField;
  width: number;
  isResizing: boolean;
  onResizeStart: (event: unknown) => void;
  onResetSize: () => void;
}) {
  const { sort, order, setSort } = useFilesView();
  const [dropSide, setDropSide] = useState<DropSide | null>(null);
  const { label } = FILES_TABLE_COLUMNS[columnId];
  const isSorted = sort === columnId;

  const sideOf = (e: DragEvent<HTMLElement>): DropSide => {
    const bounds = e.currentTarget.getBoundingClientRect();
    return e.clientX < bounds.left + bounds.width / 2 ? "before" : "after";
  };

  const handleDrop = (e: DragEvent<HTMLElement>) => {
    const sourceId = e.dataTransfer.getData(COLUMN_DRAG_TYPE);
    setDropSide(null);
    if (!sourceId || sourceId === columnId) return;
    e.preventDefault();
    const { columnOrder, setColumnOrder } = useFilesTableColumns.getState();
    const current = [
      ...columnOrder.filter((id) =>
        FILES_TABLE_COLUMN_IDS.includes(id as SortField),
      ),
      ...FILES_TABLE_COLUMN_IDS.filter((id) => !columnOrder.includes(id)),
    ];
    const next = current.filter((id) => id !== sourceId);
    const targetIndex = next.indexOf(columnId);
    next.splice(targetIndex + (sideOf(e) === "after" ? 1 : 0), 0, sourceId);
    setColumnOrder(next);
  };

  return (
    <th
      style={{ width }}
      aria-sort={
        isSorted ? (order === "asc" ? "ascending" : "descending") : undefined
      }
      data-drop={dropSide ?? undefined}
      className="relative h-8 p-0 text-left text-xs font-medium text-muted-foreground data-[drop=after]:shadow-[inset_-2px_0_0_var(--color-primary)] data-[drop=before]:shadow-[inset_2px_0_0_var(--color-primary)]"
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes(COLUMN_DRAG_TYPE)) return;
        e.preventDefault();
        setDropSide(sideOf(e));
      }}
      onDragLeave={() => setDropSide(null)}
      onDrop={handleDrop}
    >
      <button
        type="button"
        draggable
        data-sorted={isSorted || undefined}
        className="flex h-full w-full cursor-pointer items-center gap-1 px-3 transition-colors duration-(--duration-fast) ease-out-quad hover:bg-primary/10 hover:text-foreground-strong data-sorted:text-foreground-strong"
        onClick={(e) => {
          setSort(columnId);
          if (e.detail > 0) e.currentTarget.blur();
        }}
        onDragStart={(e) => {
          e.dataTransfer.setData(COLUMN_DRAG_TYPE, columnId);
          e.dataTransfer.effectAllowed = "move";
        }}
      >
        <span className="truncate">{label}</span>
        {isSorted &&
          (order === "asc" ? (
            <ChevronUpIcon className="size-3.5 shrink-0" />
          ) : (
            <ChevronDownIcon className="size-3.5 shrink-0" />
          ))}
      </button>
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label={`Resize ${label} column`}
        data-resizing={isResizing || undefined}
        className="absolute inset-y-0 -right-1 z-10 w-2 cursor-col-resize touch-none after:absolute after:inset-y-2 after:left-1/2 after:w-px after:-translate-x-1/2 after:bg-border hover:after:bg-primary data-resizing:after:bg-primary"
        onMouseDown={onResizeStart}
        onTouchStart={onResizeStart}
        onDoubleClick={onResetSize}
      />
    </th>
  );
}
