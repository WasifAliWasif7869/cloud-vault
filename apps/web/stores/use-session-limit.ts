import { create } from "zustand";

interface SessionLimitStore {
  isOpen: boolean;
  open: () => void;
  close: () => void;
}

export const useSessionLimit = create<SessionLimitStore>((set) => ({
  isOpen: false,
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
}));
