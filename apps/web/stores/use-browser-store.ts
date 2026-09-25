import {
  BROWSER_STORAGE_KEY,
  createDesktopStorage,
} from "@/lib/desktop-session";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type BrowserMode = "persistent" | "anonymous";

export type BrowserConnection = "idle" | "connecting" | "connected";

export interface FileChooserRequest {
  id: string;
  multiple: boolean;
  accept: string;
}

export interface BrowserTab {
  id: string;
  title: string;
  url: string;
}

interface BrowserStore {
  mode: BrowserMode | null;
  tabs: BrowserTab[];
  activeTabId: string | null;
  /** Kept aside so a persistent session can be resumed after the window closes. */
  persistedTabs: BrowserTab[];
  connection: BrowserConnection;
  stream: MediaStream | null;
  /** CSS cursor the remote page asks for, painted locally over the video. */
  cursor: string;
  /** True while the remote screen holds focus, so every key belongs to it and
   * the desktop's global hotkeys must stand down. */
  keyboardCaptured: boolean;
  showBookmarksBar: boolean;
  toggleBookmarksBar: () => void;
  fileChooser: FileChooserRequest | null;
  filesOpen: boolean;
  setFileChooser: (fileChooser: FileChooserRequest | null) => void;
  setFilesOpen: (filesOpen: boolean) => void;
  setConnection: (connection: BrowserConnection) => void;
  setStream: (stream: MediaStream | null) => void;
  setCursor: (cursor: string) => void;
  setKeyboardCaptured: (keyboardCaptured: boolean) => void;
  /** The worker owns tabs while a session is live; mirror its list here. */
  syncRemoteTabs: (tabs: BrowserTab[], activeTabId: string | null) => void;
  startSession: (mode: BrowserMode) => void;
  endSession: () => void;
  openTab: () => void;
  closeTab: (id: string) => void;
  setActiveTab: (id: string) => void;
  navigate: (id: string, url: string) => void;
}

const tabTitleFor = (url: string) => {
  if (!url) return "New tab";
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

const createTab = (): BrowserTab => ({
  id: crypto.randomUUID(),
  title: "New tab",
  url: "",
});

export const useBrowserStore = create<BrowserStore>()(
  persist(
    (set, get) => {
      return {
        mode: null,
        tabs: [],
        activeTabId: null,
        persistedTabs: [],
        connection: "idle",
        stream: null,
        cursor: "default",
        keyboardCaptured: false,
        showBookmarksBar: true,

        toggleBookmarksBar: () =>
          set((state) => ({ showBookmarksBar: !state.showBookmarksBar })),

        fileChooser: null,
        filesOpen: false,

        setFileChooser: (fileChooser) => set({ fileChooser }),

        setFilesOpen: (filesOpen) => set({ filesOpen }),

        setConnection: (connection) => set({ connection }),

        setStream: (stream) => set({ stream }),

        setCursor: (cursor) => set({ cursor }),

        setKeyboardCaptured: (keyboardCaptured) => set({ keyboardCaptured }),

        syncRemoteTabs: (tabs, activeTabId) =>
          set({ tabs, activeTabId: activeTabId ?? tabs[0]?.id ?? null }),

        startSession: (mode) => {
          const { persistedTabs } = get();
          const restored =
            mode === "persistent" && persistedTabs.length
              ? persistedTabs
              : [createTab()];
          set({ mode, tabs: restored, activeTabId: restored[0].id });
        },

        endSession: () => {
          const { mode, tabs } = get();
          if (!mode) return;
          set({
            mode: null,
            tabs: [],
            activeTabId: null,
            persistedTabs: mode === "persistent" ? tabs : [],
            connection: "idle",
            stream: null,
            cursor: "default",
            keyboardCaptured: false,
            fileChooser: null,
            filesOpen: false,
          });
        },

        openTab: () => {
          const tab = createTab();
          set((state) => ({ tabs: [...state.tabs, tab], activeTabId: tab.id }));
        },

        closeTab: (id) =>
          set((state) => {
            const index = state.tabs.findIndex((tab) => tab.id === id);
            const tabs = state.tabs.filter((tab) => tab.id !== id);
            if (!tabs.length) {
              const tab = createTab();
              return { tabs: [tab], activeTabId: tab.id };
            }
            const activeTabId =
              state.activeTabId === id
                ? (tabs[Math.min(index, tabs.length - 1)] as BrowserTab).id
                : state.activeTabId;
            return { tabs, activeTabId };
          }),

        setActiveTab: (id) => set({ activeTabId: id }),

        navigate: (id, url) =>
          set((state) => ({
            tabs: state.tabs.map((tab) =>
              tab.id === id ? { ...tab, url, title: tabTitleFor(url) } : tab,
            ),
          })),
      };
    },
    {
      name: BROWSER_STORAGE_KEY,
      storage: createDesktopStorage(),
      skipHydration: true,
      partialize: ({ mode, tabs, persistedTabs, showBookmarksBar }) => ({
        persistedTabs: mode === "persistent" ? tabs : persistedTabs,
        showBookmarksBar,
      }),
    },
  ),
);
