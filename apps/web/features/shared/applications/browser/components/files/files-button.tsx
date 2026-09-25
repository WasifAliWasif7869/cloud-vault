"use client";

import { Button } from "@/components/ui/button";
import { useBrowserStore } from "@/stores/use-browser-store";
import { FolderOpen } from "lucide-react";

export default function FilesButton() {
  const connected = useBrowserStore(
    (state) => state.connection === "connected",
  );
  const setFilesOpen = useBrowserStore((state) => state.setFilesOpen);

  return (
    <Button
      size="icon-sm"
      variant="ghost"
      aria-label="Browser files"
      title={connected ? "Browser files" : "Open a page to use browser files"}
      disabled={!connected}
      onClick={() => setFilesOpen(true)}
    >
      <FolderOpen />
    </Button>
  );
}
