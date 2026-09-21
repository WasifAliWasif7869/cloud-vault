"use client";

import { useBrowserStore } from "@/stores/use-browser-store";
import { Star } from "lucide-react";
import { useBookmarks } from "../hooks/use-bookmarks";
import { isAnonymous } from "../lib/browser";
import { openUrl } from "../lib/rbi-session";

export default function BookmarksBar() {
  const mode = useBrowserStore((state) => state.mode);
  const { data: bookmarks } = useBookmarks();

  if (isAnonymous(mode) || !bookmarks?.length) return null;

  return (
    <div className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-white/10 px-2 py-1">
      <Star className="size-3 shrink-0 text-muted-foreground" />
      {bookmarks.map((bookmark) => (
        <button
          key={bookmark.bookmarkId}
          type="button"
          title={bookmark.url}
          onClick={() => void openUrl(bookmark.url)}
          className="max-w-40 shrink-0 cursor-pointer truncate rounded px-2 py-0.5 text-xs text-muted-foreground transition hover:bg-white/8 hover:text-foreground-strong"
        >
          {bookmark.title}
        </button>
      ))}
    </div>
  );
}
