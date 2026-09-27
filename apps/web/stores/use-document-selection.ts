import { create } from "zustand";

export interface DocumentSelection {
  ids: Set<string>;
  cursorId: string | null;
  anchorId: string | null;
}

export const EMPTY_SELECTION: DocumentSelection = {
  ids: new Set(),
  cursorId: null,
  anchorId: null,
};

interface DocumentSelectionStore {
  byLocation: Record<string, DocumentSelection>;
  /** Replace the selection with a single id (plain click / arrow nav). */
  selectOnly: (location: string, id: string) => void;
  /** Add/remove one id, keeping the rest (Ctrl/Cmd-click). */
  toggle: (location: string, id: string) => void;
  /** Select the contiguous range between the anchor and `id` (Shift-click). */
  selectRange: (
    location: string,
    id: string,
    orderedIds: string[],
    additive?: boolean,
  ) => void;
  selectAll: (location: string, orderedIds: string[]) => void;
  selectMany: (location: string, ids: string[]) => void;
  clear: (location: string) => void;
  setCursor: (location: string, id: string | null) => void;
}

export const useDocumentSelection = create<DocumentSelectionStore>((set) => {
  const update = (
    location: string,
    recipe: (current: DocumentSelection) => Partial<DocumentSelection>,
  ) =>
    set((state) => {
      const current = state.byLocation[location] ?? EMPTY_SELECTION;
      return {
        byLocation: {
          ...state.byLocation,
          [location]: { ...current, ...recipe(current) },
        },
      };
    });

  return {
    byLocation: {},

    selectOnly: (location, id) =>
      update(location, () => ({
        ids: new Set([id]),
        cursorId: id,
        anchorId: id,
      })),

    toggle: (location, id) =>
      update(location, (current) => {
        const ids = new Set(current.ids);
        if (ids.has(id)) ids.delete(id);
        else ids.add(id);
        return { ids, cursorId: id, anchorId: id };
      }),

    selectRange: (location, id, orderedIds, additive = false) =>
      update(location, (current) => {
        const anchor = current.anchorId ?? id;
        const anchorIndex = orderedIds.indexOf(anchor);
        const targetIndex = orderedIds.indexOf(id);
        if (anchorIndex === -1 || targetIndex === -1) {
          return { ids: new Set([id]), cursorId: id, anchorId: id };
        }
        const [start, end] =
          anchorIndex < targetIndex
            ? [anchorIndex, targetIndex]
            : [targetIndex, anchorIndex];
        const range = orderedIds.slice(start, end + 1);
        return {
          ids: new Set(additive ? [...current.ids, ...range] : range),
          cursorId: id,
          anchorId: anchor,
        };
      }),

    selectAll: (location, orderedIds) =>
      update(location, (current) => ({
        ids: new Set(orderedIds),
        cursorId: current.cursorId ?? orderedIds.at(-1) ?? null,
        anchorId: current.anchorId ?? orderedIds[0] ?? null,
      })),

    selectMany: (location, ids) =>
      update(location, (current) => ({
        ids: new Set(ids),
        cursorId: ids[0] ?? current.cursorId,
        anchorId: ids[0] ?? current.anchorId,
      })),

    clear: (location) => update(location, () => ({ ids: new Set() })),

    setCursor: (location, id) => update(location, () => ({ cursorId: id })),
  };
});
