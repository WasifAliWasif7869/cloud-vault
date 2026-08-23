import { create } from "zustand";

interface DocumentSelection {
  activeIndex: number | null;
  setActiveIndex: (index: number | null) => void;
}

export const useDocumentSelection = create<DocumentSelection>((set) => {
  return {
    activeIndex: null,
    setActiveIndex: (index) => {
      set({ activeIndex: index });
    },
  };
});
