import { create } from "zustand";

interface DocumentSelectionStore {
  ids: Set<string>;
  cursorId: string | null;
  anchorId: string | null;
  /** Replace the selection with a single id (plain click / arrow nav). */
  selectOnly: (id: string) => void;
  /** Add/remove one id, keeping the rest (Ctrl/Cmd-click). */
  toggle: (id: string) => void;
  /** Select the contiguous range between the anchor and `id` (Shift-click). */
  selectRange: (id: string, orderedIds: string[]) => void;
  selectAll: (orderedIds: string[]) => void;
  clear: () => void;
  setCursor: (id: string | null) => void;
}

export const useDocumentSelection = create<DocumentSelectionStore>(
  (set) => ({
    ids: new Set(),
    cursorId: null,
    anchorId: null,

    selectOnly: (id) => set({ ids: new Set([id]), cursorId: id, anchorId: id }),

    toggle: (id) =>
      set((state) => {
        const ids = new Set(state.ids);
        if (ids.has(id)) ids.delete(id);
        else ids.add(id);
        return { ids, cursorId: id, anchorId: id };
      }),

    selectRange: (id, orderedIds) =>
      set((state) => {
        const anchor = state.anchorId ?? id;
        const anchorIndex = orderedIds.indexOf(anchor);
        const targetIndex = orderedIds.indexOf(id);
        if (anchorIndex === -1 || targetIndex === -1) {
          return { ids: new Set([id]), cursorId: id, anchorId: id };
        }
        const [start, end] =
          anchorIndex < targetIndex
            ? [anchorIndex, targetIndex]
            : [targetIndex, anchorIndex];
        return {
          ids: new Set(orderedIds.slice(start, end + 1)),
          cursorId: id,
          anchorId: anchor,
        };
      }),

    selectAll: (orderedIds) =>
      set((state) => ({
        ids: new Set(orderedIds),
        cursorId: state.cursorId ?? orderedIds.at(-1) ?? null,
        anchorId: state.anchorId ?? orderedIds[0] ?? null,
      })),

    clear: () => set({ ids: new Set(), anchorId: null }),

    setCursor: (id) => set({ cursorId: id }),
  }),
);
