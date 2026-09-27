import type { DocumentItem } from "@/features/shared/types/documents";
import { create } from "zustand";

export type DraggedDocument = Pick<
  DocumentItem,
  "documentId" | "type" | "source" | "connectorId" | "parentId"
>;

interface DocumentDragStore {
  items: DraggedDocument[];
  origin: string | null;
  start: (items: DraggedDocument[], origin: string) => void;
  clear: () => void;
}

export const useDocumentDrag = create<DocumentDragStore>((set) => ({
  items: [],
  origin: null,
  start: (items, origin) => set({ items, origin }),
  clear: () => set({ items: [], origin: null }),
}));
