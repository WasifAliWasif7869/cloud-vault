"use client";

import { useFloatingWindowContext } from "@/components/shared/floating-window";
import { Button } from "@cloudvault/ui/components/button";
import Hint from "@/components/shared/hint";
import { useBrowserStore } from "@/stores/use-browser-store";
import { useHotkey } from "@tanstack/react-hotkeys";
import { BookMarked } from "lucide-react";
import { isAnonymous, TOGGLE_BOOKMARKS_HOTKEY } from "../lib/browser";

export default function ToggleBookmarksButton() {
  const mode = useBrowserStore((state) => state.mode);
  const showBookmarksBar = useBrowserStore((state) => state.showBookmarksBar);
  const toggleBookmarksBar = useBrowserStore(
    (state) => state.toggleBookmarksBar,
  );
  const { focused } = useFloatingWindowContext();
  const anonymous = isAnonymous(mode);

  useHotkey(
    TOGGLE_BOOKMARKS_HOTKEY,
    (e) => {
      e.preventDefault();
      toggleBookmarksBar();
    },
    { enabled: focused && !anonymous },
  );

  if (anonymous) return null;

  const label = showBookmarksBar ? "Hide bookmarks bar" : "Show bookmarks bar";

  return (
    <Hint label={label} shortcut="Mod+Shift+B">
      <Button
        size="icon-sm"
        variant="ghost"
        aria-label={label}
        aria-pressed={showBookmarksBar}
        data-active={showBookmarksBar || undefined}
        className="data-active:text-primary-text"
        onClick={toggleBookmarksBar}
      >
        <BookMarked />
      </Button>
    </Hint>
  );
}
