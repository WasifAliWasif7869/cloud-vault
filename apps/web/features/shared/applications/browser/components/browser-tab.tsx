"use client";

import { useFloatingWindowContext } from "@/components/shared/floating-window";
import { useBrowserStore, type BrowserTab } from "@/stores/use-browser-store";
import { X } from "lucide-react";
import { sendBrowserInput } from "../lib/rbi-session";

export default function BrowserTabButton({ tab }: { tab: BrowserTab }) {
  const activeTabId = useBrowserStore((state) => state.activeTabId);
  const setActiveTab = useBrowserStore((state) => state.setActiveTab);
  const closeTab = useBrowserStore((state) => state.closeTab);
  const connection = useBrowserStore((state) => state.connection);
  const isLastTab = useBrowserStore((state) => state.tabs.length === 1);
  const { closeWindow } = useFloatingWindowContext();
  const connected = connection === "connected";

  const handleClose = () => {
    if (isLastTab) return closeWindow();
    if (connected) return sendBrowserInput({ type: "closeTab", id: tab.id });
    closeTab(tab.id);
  };

  return (
    <div
      data-active={tab.id === activeTabId || undefined}
      className="group/tab flex min-w-0 max-w-48 flex-1 items-center gap-1.5 rounded-t-lg border-b-2 border-transparent px-2.5 py-1.5 text-xs text-muted-foreground transition hover:bg-accent data-active:border-primary data-active:bg-secondary data-active:text-foreground-strong"
    >
      <button
        type="button"
        onClick={() =>
          connected
            ? sendBrowserInput({ type: "switchTab", id: tab.id })
            : setActiveTab(tab.id)
        }
        className="min-w-0 flex-1 cursor-pointer truncate text-left"
        title={tab.title}
      >
        {tab.title}
      </button>
      <button
        type="button"
        aria-label={`Close ${tab.title}`}
        onClick={handleClose}
        className="grid size-4 shrink-0 cursor-pointer place-items-center rounded opacity-0 transition hover:bg-accent group-hover/tab:opacity-100 group-data-active/tab:opacity-100"
      >
        <X className="size-3" />
      </button>
    </div>
  );
}
