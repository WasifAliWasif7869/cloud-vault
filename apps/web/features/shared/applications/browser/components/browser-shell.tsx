"use client";

import { useBrowserStore } from "@/stores/use-browser-store";
import BookmarksBar from "./bookmarks-bar";
import BrowserToolbar from "./browser-toolbar";
import BrowserViewport from "./browser-viewport";
import SessionBar from "./session-bar";
import TabStrip from "./tab-strip";

export default function BrowserShell() {
  const setKeyboardCaptured = useBrowserStore(
    (state) => state.setKeyboardCaptured,
  );

  // Anything focused in here — the remote screen or the address bar — owns the
  // keyboard, so the desktop's global hotkeys stay out of the way.
  return (
    <div
      className="flex h-full min-h-0 flex-col"
      onFocus={() => setKeyboardCaptured(true)}
      onBlur={() => setKeyboardCaptured(false)}
    >
      <SessionBar />
      <TabStrip />
      <BrowserToolbar />
      <BookmarksBar />
      <BrowserViewport />
    </div>
  );
}
