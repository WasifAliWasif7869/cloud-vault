"use client";

import { useBrowserStore, type BrowserTab } from "@/stores/use-browser-store";
import { X } from "lucide-react";
import { sendBrowserInput } from "../lib/rbi-session";

export default function BrowserTabButton({ tab }: { tab: BrowserTab }) {
  const activeTabId = useBrowserStore((state) => state.activeTabId);
  const setActiveTab = useBrowserStore((state) => state.setActiveTab);
  const closeTab = useBrowserStore((state) => state.closeTab);
  const connection = useBrowserStore((state) => state.connection);
  const connected = connection === "connected";

  return (
    <div
      data-active={tab.id === activeTabId || undefined}
      className="group/tab flex min-w-0 max-w-48 flex-1 items-center gap-1.5 rounded-t-lg border-b-2 border-transparent px-2.5 py-1.5 text-xs text-muted-foreground transition hover:bg-white/5 data-active:border-primary data-active:bg-white/8 data-active:text-foreground-strong"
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
        onClick={() =>
          connected
            ? sendBrowserInput({ type: "closeTab", id: tab.id })
            : closeTab(tab.id)
        }
        className="grid size-4 shrink-0 cursor-pointer place-items-center rounded opacity-0 transition hover:bg-white/10 group-hover/tab:opacity-100 group-data-active/tab:opacity-100"
      >
        <X className="size-3" />
      </button>
    </div>
  );
}
