"use client";

import NewFolderIcon from "@/components/icons/new-folder-icon";
import { Button } from "@/components/ui/button";
import { useDocumentTarget } from "@/features/shared/hooks/use-document-target";
import { FILE_HOTKEYS } from "@/features/my-files/lib/file-hotkeys";
import { useBrowserStore } from "@/stores/use-browser-store";
import { useWindowsStore } from "@/stores/use-windows-store";
import { useHotkeys } from "@tanstack/react-hotkeys";
import dynamic from "next/dynamic";
import { useState } from "react";

const CreateFolderModal = dynamic(
  () => import("@/features/shared/common/create-folder-modal"),
  { ssr: false },
);

export default function CreateFolderButton() {
  const [open, setOpen] = useState(false);
  const { isReady } = useDocumentTarget();
  const keyboardCaptured = useBrowserStore((state) => state.keyboardCaptured);
  const isFilesFocused = useWindowsStore(
    (state) => state.focusedId === "files",
  );

  useHotkeys(
    FILE_HOTKEYS.newFolder.map((hotkey) => ({
      hotkey,
      callback: () => {
        if (isReady) setOpen(true);
      },
    })),
    { enabled: isFilesFocused && !keyboardCaptured },
  );

  return (
    <>
      <Button
        size="sm"
        variant="ghost"
        disabled={!isReady}
        title={isReady ? undefined : "Pick a Drive account first"}
        onClick={() => setOpen(true)}
      >
        <NewFolderIcon data-icon="inline-start" />
        <span>New Folder</span>
      </Button>
      {open ? <CreateFolderModal open={open} setOpen={setOpen} /> : null}
    </>
  );
}
