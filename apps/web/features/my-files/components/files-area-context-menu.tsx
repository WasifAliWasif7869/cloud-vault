"use client";

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@cloudvault/ui/components/context-menu";
import { useDocumentTarget } from "@/features/shared/hooks/use-document-target";
import dynamic from "next/dynamic";
import { PropsWithChildren, useState } from "react";

const CreateFolderModal = dynamic(
  () => import("@/features/shared/common/create-folder-modal"),
  { ssr: false },
);

export default function FilesAreaContextMenu({ children }: PropsWithChildren) {
  const [open, setOpen] = useState(false);
  const { isReady } = useDocumentTarget();

  return (
    <>
      <ContextMenu>
        <ContextMenuTrigger className="flex min-h-0 grow flex-col">
          {children}
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem disabled={!isReady} onClick={() => setOpen(true)}>
            New Folder
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      {open ? <CreateFolderModal open={open} setOpen={setOpen} /> : null}
    </>
  );
}
