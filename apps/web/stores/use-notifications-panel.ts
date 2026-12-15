import type {
  NotificationCategory,
  NotificationFilter,
} from "@/features/shared/shell/notifications/lib/notifications";
import { create } from "zustand";

interface NotificationsPanelStore {
  open: boolean;
  filter: NotificationFilter;
  category: NotificationCategory;
  setOpen: (open: boolean) => void;
  setFilter: (filter: NotificationFilter) => void;
  setCategory: (category: NotificationCategory) => void;
}

export const useNotificationsPanel = create<NotificationsPanelStore>((set) => ({
  open: false,
  filter: "unread",
  category: "all",
  setOpen: (open) => set({ open }),
  setFilter: (filter) => set({ filter }),
  setCategory: (category) => set({ category }),
}));
