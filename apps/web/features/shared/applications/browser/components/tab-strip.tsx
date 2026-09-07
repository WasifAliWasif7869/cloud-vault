"use client";

import { Button } from "@/components/ui/button";
import { useBrowserStore } from "@/stores/use-browser-store";
import { Plus } from "lucide-react";
import { sendBrowserInput } from "../lib/rbi-session";
import BrowserTabButton from "./browser-tab";

export default function TabStrip() {
  const tabs = useBrowserStore((state) => state.tabs);
  const openTab = useBrowserStore((state) => state.openTab);
  const connection = useBrowserStore((state) => state.connection);

  return (
    <div className="flex shrink-0 items-end gap-0.5 overflow-x-auto border-b border-white/10 px-1.5 pt-1.5">
      {tabs.map((tab) => (
        <BrowserTabButton key={tab.id} tab={tab} />
      ))}
      <Button
        size="icon-sm"
        variant="ghost"
        aria-label="New tab"
        className="mb-1 shrink-0"
        onClick={() =>
          connection === "connected"
            ? sendBrowserInput({ type: "newTab" })
            : openTab()
        }
      >
        <Plus />
      </Button>
    </div>
  );
}
