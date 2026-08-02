"use client";

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import dynamic from "next/dynamic";
import { PropsWithChildren, useState } from "react";

const CreateFolderModal = dynamic(
  () => import("@/features/shared/common/create-folder-modal"),
  { ssr: false },
);

export default function FilesAreaContextMenu({ children }: PropsWithChildren) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <ContextMenu>
        <ContextMenuTrigger className="flex grow flex-col">
          {children}
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem onClick={() => setOpen(true)}>
            New Folder
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      {open ? <CreateFolderModal open={open} setOpen={setOpen} /> : null}
    </>
  );
}
