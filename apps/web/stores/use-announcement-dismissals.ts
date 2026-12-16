import { create } from "zustand";
import { persist } from "zustand/middleware";

export const ANNOUNCEMENT_DISMISSALS_STORAGE_KEY = "cloudvault-announcements";

interface AnnouncementDismissalsStore {
  dismissed: string[];
  dismiss: (key: string) => void;
}

export const useAnnouncementDismissals = create<AnnouncementDismissalsStore>()(
  persist(
    (set) => ({
      dismissed: [],
      dismiss: (key) =>
        set((state) => ({
          dismissed: [
            ...state.dismissed.filter((item) => item !== key),
            key,
          ].slice(-20),
        })),
    }),
    {
      name: ANNOUNCEMENT_DISMISSALS_STORAGE_KEY,
      partialize: ({ dismissed }) => ({ dismissed }),
    },
  ),
);
