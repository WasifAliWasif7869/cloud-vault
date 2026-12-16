"use client";

import Loader from "@/components/shared/loader";
import IconChip from "@/components/shared/icon-chip";
import { Button } from "@cloudvault/ui/components/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@cloudvault/ui/components/dialog";
import { useGetConnectors } from "@/features/google-drive/hooks/use-get-connectors";
import { useGetDocuments } from "@/features/my-files/hooks/use-get-documents";
import { isSingleLocation } from "@/features/my-files/lib/document-drag";
import { useMoveDocuments } from "@/features/shared/hooks/use-move-documents";
import { FolderInputIcon } from "lucide-react";
import { useState } from "react";
import MoveDestinationPath from "./components/move-destination-path";
import MoveFolderList from "./components/move-folder-list";
import MoveFolderRow from "./components/move-folder-row";
import { useMoveDestinationFolders } from "./hooks/use-move-destination-folders";

export default function MoveDocumentsModal({
  documentIds,
  open,
  setOpen,
}: {
  documentIds: string[];
  open: boolean;
  setOpen: (value: boolean) => void;
}) {
  const [trail, setTrail] = useState<{ id: string; name: string }[]>([]);
  const { data } = useGetDocuments();
  const { data: connectorsData } = useGetConnectors();
  const { move, isPending: isMoving } = useMoveDocuments();

  const ids = new Set(documentIds);
  const items = (data?.data.files ?? []).filter((file) =>
    ids.has(file.documentId),
  );
  const [first] = items;
  const source = first?.source ?? "uploaded";
  const connectorId = first?.connectorId ?? null;
  const connector = connectorsData?.connectors.find(
    (item) => item.connectorId === connectorId,
  );
  const rootLabel =
    source === "GoogleDrive" ? (connector?.name ?? "Google Drive") : "My Files";

  const currentId = trail.at(-1)?.id ?? null;
  const { data: destination, isPending } = useMoveDestinationFolders({
    source,
    connectorId,
    parentId: currentId,
  });

  const destinationParentId =
    currentId ??
    (source === "GoogleDrive" ? connector?.rootFolderId : null) ??
    destination?.rootParentId ??
    null;
  const isAlreadyHere =
    !!destinationParentId &&
    items.every((item) => item.parentId === destinationParentId);
  const isMixed = !isSingleLocation(items);
  const destinationName = trail.at(-1)?.name ?? rootLabel;

  async function onConfirm() {
    const moved = await move({ documentIds, targetParentId: currentId });
    if (moved) setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="flex-row items-center gap-3">
          <IconChip tone="amber">
            <FolderInputIcon />
          </IconChip>
          <div className="flex min-w-0 flex-col gap-0.5">
            <DialogTitle>
              Move{" "}
              {items.length === 1
                ? `"${first?.name}"`
                : `${items.length} items`}
            </DialogTitle>
            <DialogDescription>Choose a destination folder.</DialogDescription>
          </div>
        </DialogHeader>
        {isMixed ? (
          <p className="rounded-lg border border-border bg-card p-3 text-sm text-muted-foreground">
            Items from My Files and Google Drive can&apos;t be moved together.
            Select items from a single location.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            <MoveDestinationPath
              rootLabel={rootLabel}
              trail={trail}
              onNavigate={(index) => setTrail(trail.slice(0, index + 1))}
            />
            <MoveFolderList
              folders={destination?.folders}
              isPending={isPending}
            >
              {destination?.folders.map((folder) => (
                <MoveFolderRow
                  key={folder.documentId}
                  folder={folder}
                  isMoving={ids.has(folder.documentId)}
                  onOpen={() =>
                    setTrail([
                      ...trail,
                      { id: folder.documentId, name: folder.name },
                    ])
                  }
                />
              ))}
            </MoveFolderList>
          </div>
        )}
        <DialogFooter>
          <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
          <Button
            disabled={isMixed || isAlreadyHere || isMoving || !items.length}
            title={
              isAlreadyHere ? "The items are already in this folder" : undefined
            }
            onClick={onConfirm}
          >
            {isMoving ? <Loader /> : <FolderInputIcon />}
            <span className="max-w-48 truncate">Move to {destinationName}</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
