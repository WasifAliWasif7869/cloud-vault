import {
  FLOATING_WINDOW_DEFAULT_HEIGHT,
  FLOATING_WINDOW_DEFAULT_WIDTH,
  getRandomWindowColor,
  type WindowColor,
} from "@/lib/floating-window-constants";
import {
  createDesktopStorage,
  WINDOWS_STORAGE_KEY,
} from "@/lib/desktop-session";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface WindowRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface WindowState {
  id: string;
  meta: {
    title: string;
    /** Groups multiple windows under one dock entry. Defaults to `id`. */
    appId?: string;
    /** Accent tint for the window. Omit to get a random accent. */
    color?: WindowColor;
  };
  data?: unknown;
  minimized?: boolean;
  maximized?: boolean;
  rect: WindowRect;
  restoreRect?: WindowRect;
}

type OpenWindowInput = Omit<WindowState, "rect" | "restoreRect"> & {
  rect?: Partial<WindowRect>;
};

const CASCADE_STEP = 32;
const CASCADE_LIMIT = 8;
const CASCADE_ORIGIN = { x: 96, y: 56 };

const topVisibleWindow = (
  byId: Record<string, WindowState>,
  order: string[],
  excludeId: string,
) =>
  order.findLast((wId) => wId !== excludeId && !byId[wId]?.minimized) ?? null;

interface WindowsStore {
  byId: Record<string, WindowState>;
  /** Render order — append-only. Map over this in JSX, never `order`. */
  mounted: string[];
  /** Z-order, back to front. Consume only as `order.indexOf(id) + 1`. */
  order: string[];
  focusedId: string | null;
  openWindow: (window: OpenWindowInput) => void;
  closeWindow: (id: string) => void;
  focusWindow: (id: string) => void;
  /** GNOME dock semantics: not running → launch is openWindow; running+unfocused → raise; running+focused → minimize. */
  activateWindow: (id: string) => void;
  toggleMinimize: (id: string) => void;
  toggleMaximize: (id: string) => void;
  setRect: (id: string, rect: WindowRect) => void;
  updateData: (id: string, data: unknown) => void;
  getData: (id: string) => unknown;
}

export const useWindowsStore = create<WindowsStore>()(
  persist(
    (set, get) => {
      const openWindow = (input: OpenWindowInput) => {
        set((state) => {
          const existing = state.byId[input.id];
          if (existing) {
            return {
              byId: {
                ...state.byId,
                [input.id]: {
                  ...existing,
                  meta: { ...existing.meta, ...input.meta },
                  data: input.data ?? existing.data,
                  minimized: false,
                },
              },
              order: [...state.order.filter((id) => id !== input.id), input.id],
              focusedId: input.id,
            };
          }

          const cascadeIndex = state.mounted.length % CASCADE_LIMIT;
          const rect: WindowRect = {
            x: CASCADE_ORIGIN.x + cascadeIndex * CASCADE_STEP,
            y: CASCADE_ORIGIN.y + cascadeIndex * CASCADE_STEP,
            width: FLOATING_WINDOW_DEFAULT_WIDTH,
            height: FLOATING_WINDOW_DEFAULT_HEIGHT,
            ...input.rect,
          };
          const window: WindowState = {
            ...input,
            meta: {
              ...input.meta,
              appId: input.meta.appId ?? input.id,
              color: input.meta.color ?? getRandomWindowColor(),
            },
            rect,
          };

          return {
            byId: { ...state.byId, [window.id]: window },
            mounted: [...state.mounted, window.id],
            order: [...state.order, window.id],
            focusedId: window.id,
          };
        });
      };

      const closeWindow = (id: string) => {
        set((state) => {
          const { [id]: _removed, ...byId } = state.byId;
          const mounted = state.mounted.filter((wId) => wId !== id);
          const order = state.order.filter((wId) => wId !== id);
          return {
            byId,
            mounted,
            order,
            focusedId:
              state.focusedId === id
                ? topVisibleWindow(byId, order, id)
                : state.focusedId,
          };
        });
      };

      const focusWindow = (id: string) => {
        set((state) => {
          if (!state.byId[id]) return state;
          return {
            order: [...state.order.filter((wId) => wId !== id), id],
            focusedId: id,
          };
        });
      };

      const activateWindow = (id: string) => {
        set((state) => {
          const window = state.byId[id];
          if (!window) return state;
          if (state.focusedId === id && !window.minimized) {
            const byId = {
              ...state.byId,
              [id]: { ...window, minimized: true },
            };
            return { byId, focusedId: topVisibleWindow(byId, state.order, id) };
          }
          return {
            byId: { ...state.byId, [id]: { ...window, minimized: false } },
            order: [...state.order.filter((wId) => wId !== id), id],
            focusedId: id,
          };
        });
      };

      const toggleMinimize = (id: string) => {
        set((state) => {
          const window = state.byId[id];
          if (!window) return state;
          const minimized = !window.minimized;
          const byId = { ...state.byId, [id]: { ...window, minimized } };
          if (!minimized) {
            return {
              byId,
              order: [...state.order.filter((wId) => wId !== id), id],
              focusedId: id,
            };
          }
          return {
            byId,
            focusedId:
              state.focusedId === id
                ? topVisibleWindow(byId, state.order, id)
                : state.focusedId,
          };
        });
      };

      const toggleMaximize = (id: string) => {
        set((state) => {
          const window = state.byId[id];
          if (!window) return state;
          const maximized = !window.maximized;
          return {
            byId: {
              ...state.byId,
              [id]: {
                ...window,
                maximized,
                rect: maximized
                  ? window.rect
                  : (window.restoreRect ?? window.rect),
                restoreRect: maximized ? window.rect : undefined,
              },
            },
          };
        });
      };

      const setRect = (id: string, rect: WindowRect) => {
        set((state) => {
          const window = state.byId[id];
          if (!window) return state;
          return { byId: { ...state.byId, [id]: { ...window, rect } } };
        });
      };

      const updateData = (id: string, data: unknown) => {
        set((state) => {
          const window = state.byId[id];
          if (!window) return state;
          return { byId: { ...state.byId, [id]: { ...window, data } } };
        });
      };

      const getData = (id: string) => get().byId[id]?.data;

      return {
        byId: {},
        mounted: [],
        order: [],
        focusedId: null,
        openWindow,
        closeWindow,
        focusWindow,
        activateWindow,
        toggleMinimize,
        toggleMaximize,
        setRect,
        updateData,
        getData,
      };
    },
    {
      name: WINDOWS_STORAGE_KEY,
      storage: createDesktopStorage(),
      skipHydration: true,
      partialize: ({ byId, mounted, order, focusedId }) => ({
        byId,
        mounted,
        order,
        focusedId,
      }),
    },
  ),
);
