"use client";

import { Button } from "@cloudvault/ui/components/button";
import { useBrowserStore } from "@/stores/use-browser-store";
import { Plus } from "lucide-react";
import { sendBrowserInput } from "../lib/rbi-session";
import BrowserTabButton from "./browser-tab";
import Hint from "@/components/shared/hint";

export default function TabStrip() {
  const tabs = useBrowserStore((state) => state.tabs);
  const openTab = useBrowserStore((state) => state.openTab);
  const connection = useBrowserStore((state) => state.connection);

  return (
    <div className="flex h-10 shrink-0 items-end gap-1 overflow-x-auto bg-surface-1 px-2 pt-1.5">
      {tabs.map((tab) => (
        <BrowserTabButton key={tab.id} tab={tab} />
      ))}
      <Hint label="New tab">
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label="New tab"
          className="mb-1 shrink-0 rounded-full"
          onClick={() =>
            connection === "connected"
              ? sendBrowserInput({ type: "newTab" })
              : openTab()
          }
        >
          <Plus />
        </Button>
      </Hint>
    </div>
  );
}
