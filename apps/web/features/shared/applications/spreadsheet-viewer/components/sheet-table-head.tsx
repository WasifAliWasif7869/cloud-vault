import { DragEvent, useState } from "react";
import { DropSide, SHEET_COLUMN_DRAG_TYPE } from "../lib/sheet-rows";

export default function SheetTableHead({
  columnId,
  label,
  width,
  isResizing,
  onResizeStart,
  onResetSize,
  onMove,
}: {
  columnId: string;
  label: string;
  width: number;
  isResizing: boolean;
  onResizeStart: (event: unknown) => void;
  onResetSize: () => void;
  onMove: (sourceId: string, side: DropSide) => void;
}) {
  const [dropSide, setDropSide] = useState<DropSide | null>(null);

  const sideOf = (e: DragEvent<HTMLElement>): DropSide => {
    const bounds = e.currentTarget.getBoundingClientRect();
    return e.clientX < bounds.left + bounds.width / 2 ? "before" : "after";
  };

  const handleDrop = (e: DragEvent<HTMLElement>) => {
    const sourceId = e.dataTransfer.getData(SHEET_COLUMN_DRAG_TYPE);
    setDropSide(null);
    if (!sourceId || sourceId === columnId) return;
    e.preventDefault();
    onMove(sourceId, sideOf(e));
  };

  return (
    <th
      scope="col"
      style={{ width }}
      data-drop={dropSide ?? undefined}
      className="relative border-r border-b border-border bg-surface-3 p-0 font-medium text-muted-foreground data-[drop=after]:shadow-[inset_-2px_0_0_var(--color-primary)] data-[drop=before]:shadow-[inset_2px_0_0_var(--color-primary)]"
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes(SHEET_COLUMN_DRAG_TYPE)) return;
        e.preventDefault();
        setDropSide(sideOf(e));
      }}
      onDragLeave={() => setDropSide(null)}
      onDrop={handleDrop}
    >
      <div
        draggable
        className="cursor-grab truncate px-2 py-1.5 text-center active:cursor-grabbing"
        onDragStart={(e) => {
          e.dataTransfer.setData(SHEET_COLUMN_DRAG_TYPE, columnId);
          e.dataTransfer.effectAllowed = "move";
        }}
      >
        {label}
      </div>
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label={`Resize column ${label}`}
        data-resizing={isResizing || undefined}
        className="absolute inset-y-0 -right-1 z-10 w-2 cursor-col-resize touch-none after:absolute after:inset-y-1 after:left-1/2 after:w-px after:-translate-x-1/2 hover:after:bg-primary data-resizing:after:bg-primary"
        onMouseDown={onResizeStart}
        onTouchStart={onResizeStart}
        onDoubleClick={onResetSize}
      />
    </th>
  );
}
