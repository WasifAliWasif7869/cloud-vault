"use client";

import { useBrowserStore } from "@/stores/use-browser-store";
import { NATIVE_CHROME_UI } from "../lib/browser";
import BookmarksBar from "./bookmarks-bar";
import BrowserToolbar from "./browser-toolbar";
import BrowserViewport from "./browser-viewport";
import FilesDialog from "./files/files-dialog";
import TabStrip from "./tab-strip";

export default function BrowserShell() {
  const setKeyboardCaptured = useBrowserStore(
    (state) => state.setKeyboardCaptured,
  );

  return (
    <div
      className="flex h-full min-h-0 flex-col"
      onFocus={() => setKeyboardCaptured(true)}
      onBlur={() => setKeyboardCaptured(false)}
    >
      {!NATIVE_CHROME_UI && (
        <>
          <TabStrip />
          <BrowserToolbar />
          <BookmarksBar />
        </>
      )}
      <BrowserViewport />
      <FilesDialog />
    </div>
  );
}
