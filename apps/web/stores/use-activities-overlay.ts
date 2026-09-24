import { create } from "zustand";

interface ActivitiesOverlayStore {
  open: boolean;
  toggle: () => void;
  close: () => void;
}

export const useActivitiesOverlay = create<ActivitiesOverlayStore>((set) => ({
  open: false,
  toggle: () => set((state) => ({ open: !state.open })),
  close: () => set({ open: false }),
}));
