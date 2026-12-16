"use client";

import { Button } from "@cloudvault/ui/components/button";
import Hint from "@/components/shared/hint";
import { useBrowserStore } from "@/stores/use-browser-store";
import { FolderOpen } from "lucide-react";

export default function FilesButton() {
  const connected = useBrowserStore(
    (state) => state.connection === "connected",
  );
  const setFilesOpen = useBrowserStore((state) => state.setFilesOpen);

  return (
    <Hint
      label={
        connected
          ? "Transfer files between CloudVault and this browser"
          : "Open a page to use browser files"
      }
    >
      <span className="inline-flex">
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label="Browser files"
          disabled={!connected}
          onClick={() => setFilesOpen(true)}
        >
          <FolderOpen />
        </Button>
      </span>
    </Hint>
  );
}
