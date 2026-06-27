"use client";

import NewFolderIcon from "@/components/icons/new-folder-icon";
import { Button } from "@/components/ui/button";
import CreateFolderModal from "@/features/shared/common/create-folder-modal";
import { useHotkeySequence } from "@tanstack/react-hotkeys";
import { useState } from "react";

export default function CreateFolderButton() {
  const [open, setOpen] = useState(false);

  // Press Cmd/Ctrl+N then F to open the new-folder modal.
  useHotkeySequence(["Mod+K", "F"], () => setOpen(true));

  return (
    <>
      <Button size="sm" variant="ghost" onClick={() => setOpen(true)}>
        <NewFolderIcon />
        <span>New Folder</span>
      </Button>
      <CreateFolderModal open={open} setOpen={setOpen} />
    </>
  );
}
