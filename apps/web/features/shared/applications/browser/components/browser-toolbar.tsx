"use client";

import { Button } from "@cloudvault/ui/components/button";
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
import { useBookmarks } from "../hooks/use-bookmarks";
import AddShortcutDialog from "./new-tab/add-shortcut-dialog";
import FilesButton from "./files/files-button";
import ToggleBookmarksButton from "./toggle-bookmarks-button";
import Hint from "@/components/shared/hint";

export default function BrowserToolbar() {
  const activeTabId = useBrowserStore((state) => state.activeTabId);
  const tabs = useBrowserStore((state) => state.tabs);
  const mode = useBrowserStore((state) => state.mode);
  const connection = useBrowserStore((state) => state.connection);
  const connected = connection === "connected";
  const activeTab = tabs.find((tab) => tab.id === activeTabId);
  const { data: bookmarks } = useBookmarks();
  const bookmarked = Boolean(
    activeTab?.url &&
    bookmarks?.some(
      (bookmark) => displayUrl(bookmark.url) === displayUrl(activeTab.url),
    ),
  );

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
    <div className="flex h-11 shrink-0 items-center gap-1 bg-surface-3 px-2">
      <Hint label="Back">
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label="Back"
          disabled={!connected}
          onClick={() => sendBrowserInput({ type: "back" })}
        >
          <ArrowLeft />
        </Button>
      </Hint>
      <Hint label="Forward">
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label="Forward"
          disabled={!connected}
          onClick={() => sendBrowserInput({ type: "forward" })}
        >
          <ArrowRight />
        </Button>
      </Hint>
      <Hint label="Reload page">
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label="Reload"
          disabled={!connected}
          onClick={() => sendBrowserInput({ type: "reload" })}
        >
          <RotateCw />
        </Button>
      </Hint>

      <form onSubmit={handleSubmit} className="min-w-0 flex-1">
        <div className="flex h-8 items-center gap-2 rounded-full border border-transparent bg-input px-3.5 transition-colors duration-(--duration-fast) ease-out-quad hover:bg-accent focus-within:border-ring focus-within:bg-input">
          {activeTab?.url ? (
            <Lock className="size-3.5 shrink-0 text-success-text" />
          ) : (
            <Search className="size-3.5 shrink-0 text-muted-foreground" />
          )}
          <input
            value={value}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Search the web or enter an address"
            aria-label="Address"
            spellCheck={false}
            onFocus={(event) => event.currentTarget.select()}
            className="min-w-0 flex-1 bg-transparent text-sm text-foreground-strong outline-none placeholder:text-muted-foreground"
          />
        </div>
      </form>

      {isAnonymous(mode) ? null : (
        <Hint label={bookmarked ? "Bookmarked" : "Bookmark this page"}>
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label={bookmarked ? "Bookmarked" : "Bookmark this page"}
            disabled={!activeTab?.url || bookmarked}
            data-active={bookmarked || undefined}
            className="data-active:text-primary-text disabled:data-active:opacity-100"
            onClick={() => setBookmarking(true)}
          >
            <Star className="in-data-active:fill-current" />
          </Button>
        </Hint>
      )}
      <ToggleBookmarksButton />
      <FilesButton />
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
