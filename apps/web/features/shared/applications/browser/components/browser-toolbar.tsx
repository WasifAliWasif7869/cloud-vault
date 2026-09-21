"use client";

import { Button } from "@/components/ui/button";
import { useBrowserStore } from "@/stores/use-browser-store";
import {
  ArrowLeft,
  ArrowRight,
  Lock,
  RotateCw,
  Search,
  Star,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { displayUrl, isAnonymous, toNavigableUrl } from "../lib/browser";
import { openUrl, sendBrowserInput } from "../lib/rbi-session";
import AddShortcutDialog from "./new-tab/add-shortcut-dialog";

export default function BrowserToolbar() {
  const activeTabId = useBrowserStore((state) => state.activeTabId);
  const tabs = useBrowserStore((state) => state.tabs);
  const mode = useBrowserStore((state) => state.mode);
  const connection = useBrowserStore((state) => state.connection);
  const connected = connection === "connected";
  const activeTab = tabs.find((tab) => tab.id === activeTabId);

  const [draft, setDraft] = useState("");
  const [bookmarking, setBookmarking] = useState(false);

  const value = draft || (activeTab ? displayUrl(activeTab.url) : "");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const url = toNavigableUrl(value);
    if (!url) return;
    setDraft("");
    void openUrl(url);
  };

  return (
    <div className="flex shrink-0 items-center gap-1 border-b border-white/10 px-2 py-1.5">
      <Button
        size="icon-sm"
        variant="ghost"
        aria-label="Back"
        disabled={!connected}
        onClick={() => sendBrowserInput({ type: "back" })}
      >
        <ArrowLeft />
      </Button>
      <Button
        size="icon-sm"
        variant="ghost"
        aria-label="Forward"
        disabled={!connected}
        onClick={() => sendBrowserInput({ type: "forward" })}
      >
        <ArrowRight />
      </Button>
      <Button
        size="icon-sm"
        variant="ghost"
        aria-label="Reload"
        disabled={!connected}
        onClick={() => sendBrowserInput({ type: "reload" })}
      >
        <RotateCw />
      </Button>

      <form onSubmit={handleSubmit} className="min-w-0 flex-1">
        <div className="flex h-8 items-center gap-2 rounded-full border border-white/10 bg-black/25 px-3 focus-within:border-ring">
          {activeTab?.url ? (
            <Lock className="size-3.5 shrink-0 text-success" />
          ) : (
            <Search className="size-3.5 shrink-0 text-muted-foreground" />
          )}
          <input
            value={value}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Search the web or enter an address"
            aria-label="Address"
            spellCheck={false}
            className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-muted-foreground"
          />
        </div>
      </form>

      {isAnonymous(mode) ? null : (
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label="Save as shortcut"
          disabled={!activeTab?.url}
          onClick={() => setBookmarking(true)}
        >
          <Star />
        </Button>
      )}
      {bookmarking && activeTab?.url ? (
        <AddShortcutDialog
          open={bookmarking}
          setOpen={setBookmarking}
          defaultValues={{
            title: activeTab.title,
            url: displayUrl(activeTab.url),
          }}
        />
      ) : null}
    </div>
  );
}
