"use client";

import NewFolderIcon from "@/components/icons/new-folder-icon";
import { Button } from "@/components/ui/button";
import { useDocumentTarget } from "@/features/shared/hooks/use-document-target";
import { useBrowserStore } from "@/stores/use-browser-store";
import { useHotkeySequence } from "@tanstack/react-hotkeys";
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

  // Press Cmd/Ctrl+N then K to open the new-folder modal.
  useHotkeySequence(
    ["Mod+K", "F"],
    () => {
      if (isReady) setOpen(true);
    },
    { enabled: !keyboardCaptured },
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
        <NewFolderIcon />
        <span>New Folder</span>
      </Button>
      {open ? <CreateFolderModal open={open} setOpen={setOpen} /> : null}
    </>
  );
}
