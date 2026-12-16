"use client";

import { Button } from "@cloudvault/ui/components/button";
import MoveDestinationPath from "@/features/shared/common/move-documents-modal/components/move-destination-path";
import MoveFolderList from "@/features/shared/common/move-documents-modal/components/move-folder-list";
import MoveFolderRow from "@/features/shared/common/move-documents-modal/components/move-folder-row";
import type { FolderDestination } from "@/features/shared/hooks/use-folder-destination";
import { PropsWithChildren, useState } from "react";

export default function DestinationField({
  label,
  destination,
  emptyLabel,
  children,
}: PropsWithChildren<{
  label: string;
  destination: FolderDestination;
  emptyLabel: string;
}>) {
  const [isBrowsing, setIsBrowsing] = useState(false);
  const { trail, setTrail, rootLabel, folders, isPending } = destination;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <span className="w-6 shrink-0 text-xs text-muted-foreground">
          {label}
        </span>
        <div className="min-w-0 grow">
          <MoveDestinationPath
            rootLabel={rootLabel}
            trail={trail}
            onNavigate={(index) => setTrail(trail.slice(0, index + 1))}
          />
        </div>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          aria-expanded={isBrowsing}
          onClick={() => setIsBrowsing(!isBrowsing)}
        >
          {isBrowsing ? "Done" : "Change"}
        </Button>
      </div>
      {isBrowsing && (
        <>
          {children}
          <MoveFolderList
            folders={folders}
            isPending={isPending}
            emptyLabel={emptyLabel}
          >
            {folders?.map((folder) => (
              <MoveFolderRow
                key={folder.documentId}
                folder={folder}
                isMoving={false}
                onOpen={() =>
                  setTrail([
                    ...trail,
                    { id: folder.documentId, name: folder.name },
                  ])
                }
              />
            ))}
          </MoveFolderList>
        </>
      )}
    </div>
  );
}
