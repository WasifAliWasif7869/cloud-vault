"use client";

import Loader from "@/components/shared/loader";
import IconChip from "@/components/shared/icon-chip";
import { Button } from "@cloudvault/ui/components/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@cloudvault/ui/components/dialog";
import { Trash2Icon } from "lucide-react";
import { useDocumentsSection } from "@/features/my-files/hooks/use-documents-section";
import { useHardDeleteDocument } from "../hooks/use-hard-delete-document";
import { useTrashDocument } from "../hooks/use-trash-document";

export default function DeleteDocumentModal({
  documentId,
  open,
  setOpen,
  permanent = false,
}: {
  documentId: string | string[];
  open: boolean;
  setOpen: (value: boolean) => void;
  permanent?: boolean;
}) {
  const { isTrashed } = useDocumentsSection();
  const isPermanent = permanent || isTrashed;
  const trashDocument = useTrashDocument();
  const hardDeleteDocument = useHardDeleteDocument();
  const { mutateAsync, isPending } = isPermanent
    ? hardDeleteDocument
    : trashDocument;
  const documentIds = Array.isArray(documentId) ? documentId : [documentId];

  async function onConfirm() {
    await Promise.all(documentIds.map((id) => mutateAsync(id)));
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader className="flex-row items-center gap-3">
          <IconChip tone="destructive">
            <Trash2Icon />
          </IconChip>
          <DialogTitle>
            {isPermanent ? "Delete permanently" : "Delete document"}
          </DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          {isPermanent
            ? "This document will be deleted permanently. This action cannot be undone."
            : "This document will be moved to the recycle bin. It will stay there for 15 days, after which it will be removed permanently."}
        </p>
        <DialogFooter>
          <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
          <Button
            variant="destructive"
            disabled={isPending}
            onClick={onConfirm}
          >
            {isPending ? <Loader /> : <Trash2Icon />}
            {isPermanent ? "Yes, delete permanently" : "Yes, delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
