import {
  createDesktopStorage,
  FILES_TABLE_STORAGE_KEY,
} from "@/lib/desktop-session";
import {
  type ColumnOrderState,
  type ColumnSizingState,
  functionalUpdate,
  type Updater,
} from "@tanstack/react-table";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface FilesTableColumnsStore {
  columnOrder: ColumnOrderState;
  columnSizing: ColumnSizingState;
  setColumnOrder: (updater: Updater<ColumnOrderState>) => void;
  setColumnSizing: (updater: Updater<ColumnSizingState>) => void;
}

export const useFilesTableColumns = create<FilesTableColumnsStore>()(
  persist(
    (set) => ({
      columnOrder: [],
      columnSizing: {},
      setColumnOrder: (updater) =>
        set((state) => ({
          columnOrder: functionalUpdate(updater, state.columnOrder),
        })),
      setColumnSizing: (updater) =>
        set((state) => ({
          columnSizing: functionalUpdate(updater, state.columnSizing),
        })),
    }),
    {
      name: FILES_TABLE_STORAGE_KEY,
      storage: createDesktopStorage(),
      skipHydration: true,
      partialize: ({ columnOrder, columnSizing }) => ({
        columnOrder,
        columnSizing,
      }),
    },
  ),
);
