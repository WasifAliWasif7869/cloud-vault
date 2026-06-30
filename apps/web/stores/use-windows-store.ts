import {
  getRandomWindowColor,
  type WindowColor,
} from "@/lib/floating-window-constants";
import { create } from "zustand";

interface Window {
  id: string;
  meta: {
    icon: React.ReactElement;
    title: string;
    /** Glassy tint for the window. Omit to get a random light color. */
    color?: WindowColor;
  };
  data?: unknown;
  render: React.ReactNode;
  minimized?: boolean;
  maximized?: boolean;
}

interface WindowsStore {
  windows: Window[];
  openWindow: (window: Window) => void;
  closeWindow: (id: string) => void;
  toggleMinimize: (id: string) => void;
  toggleMaximize: (id: string) => void;
  updateData: (id: string, data: unknown) => void;
  getData: (id: string) => Window["data"];
}

export const useWindowsStore = create<WindowsStore>((set, get) => {
  const openWindow = (newWindow: Window) => {
    // Lock in a tint once so re-renders don't reshuffle a random pick.
    newWindow = {
      ...newWindow,
      meta: {
        ...newWindow.meta,
        color: newWindow.meta.color ?? getRandomWindowColor(),
      },
    };
    set((state) => {
      const isExistingWindow = state.windows.find((w) => w.id === newWindow.id);
      if (isExistingWindow) {
        return {
          windows: state.windows.map((w) =>
            w.id === newWindow.id ? newWindow : w,
          ),
        };
      }
      return { windows: [...state.windows, newWindow] };
    });
  };
  const closeWindow = (id: string) => {
    set((state) => ({ windows: state.windows.filter((w) => w.id !== id) }));
  };
  const toggleMinimize = (id: string) => {
    set((state) => ({
      windows: state.windows.map((w) =>
        w.id === id ? { ...w, minimized: !w.minimized } : w,
      ),
    }));
  };
  const toggleMaximize = (id: string) => {
    set((state) => ({
      windows: state.windows.map((w) =>
        w.id === id ? { ...w, maximized: !w.maximized } : w,
      ),
    }));
  };
  const updateData = (id: string, data: unknown) => {
    set((state) => ({
      windows: state.windows.map((w) => (w.id === id ? { ...w, data } : w)),
    }));
  };
  const getData = (id: string) => {
    return get().windows.find((w) => w.id === id)?.data;
  };
  return {
    windows: [],
    openWindow,
    closeWindow,
    toggleMinimize,
    toggleMaximize,
    updateData,
    getData,
  };
});
