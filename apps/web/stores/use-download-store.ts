import { DownloadStore } from "@/features/shared/applications/download-manager/types";
import { create } from "zustand";

export const useDownloadStore = create<DownloadStore>((set) => ({
  items: [],
  addItem: (item) =>
    set((prev) => ({
      items: [
        item,
        ...prev.items.filter((existing) => existing.id !== item.id),
      ],
    })),
  updateItem: ({ id, ...rest }) =>
    set((prev) => ({
      items: prev.items.map((item) =>
        item.id === id ? { ...item, ...rest } : item,
      ),
    })),
  removeItem: (id) =>
    set((prev) => ({ items: prev.items.filter((item) => item.id !== id) })),
}));
