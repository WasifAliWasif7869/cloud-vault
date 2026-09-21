"use client";

import { X } from "lucide-react";
import { useRemoveBookmark } from "../../hooks/use-remove-bookmark";
import type { BrowserBookmark } from "../../lib/apis";
import { hostnameOf, shortcutInitial, shortcutTone } from "../../lib/browser";
import { openUrl } from "../../lib/rbi-session";

export default function ShortcutTile({
  bookmark,
}: {
  bookmark: BrowserBookmark;
}) {
  const { mutate: remove, isPending } = useRemoveBookmark();

  return (
    <div className="group/tile relative">
      <button
        type="button"
        onClick={() => void openUrl(bookmark.url)}
        title={bookmark.url}
        className="flex w-full cursor-pointer flex-col items-center gap-2 rounded-xl p-3 transition hover:bg-white/5"
      >
        <span
          className={`grid size-12 place-items-center rounded-xl text-lg font-semibold ${shortcutTone(bookmark.url)}`}
        >
          {shortcutInitial(bookmark.title, bookmark.url)}
        </span>
        <span className="line-clamp-1 w-full text-center text-xs text-foreground-strong">
          {bookmark.title}
        </span>
        <span className="line-clamp-1 w-full text-center text-[10px] text-muted-foreground">
          {hostnameOf(bookmark.url)}
        </span>
      </button>
      <button
        type="button"
        aria-label={`Remove ${bookmark.title}`}
        disabled={isPending}
        onClick={() => remove(bookmark.bookmarkId)}
        className="absolute right-1 top-1 grid size-5 cursor-pointer place-items-center rounded-full bg-black/60 text-muted-foreground opacity-0 transition hover:text-foreground-strong group-hover/tile:opacity-100 disabled:opacity-40"
      >
        <X className="size-3" />
      </button>
    </div>
  );
}
