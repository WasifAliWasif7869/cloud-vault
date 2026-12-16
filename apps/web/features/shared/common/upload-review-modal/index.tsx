"use client";

import UploadIcon from "@/components/icons/upload-icon";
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
import { useDocumentFilters } from "@/features/my-files/hooks/use-documents-filters";
import {
  getQueuedBytes,
  queueUploads,
} from "@/features/shared/applications/upload-manager/lib/upload-manager";
import DestinationField from "@/features/shared/common/destination-field";
import { useDocumentTarget } from "@/features/shared/hooks/use-document-target";
import { useFolderDestination } from "@/features/shared/hooks/use-folder-destination";
import { useGetStorageUsage } from "@/hooks/use-get-storage-usage";
import { formatBytes } from "@/lib/format";
import {
  type UploadReviewRequest,
  useUploadReview,
} from "@/stores/use-upload-review";
import type { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { useRef, useState } from "react";
import { toast } from "sonner";
import NewFolderForm from "./components/new-folder-form";
import UploadFileRow from "./components/upload-file-row";

export default function UploadReviewModal({
  request,
}: {
  request: UploadReviewRequest;
}) {
  const close = useUploadReview((state) => state.close);
  const [entries, setEntries] = useState(request.entries);
  const [isAddingFolder, setIsAddingFolder] = useState(false);
  const uploadButtonRef = useRef<HTMLButtonElement>(null);
  const destination = useFolderDestination(request.trail);
  const { source, connectorId } = useDocumentTarget();
  const { setParentId } = useDocumentFilters();
  const { data: storage } = useGetStorageUsage();

  const isDrive = source === "drive";
  const totalBytes = entries.reduce((sum, { file }) => sum + file.size, 0);
  const freeBytes =
    isDrive || !storage ? null : storage.storage.available - getQueuedBytes();
  const exceedsStorage = freeBytes !== null && totalBytes > freeBytes;
  const countLabel =
    entries.length === 1
      ? `"${entries[0]?.file.name}"`
      : `${entries.length} files`;

  function handleOpenChange(
    value: boolean,
    details: DialogPrimitive.Root.ChangeEventDetails,
  ) {
    if (!value && isAddingFolder && details.reason === "escape-key") {
      details.cancel();
      setIsAddingFolder(false);
      return;
    }
    if (!value) close();
  }

  function removeEntry(index: number) {
    const next = entries.filter((_, position) => position !== index);
    if (next.length) setEntries(next);
    else close();
  }

  function onConfirm() {
    close();
    void queueUploads(
      entries,
      destination.currentId ?? undefined,
      source,
      connectorId ?? undefined,
      isDrive ? undefined : storage?.storage.available,
    );
    if (destination.isCurrentView) return;
    toast(`Uploading ${countLabel} to ${destination.destinationName}`, {
      action: {
        label: "Go to folder",
        onClick: () => setParentId(destination.currentId, connectorId),
      },
    });
  }

  return (
    <Dialog open onOpenChange={handleOpenChange}>
      <DialogContent
        className="grid-cols-1 sm:max-w-md"
        initialFocus={uploadButtonRef}
      >
        <DialogHeader className="flex-row items-center gap-3 pr-8">
          <IconChip tone="amber">
            <UploadIcon />
          </IconChip>
          <div className="flex min-w-0 flex-col gap-0.5">
            <DialogTitle>
              Upload{" "}
              {entries.length === 1 ? "1 file" : `${entries.length} files`}
            </DialogTitle>
            <DialogDescription>
              Review the files and where they&apos;ll go.
            </DialogDescription>
          </div>
        </DialogHeader>
        <div className="flex flex-col gap-1.5">
          <ul className="max-h-56 divide-y divide-border overflow-y-auto rounded-lg border border-border bg-card">
            {entries.map((entry, index) => (
              <UploadFileRow
                key={`${entry.file.name}-${index}`}
                file={entry.file}
                onRemove={() => removeEntry(index)}
              />
            ))}
          </ul>
          <p className="flex justify-between gap-2 text-xs text-muted-foreground tabular-nums">
            <span>{formatBytes(totalBytes)} total</span>
            {freeBytes !== null && (
              <span
                data-exceeds={exceedsStorage || undefined}
                className="data-exceeds:text-destructive-text"
              >
                {formatBytes(Math.max(freeBytes, 0))} free
              </span>
            )}
          </p>
          {exceedsStorage && (
            <p role="alert" className="text-xs text-destructive-text">
              Not enough storage. Remove some files to continue.
            </p>
          )}
        </div>
        <DestinationField
          label="To"
          destination={destination}
          emptyLabel="No subfolders. You can upload here."
        >
          <NewFolderForm
            destination={destination}
            isOpen={isAddingFolder}
            setIsOpen={setIsAddingFolder}
          />
        </DestinationField>
        <DialogFooter>
          <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
          <Button
            ref={uploadButtonRef}
            disabled={exceedsStorage}
            onClick={onConfirm}
          >
            <UploadIcon />
            <span className="max-w-48 truncate">
              Upload {entries.length === 1 ? "file" : `${entries.length} files`}
            </span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
