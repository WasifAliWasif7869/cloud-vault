"use client";

import { useBrowserStore } from "@/stores/use-browser-store";
import { useBookmarks } from "../hooks/use-bookmarks";
import { isAnonymous } from "../lib/browser";
import { openUrl } from "../lib/rbi-session";
import SiteBadge from "./site-badge";

export default function BookmarksBar() {
  const mode = useBrowserStore((state) => state.mode);
  const showBookmarksBar = useBrowserStore((state) => state.showBookmarksBar);
  const { data: bookmarks } = useBookmarks();

  if (isAnonymous(mode) || !showBookmarksBar || !bookmarks?.length) {
    return null;
  }

  return (
    <nav
      aria-label="Bookmarks"
      className="flex h-8 shrink-0 items-center gap-0.5 overflow-x-auto bg-surface-3 px-2 pb-1"
    >
      {bookmarks.map((bookmark) => (
        <button
          key={bookmark.bookmarkId}
          type="button"
          title={bookmark.url}
          onClick={() => void openUrl(bookmark.url)}
          className="flex h-6 max-w-44 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-2 text-xs text-muted-foreground transition-colors duration-(--duration-fast) ease-out-quad hover:bg-accent hover:text-foreground-strong focus-visible:outline-2 focus-visible:outline-ring"
        >
          <SiteBadge title={bookmark.title} url={bookmark.url} />
          <span className="truncate">{bookmark.title}</span>
        </button>
      ))}
    </nav>
  );
}
