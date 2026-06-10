"use client";

import NewFolderIcon from "@/components/icons/new-folder-icon";
import { Button } from "@/components/ui/button";
import CreateFolderModal from "@/features/shared/common/create-folder-modal";
import { useState } from "react";

export default function CreateFolderButton() {
  const [open, setOpen] = useState(false);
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
