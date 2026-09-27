import type { SortField } from "../hooks/use-files-view";

export const FILES_TABLE_COLUMNS: Record<
  SortField,
  { label: string; size: number; minSize: number }
> = {
  name: { label: "Name", size: 320, minSize: 160 },
  type: { label: "Kind", size: 160, minSize: 90 },
  size: { label: "Size", size: 100, minSize: 70 },
  createdAt: { label: "Created", size: 200, minSize: 150 },
  updatedAt: { label: "Modified", size: 200, minSize: 150 },
};

export const FILES_TABLE_COLUMN_IDS = Object.keys(
  FILES_TABLE_COLUMNS,
) as SortField[];

export const COLUMN_DRAG_TYPE = "application/x-cloudvault-column";
