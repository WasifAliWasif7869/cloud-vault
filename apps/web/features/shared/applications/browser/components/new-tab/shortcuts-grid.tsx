"use client";

import { Skeleton } from "@cloudvault/ui/components/skeleton";
import { useBookmarks } from "../../hooks/use-bookmarks";
import AddShortcutTile from "./add-shortcut-tile";
import ShortcutTile from "./shortcut-tile";

export default function ShortcutsGrid() {
  const { data: bookmarks, isLoading } = useBookmarks();

  return (
    <section className="w-full space-y-3">
      <h3 className="text-xs font-medium tracking-widest text-muted-foreground">
        SHORTCUTS
      </h3>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-1">
        {isLoading
          ? Array.from({ length: 5 }, (_, index) => (
              <Skeleton key={index} className="m-3 h-24 rounded-xl" />
            ))
          : bookmarks?.map((bookmark) => (
              <ShortcutTile key={bookmark.bookmarkId} bookmark={bookmark} />
            ))}
        {isLoading ? null : <AddShortcutTile />}
      </div>
    </section>
  );
}
