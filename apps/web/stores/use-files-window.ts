import { create } from "zustand";

interface FilesWindowStore {
  outlet: HTMLElement | null;
  setOutlet: (outlet: HTMLElement | null) => void;
}

export const useFilesWindow = create<FilesWindowStore>((set) => ({
  outlet: null,
  setOutlet: (outlet) => set({ outlet }),
}));
