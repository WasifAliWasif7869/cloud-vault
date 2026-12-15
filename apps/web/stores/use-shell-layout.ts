import {
  createDesktopStorage,
  SHELL_LAYOUT_STORAGE_KEY,
} from "@/lib/desktop-session";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface DesktopCell {
  column: number;
  row: number;
}

interface ShellLayoutStore {
  dockOrder: string[];
  desktopCells: Record<string, DesktopCell>;
  setDockOrder: (dockOrder: string[]) => void;
  setDesktopCells: (desktopCells: Record<string, DesktopCell>) => void;
  resetDockOrder: () => void;
  resetDesktopCells: () => void;
}

export const useShellLayout = create<ShellLayoutStore>()(
  persist(
    (set) => ({
      dockOrder: [],
      desktopCells: {},
      setDockOrder: (dockOrder) => set({ dockOrder }),
      setDesktopCells: (desktopCells) => set({ desktopCells }),
      resetDockOrder: () => set({ dockOrder: [] }),
      resetDesktopCells: () => set({ desktopCells: {} }),
    }),
    {
      name: SHELL_LAYOUT_STORAGE_KEY,
      storage: createDesktopStorage(),
      skipHydration: true,
      partialize: ({ dockOrder, desktopCells }) => ({
        dockOrder,
        desktopCells,
      }),
    },
  ),
);
