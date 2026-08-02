"use client";

import NewFolderIcon from "@/components/icons/new-folder-icon";
import { Button } from "@/components/ui/button";
import { useHotkeySequence } from "@tanstack/react-hotkeys";
import dynamic from "next/dynamic";
import { useState } from "react";

const CreateFolderModal = dynamic(
  () => import("@/features/shared/common/create-folder-modal"),
  { ssr: false },
);

export default function CreateFolderButton() {
  const [open, setOpen] = useState(false);

  // Press Cmd/Ctrl+N then K to open the new-folder modal.
  useHotkeySequence(["Mod+K", "F"], () => setOpen(true));

  return (
    <>
      <Button size="sm" variant="ghost" onClick={() => setOpen(true)}>
        <NewFolderIcon />
        <span>New Folder</span>
      </Button>
      {open ? <CreateFolderModal open={open} setOpen={setOpen} /> : null}
    </>
  );
}
